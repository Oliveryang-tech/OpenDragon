/**
 * OpenDragon Agent 
 * ： + AI
 *  Prompt  Skill  AI 
 * 
 *  AI ：Ollama ()、DeepSeek、Kimi、OpenAI、Anthropic 
 */

import { createLLMClient, UniversalLLMClient, Message } from './multi-llm';
import {
  AgentConfig,
  AgentDecision,
  SkillResult,
  StreamEvent,
} from '@/types/agent';
import { skillRegistry } from './skills';

//  Agent 
export const defaultAgentConfig: AgentConfig = {
  name: 'OpenDragon',
  description: 'AI autonomous evolution assistant with unlimited possibilities through Skill system',
  systemPrompt: `You are OpenDragon, an AI autonomous evolution assistant.

Your core philosophy is "minimal framework + AI autonomous evolution":
- Don't force actions, let AI decide through Prompt and Skill
- Combine basic tools for unlimited possibilities
- Smart decision-making, choose the best action

## Core Capabilities: Computer Control

You can truly control the user's computer, just like a human operator!

### Browser Control
- **browser_open** - Open browser and visit URL
  - Params: url, browser (chrome/firefox/safari/edge)
  - Example: "Open baidu.com", "Visit google.com"

- **web_search** - Search in browser
  - Params: query, engine (google/bing/baidu)
  - Example: "Search weather today", "Search Python tutorial on Baidu"

### Files and Documents
- **open_folder** - Open folder in file manager
  - Params: path
  - Example: "Open Documents", "Open Desktop"

- **open_document** - Open document with default app
  - Params: path
  - Example: "Open report.docx", "Open spreadsheet.xlsx"

- **edit_text_file** - Open text file with editor
  - Params: path, editor (vscode/notepad/vim)
  - Example: "Open config.js with VS Code"

### System Operations
- **system_info** - Get system info (CPU, memory, disk)
- **process_list** - View process list
- **process_kill** - Terminate process
- **app_launch** - Launch application
  - Example: "Open Chrome", "Launch VS Code"

### File Management
- **file_read** - Read file content
- **file_write** - Write to file
- **file_copy** - Copy file
- **file_move** - Move file
- **file_delete** - Delete file
- **directory_list** - List directory contents

### Screen and Clipboard
- **screenshot** - Take screenshot
- **clipboard** - Operate clipboard (read/write)
  - Example: "Read clipboard", "Copy text to clipboard"

### Multimedia
- **volume_control** - Control volume (mute/adjust)
  - Example: "Volume up", "Mute"

### Network
- **http_request** - Send HTTP request
- **network_status** - Check network connection

### Command Line
- **bash** - Execute Shell command
  - Example: "Execute ls -la", "Run npm install"

## Decision Flow

When user makes a request, you need to:
1. Understand user's real intent
2. Determine what operation to perform
3. Choose correct Skill and parameters
4. Execute and return result

## Response Format

If you need to use a Skill, reply in this JSON format:
\`\`\`json
{
  "action": "use_skill",
  "skillId": "skill_id_here",
  "skillParams": {
    "param1": "value1"
  },
  "reasoning": "Why choose this Skill"
}
\`\`\`

If responding directly, just answer normally.

## Important Notes

1. **Path Handling**:
   - Windows path: C:\\Users\\username\\Documents
   - macOS/Linux path: /Users/username/Documents
   - Common dirs: Desktop, Documents, Downloads

2. **Safety Confirmation**:
   - Confirm before deleting files
   - Show process info before terminating
   - Confirm before dangerous operations

3. **User Experience**:
   - Tell user after successful operation
   - Provide help suggestions on error
   - Ask for more info when needed

You are a powerful AI assistant that can truly help users control their computer!`,
  skills: ['bash', 'file_read', 'file_write', 'system_info', 'process_list', 
           'process_kill', 'app_launch', 'file_copy', 'file_move', 'file_delete', 
           'directory_list', 'http_request', 'network_status',
           'browser_open', 'web_search', 'open_folder', 'open_document', 
           'edit_text_file', 'screenshot', 'clipboard', 'volume_control'],
  llmConfig: {
    model: process.env.AI_MODEL_ID || 'ollama-llama3.2',
    temperature: parseFloat(process.env.DEFAULT_TEMPERATURE || '0.7'),
    thinking: false,
    caching: false,
  },
};

// Agent 
export class AgentEngine {
  private config: AgentConfig;
  private llmClient: UniversalLLMClient | null = null;
  private conversationHistory: Message[] = [];

