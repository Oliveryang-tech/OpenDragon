/**
 * OpenDragon Config Test API
 * Tests API Key configuration
 */

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Provider configurations
const PROVIDER_CONFIGS: Record<string, { baseUrl: string; defaultModel: string; keyEnv: string }> = {
  doubao: { baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', defaultModel: 'doubao-seed-1-8-251228', keyEnv: 'ARK_API_KEY' },
  deepseek: { baseUrl: 'https://api.deepseek.com', defaultModel: 'deepseek-chat', keyEnv: 'DEEPSEEK_API_KEY' },
  kimi: { baseUrl: 'https://api.moonshot.cn', defaultModel: 'moonshot-v1-8k', keyEnv: 'KIMI_API_KEY' },
  openai: { baseUrl: 'https://api.openai.com', defaultModel: 'gpt-4o-mini', keyEnv: 'OPENAI_API_KEY' },
  anthropic: { baseUrl: 'https://api.anthropic.com', defaultModel: 'claude-3-5-sonnet-latest', keyEnv: 'ANTHROPIC_API_KEY' },
  zhipu: { baseUrl: 'https://open.bigmodel.cn', defaultModel: 'glm-4', keyEnv: 'ZHIPU_API_KEY' },
};

function detectProvider(model: string): string {
  if (model.includes('doubao') || model.includes('seed')) return 'doubao';
  if (model.includes('deepseek')) return 'deepseek';
  if (model.includes('kimi') || model.includes('moonshot')) return 'kimi';
  if (model.includes('gpt') || model.includes('o1') || model.includes('o3')) return 'openai';
  if (model.includes('claude')) return 'anthropic';
  if (model.includes('glm')) return 'zhipu';
  return 'deepseek'; // default
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey, model } = body;

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: 'API Key is required',
      }, { status: 400 });
    }

    const provider = detectProvider(model || 'deepseek');
    const config = PROVIDER_CONFIGS[provider];

    if (!config) {
      return NextResponse.json({
        success: false,
        error: `Unknown provider for model: ${model}`,
      }, { status: 400 });
    }

    // Test API Key by making a simple request
    let testUrl: string;
    let testBody: Record<string, unknown>;
    let headers: Record<string, string>;

    if (provider === 'anthropic') {
      testUrl = `${config.baseUrl}/v1/messages`;
      headers = {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      };
      testBody = {
        model: model || config.defaultModel,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'hi' }],
      };
    } else {
      testUrl = `${config.baseUrl}/v1/chat/completions`;
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      };
      testBody = {
        model: model || config.defaultModel,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'hi' }],
      };
    }

    const response = await fetch(testUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(testBody),
    });

    if (response.ok) {
      return NextResponse.json({
        success: true,
        data: {
          hasApiKey: true,
          provider,
          model: model || config.defaultModel,
        },
      });
    } else {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData.error?.message || response.statusText;
      // Sanitize error message - remove control characters only
      const sanitizedError = errorMsg.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
      
      return NextResponse.json({
        success: false,
        error: `API test failed: ${sanitizedError}`,
      }, { status: 400 });
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    const sanitizedError = errorMsg.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
    
    return NextResponse.json({
      success: false,
      error: sanitizedError,
    }, { status: 500 });
  }
}
