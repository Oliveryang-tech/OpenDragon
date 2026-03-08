/**
 * OpenDragon Skills API
 *  Skills 
 */

import { NextRequest, NextResponse } from 'next/server';
import { skillRegistry } from '@/lib/skills';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const skills = skillRegistry.list();
    
    return NextResponse.json({
      success: true,
      data: skills.map((skill) => ({
        id: skill.id,
        name: skill.name,
        description: skill.description,
        parameters: skill.parameters,
      })),
    });
  } catch (error) {
    console.error('Skills API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}
