/**
 * OpenDragon iMessage API
 *  iMessage 
 */

import { NextRequest, NextResponse } from 'next/server';
import { createIMessageClient, IMessageConfig } from '@/lib/imessage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// 
function getIMessageConfig(): IMessageConfig | null {
  const blueBubblesUrl = process.env.BLUEBUBBLES_URL;
  const blueBubblesPassword = process.env.BLUEBUBBLES_PASSWORD;
  
  if (blueBubblesUrl && blueBubblesPassword) {
    return {
      blueBubbles: {
        serverUrl: blueBubblesUrl,
        password: blueBubblesPassword,
      },
      appleScript: {
        enabled: process.platform === 'darwin',
      },
    };
  }
  
  //  AppleScript （macOS）
  if (process.platform === 'darwin') {
    return {
      appleScript: {
        enabled: true,
      },
    };
  }
  
  return null;
}

/**
 *  iMessage
 * POST /api/imessage
 * Body: { to: string, message: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, message } = body;
    
    if (!to || !message) {
      return NextResponse.json(
        { success: false, error: '' },
        { status: 400 }
      );
    }
    
    const config = getIMessageConfig();
    if (!config) {
      return NextResponse.json(
        { success: false, error: 'iMessage ， BLUEBUBBLES_URL  BLUEBUBBLES_PASSWORD' },
        { status: 500 }
      );
    }
    
    const client = createIMessageClient(config);
    const result = await client.send(to, message);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'iMessage ',
        to,
      });
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error(' iMessage :', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '' },
      { status: 500 }
    );
  }
}

/**
 *  iMessage 
 * GET /api/imessage
 */
export async function GET(request: NextRequest) {
  const config = getIMessageConfig();
  
  return NextResponse.json({
    success: true,
    data: {
      configured: !!config,
      method: config?.blueBubbles ? 'BlueBubbles' : config?.appleScript ? 'AppleScript' : 'None',
      platform: process.platform,
      blueBubblesUrl: config?.blueBubbles?.serverUrl ? '' : '',
    },
  });
}
