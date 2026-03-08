/**
 * Universal LLM Client
 * Supports multiple AI providers: Ollama (local), DeepSeek, Kimi, OpenAI, Anthropic
 */

import { readFile } from 'fs/promises';
import path from 'path';

/**
 * Remove ALL non-ASCII characters from string
 * Used for API keys which must be ASCII-only
 */
function sanitizeAscii(str: string): string {
  if (!str) return '';
  // Keep only printable ASCII characters (32-126)
  return str.replace(/[^\x20-\x7E]/g, '');
}

/**
 * Sanitize URL by properly encoding each part
 * This handles non-ASCII characters in URLs correctly
 */
function sanitizeUrl(urlStr: string): string {
  if (!urlStr) return '';
  
  try {
    // Remove control characters first
    const cleaned = urlStr.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
    
    // Parse URL and encode each component properly
    const url = new URL(cleaned);
    
    // Reconstruct URL with proper encoding
    const protocol = url.protocol;
    const host = url.host; // host includes port if present
    let pathname = encodeURI(decodeURI(url.pathname));
    
    // Remove trailing slash from pathname to avoid double slashes when concatenating
    // Handle both "/" (root) and "/path/" cases
    if (pathname === '/' || pathname.endsWith('/')) {
      pathname = pathname.slice(0, -1);
    }
    
    const search = url.search; // already encoded
    
    return `${protocol}//${host}${pathname}${search}`;
  } catch {
    // If URL parsing fails, just return the cleaned string without trailing slash
    let result = urlStr.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
    // Remove trailing slash
    if (result.endsWith('/')) {
      result = result.slice(0, -1);
    }
    return result;
  }
}

/**
 * Remove control characters from string
 * Preserves Chinese and other Unicode characters for message content
 */
