/**
 * OpenDragon Stats API
 *  Dashboard 
 */

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// （）
const stats = {
  totalConversations: 0,
  totalMessages: 0,
  startTime: Date.now(),
};

// Skills 
const ACTIVE_SKILLS = 21; //  3 +  10 +  8

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      data: {
        ...stats,
        uptime: Date.now() - stats.startTime,
        activeSkills: ACTIVE_SKILLS,
        averageResponseTime: 0, // TODO: 
      },
    });
  } catch (error) {
    console.error('Stats API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// 
export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json();
    
    if (type === 'conversation') {
      stats.totalConversations++;
    } else if (type === 'message') {
      stats.totalMessages++;
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Stats update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update stats' },
      { status: 500 }
    );
  }
}
