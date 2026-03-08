/**
 * OpenDragon iMessage Webhook
 *  BlueBubbles 
 */

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// 
const messageHandlers: Array<(message: any) => void> = [];

/**
 * 
 */
export function registerMessageHandler(handler: (message: any) => void) {
  messageHandlers.push(handler);
}

/**
 * 
 */
export function removeMessageHandler(handler: (message: any) => void) {
  const index = messageHandlers.indexOf(handler);
  if (index > -1) {
    messageHandlers.splice(index, 1);
  }
}

/**
 *  BlueBubbles Webhook
 * POST /api/imessage/webhook
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log(' iMessage Webhook:', JSON.stringify(body, null, 2));
    
    // 
    const message = {
      id: body.guid || body.id,
      from: body.sender || body.address,
      text: body.text || body.message,
      date: new Date(body.dateCreated || Date.now()),
      isFromMe: body.isFromMe || false,
    };
    
    // 
    for (const handler of messageHandlers) {
      try {
        handler(message);
      } catch (error) {
        console.error(':', error);
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Webhook ',
    });
  } catch (error) {
    console.error(' Webhook :', error);
    return NextResponse.json(
      { success: false, error: '' },
      { status: 500 }
    );
  }
}
