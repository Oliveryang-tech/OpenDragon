/**
 * OpenDragon 
 *  OpenClaw " + AI"
 */

// 
export interface Message {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

// 
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model?: string;
  temperature?: number;
}

// Skill 
export interface Skill {
  id: string;
  name: string;
  description: string;
  parameters: SkillParameter[];
  execute: (params: Record<string, unknown>) => Promise<SkillResult>;
}

export interface SkillParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  required: boolean;
  description: string;
  default?: unknown;
}

export interface SkillResult {
  success: boolean;
  data?: unknown;
  error?: string;
}

// Agent 
export interface AgentDecision {
  action: 'respond' | 'use_skill' | 'ask_clarification';
  skillId?: string;
  skillParams?: Record<string, unknown>;
  response?: string;
  reasoning?: string;
}

// LLM 
export interface LLMConfig {
  model: string;
  temperature?: number;
  maxTokens?: number;
  thinking?: boolean;
  caching?: boolean;
}

// Agent 
export interface AgentConfig {
  name: string;
  description: string;
  systemPrompt: string;
  skills: string[];
  llmConfig: LLMConfig;
}

// API 
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 
export interface StreamEvent {
  type: 'token' | 'skill_start' | 'skill_end' | 'thinking' | 'error' | 'done';
  content?: string;
  skillId?: string;
  skillName?: string;
  error?: string;
}

// Dashboard 
export interface DashboardStats {
  totalConversations: number;
  totalMessages: number;
  activeSkills: number;
  averageResponseTime: number;
}