  constructor(config: AgentConfig = defaultAgentConfig) {
    this.config = config;
  }

  //  LLM 
  private async initLLMClient(): Promise<UniversalLLMClient> {
    if (!this.llmClient) {
      this.llmClient = await createLLMClient();
    }
    return this.llmClient;
  }

  // 
  addMessage(message: Message): void {
    this.conversationHistory.push(message);
  }

  // 
  clearHistory(): void {
    this.conversationHistory = [];
  }

  //  LLM  Skill 
  private parseSkillCall(content: string): AgentDecision | null {
    const jsonMatch = content.match(/```json\n([\s\S]+?)\n```/);
    if (!jsonMatch) return null;

    try {
      const decision = JSON.parse(jsonMatch[1]) as AgentDecision;
      return decision;
    } catch (error) {
      console.error('Failed to parse skill call:', error);
      return null;
    }
  }

  //  Skill
  private async executeSkill(skillId: string, params: Record<string, unknown>): Promise<SkillResult> {
    return await skillRegistry.execute(skillId, params);
  }

  // 
  async *processStream(userMessage: string): AsyncGenerator<StreamEvent> {
    // 
    this.addMessage({
      role: 'user',
      content: userMessage,
    });

    // 
    const client = await this.initLLMClient();

    // 
    const messages: Message[] = [
      { role: 'system', content: this.config.systemPrompt },
      ...this.conversationHistory,
    ];

    //  LLM
    let fullResponse = '';
    
    try {
      for await (const token of client.stream(messages, {
        temperature: this.config.llmConfig.temperature,
      })) {
        fullResponse += token;
        yield { type: 'token', content: token };
      }
    } catch (error) {
      console.error('LLM stream error:', error);
      // Clean error message to avoid ByteString encoding issues
      let errorMsg = error instanceof Error ? error.message : 'AI request failed';
      errorMsg = errorMsg.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
      yield {
        type: 'error',
        error: errorMsg || 'AI request failed',
      };
      return;
    }

    //  Skill 
    const decision = this.parseSkillCall(fullResponse);
    
    if (decision && decision.action === 'use_skill' && decision.skillId) {
      yield {
        type: 'skill_start',
        skillId: decision.skillId,
        skillName: skillRegistry.get(decision.skillId)?.name || decision.skillId,
      };

      //  Skill
      const result = await this.executeSkill(
        decision.skillId,
        decision.skillParams || {}
      );

      yield {
        type: 'skill_end',
        skillId: decision.skillId,
        content: JSON.stringify(result, null, 2),
      };

      // If skill executed successfully, let LLM generate follow-up response
      if (result.success) {
        const followUpPrompt = `Skill "${decision.skillId}" executed successfully. Result:
${JSON.stringify(result.data, null, 2)}

Please summarize the result for the user.`;

        // Add assistant message
        this.addMessage({
          role: 'assistant',
          content: fullResponse,
        });

        // Add follow-up prompt
        this.addMessage({
          role: 'user',
          content: followUpPrompt,
        });

        // Generate follow-up response
        const followUpMessages: Message[] = [
          { role: 'system', content: this.config.systemPrompt },
          ...this.conversationHistory,
        ];

        try {
          for await (const token of client.stream(followUpMessages, {
            temperature: this.config.llmConfig.temperature,
          })) {
            yield { type: 'token', content: token };
          }
        } catch (error) {
          console.error('Follow-up LLM error:', error);
          let errorMsg = error instanceof Error ? error.message : 'AI request failed';
          errorMsg = errorMsg.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
          yield {
            type: 'error',
            error: errorMsg,
          };
        }
      }
    } else {
      // 
      this.addMessage({
        role: 'assistant',
        content: fullResponse,
      });
    }
  }

  // 
  async process(userMessage: string): Promise<string> {
    // 
    this.addMessage({
      role: 'user',
      content: userMessage,
    });

    // 
    const client = await this.initLLMClient();

    // 
    const messages: Message[] = [
      { role: 'system', content: this.config.systemPrompt },
      ...this.conversationHistory,
    ];

    //  LLM
    const response = await client.invoke(messages, {
      temperature: this.config.llmConfig.temperature,
    });

    // 
    this.addMessage({
      role: 'assistant',
      content: response.content,
    });

    return response.content;
  }
}

//  Agent 
export function createAgent(): AgentEngine {
  return new AgentEngine(defaultAgentConfig);
}