function sanitizeString(str: string): string {
  if (!str) return '';
  return str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

/**
 * Sanitize messages - preserve Chinese for content
 */
function sanitizeMessages(messages: Message[]): Message[] {
  return messages.map(msg => ({
    role: msg.role,
    content: typeof msg.content === 'string' ? sanitizeString(msg.content) : msg.content,
  }));
}

// Message type
export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// LLM 
export interface LLMConfig {
  provider: 'ollama' | 'deepseek' | 'kimi' | 'openai' | 'anthropic' | 'zhipu';
  model: string;
  apiKey?: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
}

// LLM Response type
export interface LLMResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

// Provider configurations
const PROVIDER_CONFIGS = {
  ollama: {
    baseUrl: 'http://localhost:11434',
    defaultModel: 'llama3.2',
  },
  deepseek: {
    baseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-chat',
  },
  kimi: {
    baseUrl: 'https://api.moonshot.cn',
    defaultModel: 'moonshot-v1-8k',
  },
  openai: {
    baseUrl: 'https://api.openai.com',
    defaultModel: 'gpt-4o-mini',
  },
  anthropic: {
    baseUrl: 'https://api.anthropic.com',
    defaultModel: 'claude-3-5-sonnet-latest',
  },
  zhipu: {
    baseUrl: 'https://open.bigmodel.cn',
    defaultModel: 'glm-4',
  },
};

//  ID 
const MODEL_MAPPING: Record<string, { provider: string; model: string }> = {
  // Ollama 
  'ollama-llama3.2': { provider: 'ollama', model: 'llama3.2' },
  'ollama-llama3.1': { provider: 'ollama', model: 'llama3.1:8b' },
  'ollama-qwen2.5': { provider: 'ollama', model: 'qwen2.5:7b' },
  'ollama-deepseek-coder': { provider: 'ollama', model: 'deepseek-coder:6.7b' },
  'ollama-phi3': { provider: 'ollama', model: 'phi3' },
  
  // 
  'deepseek-chat': { provider: 'deepseek', model: 'deepseek-chat' },
  'deepseek-reasoner': { provider: 'deepseek', model: 'deepseek-reasoner' },
  'kimi-8k': { provider: 'kimi', model: 'moonshot-v1-8k' },
  'kimi-32k': { provider: 'kimi', model: 'moonshot-v1-32k' },
  'kimi-128k': { provider: 'kimi', model: 'moonshot-v1-128k' },
  'gpt-4o': { provider: 'openai', model: 'gpt-4o' },
  'gpt-4o-mini': { provider: 'openai', model: 'gpt-4o-mini' },
  'claude-3.5-sonnet': { provider: 'anthropic', model: 'claude-3-5-sonnet-latest' },
  'glm-4': { provider: 'zhipu', model: 'glm-4' },
};

/**
 *  LLM 
 */
export class UniversalLLMClient {
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  /**
   * 
   */
  static async fromConfig(): Promise<UniversalLLMClient> {
    const projectRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
    
    //  setup.json
    let setupConfig: Record<string, string> = {};
    try {
      const setupContent = await readFile(path.join(projectRoot, 'setup.json'), 'utf-8');
      setupConfig = JSON.parse(setupContent);
    } catch {
      // setup.json 
    }
    
    // 
    const aiModelType = setupConfig.aiModelType || process.env.AI_MODEL_TYPE || 'local';
    
    if (aiModelType === 'local') {
      //  Ollama
      const modelId = setupConfig.aiModelId || process.env.AI_MODEL_ID || 'ollama-llama3.2';
      const modelInfo = MODEL_MAPPING[modelId] || { provider: 'ollama', model: 'llama3.2' };
      
      return new UniversalLLMClient({
        provider: 'ollama',
        model: modelInfo.model,
        baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
      });
    } else {
      //  API
      const provider = setupConfig.aiProvider || process.env.AI_PROVIDER || 'deepseek';
      const providerConfig = PROVIDER_CONFIGS[provider as keyof typeof PROVIDER_CONFIGS];
      
      //  API Key
      const apiKey = getApiKey(provider);
      
      return new UniversalLLMClient({
        provider: provider as LLMConfig['provider'],
        model: providerConfig.defaultModel,
        apiKey,
        baseUrl: process.env.AI_BASE_URL || providerConfig.baseUrl,
      });
    }
  }

  /**
   * 
   */
  async invoke(messages: Message[], options?: Partial<LLMConfig>): Promise<LLMResponse> {
    const config = { ...this.config, ...options };
    
    switch (config.provider) {
      case 'ollama':
        return this.invokeOllama(messages, config);
      case 'deepseek':
      case 'kimi':
      case 'openai':
        return this.invokeOpenAICompatible(messages, config);
      case 'anthropic':
        return this.invokeAnthropic(messages, config);
      case 'zhipu':
        return this.invokeZhipu(messages, config);
      default:
        throw new Error(`Unsupported provider: ${config.provider}`);
    }
  }

  /**
   * 
   */
  async *stream(messages: Message[], options?: Partial<LLMConfig>): AsyncGenerator<string> {
    const config = { ...this.config, ...options };
    
    switch (config.provider) {
      case 'ollama':
        yield* this.streamOllama(messages, config);
        break;
      case 'deepseek':
      case 'kimi':
      case 'openai':
        yield* this.streamOpenAICompatible(messages, config);
        break;
      case 'anthropic':
        yield* this.streamAnthropic(messages, config);
        break;
      case 'zhipu':
        yield* this.streamZhipu(messages, config);
        break;
      default:
        throw new Error(`Unsupported provider: ${config.provider}`);
    }
  }

  // ============ Ollama Methods ============
  
  private async invokeOllama(messages: Message[], config: LLMConfig): Promise<LLMResponse> {
    // Sanitize parameters
    const sanitizedBaseUrl = sanitizeUrl(config.baseUrl || 'http://localhost:11434');
    const sanitizedModel = sanitizeAscii(config.model);
    const sanitizedMessages = sanitizeMessages(messages);

    const requestBody = JSON.stringify({
      model: sanitizedModel,
      messages: sanitizedMessages,
      stream: false,
      options: {
        temperature: config.temperature ?? 0.7,
      },
    });

    const response = await fetch(`${sanitizedBaseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: Buffer.from(requestBody, 'utf-8'),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama not running. Please start Ollama first.`);
    }

    const data = await response.json();
    return {
      content: data.message?.content || '',
      model: config.model,
    };
  }

  private async *streamOllama(messages: Message[], config: LLMConfig): AsyncGenerator<string> {
    // Sanitize parameters
    const sanitizedBaseUrl = sanitizeUrl(config.baseUrl || 'http://localhost:11434');
    const sanitizedModel = sanitizeAscii(config.model);
    const sanitizedMessages = sanitizeMessages(messages);

    const requestBody = JSON.stringify({
      model: sanitizedModel,
      messages: sanitizedMessages,
      stream: true,
      options: {
        temperature: config.temperature ?? 0.7,
      },
    });

    let response;
    try {
      response = await fetch(`${sanitizedBaseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: Buffer.from(requestBody, 'utf-8'),
      });
    } catch (e) {
      throw new Error('Ollama not running. Please start Ollama first.');
    }

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('Failed to read response stream');

    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = decoder.decode(value).split('\n').filter(Boolean);
      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          if (data.message?.content) {
            // Sanitize content to remove control characters only
            const sanitizedContent = data.message.content.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
            yield sanitizedContent;
          }
        } catch {
          // Ignore parse errors
        }
      }
    }
  }

  // ============ OpenAI Compatible API (DeepSeek, Kimi, OpenAI) ============
  
  private async invokeOpenAICompatible(messages: Message[], config: LLMConfig): Promise<LLMResponse> {
    if (!config.apiKey) {
      throw new Error(`API Key not configured for ${config.provider}. Please set ${config.provider.toUpperCase()}_API_KEY in .env file.`);
    }

    // Sanitize all parameters to avoid ByteString errors
    const sanitizedApiKey = sanitizeAscii(config.apiKey);
    const sanitizedBaseUrl = sanitizeUrl(config.baseUrl || '');
    const sanitizedModel = sanitizeAscii(config.model);
    const sanitizedMessages = sanitizeMessages(messages);

    let response;
    try {
      response = await fetch(`${sanitizedBaseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Bearer ${sanitizedApiKey}`,
        },
        body: Buffer.from(JSON.stringify({
          model: sanitizedModel,
          messages: sanitizedMessages,
          temperature: config.temperature ?? 0.7,
          max_tokens: config.maxTokens,
        }), 'utf-8'),
      });
    } catch (networkError) {
      throw new Error(`${config.provider} error: Network error. Please check your internet connection. URL: ${sanitizedBaseUrl}`);
    }

    if (!response.ok) {
      let errorMsg = 'API request failed';
      let errorDetails = '';
      try {
        const error = await response.json();
        errorMsg = error.error?.message || errorMsg;
        errorDetails = error.error?.type || '';
        // Remove control characters to avoid ByteString errors
        errorMsg = errorMsg.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
      } catch {
        errorMsg = response.statusText;
      }
      
      // Provide more helpful error messages
      if (response.status === 401 || response.status === 403) {
        throw new Error(`${config.provider} error: Invalid API Key. Please check your API key in .env file.`);
      } else if (response.status === 404) {
        throw new Error(`${config.provider} error: API endpoint not found. Check if the base URL is correct: ${sanitizedBaseUrl}`);
      } else if (response.status === 429) {
        throw new Error(`${config.provider} error: Rate limit exceeded. Please wait and try again.`);
      } else if (response.status >= 500) {
        throw new Error(`${config.provider} error: Server error (${response.status}). Please try again later.`);
      } else if (!response.ok && response.type === 'cors') {
        throw new Error(`${config.provider} error: Network/CORS error. Check your internet connection or try a different network.`);
      }
      
      throw new Error(`${config.provider} error: ${errorMsg}${errorDetails ? ` (${errorDetails})` : ''} [HTTP ${response.status}]`);
    }

    const data = await response.json();
    return {
      content: data.choices[0]?.message?.content || '',
      model: config.model,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      } : undefined,
    };
  }

  private async *streamOpenAICompatible(messages: Message[], config: LLMConfig): AsyncGenerator<string> {
    if (!config.apiKey) {
      throw new Error(`API Key not configured for ${config.provider}. Please set ${config.provider.toUpperCase()}_API_KEY in .env file.`);
    }

    // Sanitize all parameters to avoid ByteString errors
    const sanitizedApiKey = sanitizeAscii(config.apiKey);
    const sanitizedBaseUrl = sanitizeUrl(config.baseUrl || '');
    const sanitizedModel = sanitizeAscii(config.model);
    const sanitizedMessages = sanitizeMessages(messages);

    let response;
    try {
      response = await fetch(`${sanitizedBaseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Bearer ${sanitizedApiKey}`,
        },
        body: Buffer.from(JSON.stringify({
          model: sanitizedModel,
          messages: sanitizedMessages,
          temperature: config.temperature ?? 0.7,
          max_tokens: config.maxTokens,
          stream: true,
        }), 'utf-8'),
      });
    } catch (networkError) {
      throw new Error(`${config.provider} error: Network error. Please check your internet connection. URL: ${sanitizedBaseUrl}`);
    }

    if (!response.ok) {
      let errorMsg = 'API request failed';
      try {
        const error = await response.json();
        errorMsg = error.error?.message || errorMsg;
        // Remove control characters to avoid ByteString errors
        errorMsg = errorMsg.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
      } catch {
        errorMsg = response.statusText;
      }
      
      // Provide more helpful error messages
      if (response.status === 401 || response.status === 403) {
        throw new Error(`${config.provider} error: Invalid API Key. Please check your API key in .env file.`);
      } else if (response.status === 404) {
        throw new Error(`${config.provider} error: API endpoint not found. Check if the base URL is correct: ${sanitizedBaseUrl}`);
      } else if (response.status === 429) {
        throw new Error(`${config.provider} error: Rate limit exceeded. Please wait and try again.`);
      } else if (response.status >= 500) {
        throw new Error(`${config.provider} error: Server error (${response.status}). Please try again later.`);
      }
      
      throw new Error(`${config.provider} error: ${errorMsg} [HTTP ${response.status}]`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('Failed to read response stream');

    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim().startsWith('data:'));

      for (const line of lines) {
        const data = line.replace(/^data:\s*/, '').trim();
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices[0]?.delta?.content;
          if (content) {
            // Sanitize content to remove control characters only
            const sanitizedContent = content.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
            yield sanitizedContent;
          }
        } catch {
          // Ignore parse errors
        }
      }
    }
  }

  // ============ Anthropic Claude ============
  
  private async invokeAnthropic(messages: Message[], config: LLMConfig): Promise<LLMResponse> {
    if (!config.apiKey) {
      throw new Error('Anthropic API Key not configured');
    }

    // Sanitize parameters
    const sanitizedApiKey = sanitizeAscii(config.apiKey);
    const sanitizedBaseUrl = sanitizeUrl(config.baseUrl || '');
    const sanitizedModel = sanitizeAscii(config.model);
    const sanitizedMessages = sanitizeMessages(messages);
    const systemMessage = sanitizedMessages.find(m => m.role === 'system')?.content || '';
    const chatMessages = sanitizedMessages.filter(m => m.role !== 'system');

    const response = await fetch(`${sanitizedBaseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'x-api-key': sanitizedApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: Buffer.from(JSON.stringify({
        model: sanitizedModel,
        max_tokens: config.maxTokens ?? 4096,
        system: systemMessage,
        messages: chatMessages.map(m => ({
          role: m.role,
          content: m.content,
        })),
      }), 'utf-8'),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Anthropic error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    return {
      content: data.content[0]?.text || '',
      model: config.model,
      usage: data.usage ? {
        promptTokens: data.usage.input_tokens,
        completionTokens: data.usage.output_tokens,
        totalTokens: data.usage.input_tokens + data.usage.output_tokens,
      } : undefined,
    };
  }

  private async *streamAnthropic(messages: Message[], config: LLMConfig): AsyncGenerator<string> {
    if (!config.apiKey) {
      throw new Error('Anthropic API Key not configured');
    }

    // Sanitize parameters
    const sanitizedApiKey = sanitizeAscii(config.apiKey);
    const sanitizedBaseUrl = sanitizeUrl(config.baseUrl || '');
    const sanitizedModel = sanitizeAscii(config.model);
    const sanitizedMessages = sanitizeMessages(messages);
    const systemMessage = sanitizedMessages.find(m => m.role === 'system')?.content || '';
    const chatMessages = sanitizedMessages.filter(m => m.role !== 'system');

    const response = await fetch(`${sanitizedBaseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'x-api-key': sanitizedApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: Buffer.from(JSON.stringify({
        model: sanitizedModel,
        max_tokens: config.maxTokens ?? 4096,
        system: systemMessage,
        messages: chatMessages.map(m => ({
          role: m.role,
          content: m.content,
        })),
        stream: true,
      }), 'utf-8'),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Anthropic error: ${error.error?.message || response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('Failed to read response stream');

    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim().startsWith('data:'));

      for (const line of lines) {
        const data = line.replace(/^data:\s*/, '').trim();
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
            // Sanitize content to remove control characters only
            const sanitizedContent = parsed.delta.text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
            yield sanitizedContent;
          }
        } catch {
          // Ignore parse errors
        }
      }
    }
  }

  // ============ Zhipu AI ============
  
  private async invokeZhipu(messages: Message[], config: LLMConfig): Promise<LLMResponse> {
    if (!config.apiKey) {
      throw new Error('Zhipu API Key not configured');
    }

    // Sanitize parameters
    const sanitizedApiKey = sanitizeAscii(config.apiKey);
    const sanitizedBaseUrl = sanitizeUrl(config.baseUrl || '');
    const sanitizedModel = sanitizeAscii(config.model);
    const sanitizedMessages = sanitizeMessages(messages);

    const response = await fetch(`${sanitizedBaseUrl}/api/paas/v4/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Authorization': `Bearer ${sanitizedApiKey}`,
      },
      body: Buffer.from(JSON.stringify({
        model: sanitizedModel,
        messages: sanitizedMessages,
        temperature: config.temperature ?? 0.7,
      }), 'utf-8'),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Zhipu error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    return {
      content: data.choices[0]?.message?.content || '',
      model: config.model,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      } : undefined,
    };
  }

  private async *streamZhipu(messages: Message[], config: LLMConfig): AsyncGenerator<string> {
    //  API  OpenAI 
    yield* this.streamOpenAICompatible(messages, {
      ...config,
      baseUrl: config.baseUrl?.replace('/api/paas/v4', ''),
    });
  }
}

//  API Key
function getApiKey(provider: string): string | undefined {
  const keyMapping: Record<string, string> = {
    deepseek: 'DEEPSEEK_API_KEY',
    kimi: 'KIMI_API_KEY',
    openai: 'OPENAI_API_KEY',
    anthropic: 'ANTHROPIC_API_KEY',
    zhipu: 'ZHIPU_API_KEY',
  };
  
  return process.env[keyMapping[provider]];
}

// 
export async function createLLMClient(): Promise<UniversalLLMClient> {
  return UniversalLLMClient.fromConfig();
}
