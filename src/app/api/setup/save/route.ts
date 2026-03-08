/**
 * Config Save API
 * Save AI model and iMessage config to .env file
 */

import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, access } from 'fs/promises';
import { constants } from 'fs';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Clean ANSI escape sequences and non-ASCII chars from value
function sanitizeValue(value: string): string {
  // Remove ANSI escape sequences
  const withoutAnsi = value.replace(/\x1b\[[0-9;]*m/g, '');
  // Keep only printable ASCII chars, space, newline, tab
  return withoutAnsi.replace(/[^\x20-\x7E\t\n\r]/g, '');
}

// Config mapping: frontend key -> .env file key
const CONFIG_MAPPING: Record<string, string> = {
  // AI Models
  AI_MODEL_TYPE: 'AI_MODEL_TYPE',
  AI_MODEL_NAME: 'AI_MODEL_NAME',
  AI_MODEL_ID: 'AI_MODEL_ID',
  AI_PROVIDER: 'AI_PROVIDER',
  AI_BASE_URL: 'AI_BASE_URL',
  
  // API Keys
  DEEPSEEK_API_KEY: 'DEEPSEEK_API_KEY',
  KIMI_API_KEY: 'KIMI_API_KEY',
  OPENAI_API_KEY: 'OPENAI_API_KEY',
  ANTHROPIC_API_KEY: 'ANTHROPIC_API_KEY',
  ZHIPU_API_KEY: 'ZHIPU_API_KEY',
  
  // iMessage Config
  IMESSAGE_ENABLED: 'IMESSAGE_ENABLED',
  IMESSAGE_METHOD: 'IMESSAGE_METHOD',
  BLUEBUBBLES_URL: 'BLUEBUBBLES_URL',
  BLUEBUBBLES_PASSWORD: 'BLUEBUBBLES_PASSWORD',
  
  // Setup Status
  SETUP_COMPLETED: 'SETUP_COMPLETED',
};

export async function POST(request: NextRequest) {
  try {
    const config = await request.json();
    
    // Get project root
    const projectRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
    const envPath = path.join(projectRoot, '.env');
    
    // Read existing .env content
    let envContent = '';
    try {
      await access(envPath, constants.R_OK);
      envContent = await readFile(envPath, 'utf-8');
    } catch {
      // File doesn't exist, create new
      envContent = '';
    }
    
    // Parse existing env
    const envLines = envContent.split('\n');
    const envMap = new Map<string, { index: number; value: string }>();
    
    envLines.forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key) {
          envMap.set(key.trim(), {
            index,
            value: valueParts.join('=').trim(),
          });
        }
      }
    });
    
    // Prepare updates
    const updates: string[] = [];
    const timestamp = new Date().toISOString();
    
    // Add header comment
    updates.push(`\n# ===== Setup Update (${timestamp}) =====`);
    
    for (const [frontendKey, envKey] of Object.entries(CONFIG_MAPPING)) {
      if (config[frontendKey] !== undefined) {
        // Clean the value before saving
        const value = sanitizeValue(String(config[frontendKey]));
        
        if (envMap.has(envKey)) {
          // Update existing key
          const existing = envMap.get(envKey)!;
          envLines[existing.index] = `${envKey}=${value}`;
        } else {
          // Add new key
          updates.push(`${envKey}=${value}`);
        }
      }
    }
    
    // Add completion marker
    updates.push('SETUP_COMPLETED=true');
    updates.push('# ===== End Update =====\n');
    
    // Build new content
    let newEnvContent = envLines.join('\n');
    
    // Append updates
    if (updates.length > 0) {
      newEnvContent += updates.join('\n');
    }
    
    // Write to .env
    await writeFile(envPath, newEnvContent, 'utf-8');
    
    // Also save setup.json for quick status check
    const setupJsonPath = path.join(projectRoot, 'setup.json');
    const setupData = {
      completed: true,
      completedAt: timestamp,
      aiModelType: config.AI_MODEL_TYPE,
      aiModelName: config.AI_MODEL_NAME,
      iMessageEnabled: config.IMESSAGE_ENABLED === 'true',
      iMessageMethod: config.IMESSAGE_METHOD,
    };
    
    await writeFile(setupJsonPath, JSON.stringify(setupData, null, 2), 'utf-8');
    
    return NextResponse.json({
      success: true,
      message: 'Config saved successfully',
      data: {
        envPath,
        setupJsonPath,
        config: {
          aiModelType: config.AI_MODEL_TYPE,
          iMessageEnabled: config.IMESSAGE_ENABLED === 'true',
        },
      },
    });
  } catch (error) {
    console.error('Save config error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// GET: Check setup status
export async function GET(request: NextRequest) {
  try {
    const projectRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
    const setupJsonPath = path.join(projectRoot, 'setup.json');
    
    try {
      const content = await readFile(setupJsonPath, 'utf-8');
      const setupData = JSON.parse(content);
      
      return NextResponse.json({
        success: true,
        data: setupData,
      });
    } catch {
      // setup.json doesn't exist, return default
      return NextResponse.json({
        success: true,
        data: {
          completed: false,
        },
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to read setup status',
      },
      { status: 500 }
    );
  }
}
