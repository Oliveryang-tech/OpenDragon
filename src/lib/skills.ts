/**
 * OpenDragon Skill 
 * ：bash, file_read, file_write
 * ：、、、
 * ：、、
 */

import { Skill, SkillResult } from '@/types/agent';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { systemSkills } from './skills/system';
import { desktopAutomationSkills } from './desktop-automation';

const execAsync = promisify(exec);

// Bash Skill -  shell 
export const bashSkill: Skill = {
  id: 'bash',
  name: 'Bash Command',
  description: ' shell ，、',
  parameters: [
    {
      name: 'command',
      type: 'string',
      required: true,
      description: ' shell ',
    },
    {
      name: 'timeout',
      type: 'number',
      required: false,
      description: '（）',
      default: 30000,
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const command = params.command as string;
      const timeout = (params.timeout as number) || 30000;
      
      const workspaceRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
      
      const { stdout, stderr } = await execAsync(command, {
        timeout,
        maxBuffer: 1024 * 1024, // 1MB buffer
        cwd: workspaceRoot, // 
      });

      return {
        success: true,
        data: {
          stdout: stdout.trim(),
          stderr: stderr.trim(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
};

// File Read Skill - 
export const fileReadSkill: Skill = {
  id: 'file_read',
  name: 'File Read',
  description: '，',
  parameters: [
    {
      name: 'path',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'encoding',
      type: 'string',
      required: false,
      description: '（utf-8, binary）',
      default: 'utf-8',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const filePath = params.path as string;
      const encoding = (params.encoding as BufferEncoding) || 'utf-8';
      
      // ：
      const resolvedPath = path.resolve(filePath);
      const workspaceRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
      if (!resolvedPath.startsWith(workspaceRoot) && !resolvedPath.startsWith('/tmp')) {
        return {
          success: false,
          error: 'Access denied: path outside workspace',
        };
      }

      const content = await fs.readFile(resolvedPath, encoding);
      
      return {
        success: true,
        data: {
          content,
          path: resolvedPath,
          encoding,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
};

// File Write Skill - 
export const fileWriteSkill: Skill = {
  id: 'file_write',
  name: 'File Write',
  description: '，',
  parameters: [
    {
      name: 'path',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'content',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'mode',
      type: 'string',
      required: false,
      description: '（overwrite, append）',
      default: 'overwrite',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const filePath = params.path as string;
      const content = params.content as string;
      const mode = (params.mode as string) || 'overwrite';
      
      // ：
      const resolvedPath = path.resolve(filePath);
      const workspaceRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
      if (!resolvedPath.startsWith(workspaceRoot) && !resolvedPath.startsWith('/tmp')) {
        return {
          success: false,
          error: 'Access denied: path outside workspace',
        };
      }

      // 
      await fs.mkdir(path.dirname(resolvedPath), { recursive: true });
      
      // 
      if (mode === 'append') {
        await fs.appendFile(resolvedPath, content, 'utf-8');
      } else {
        await fs.writeFile(resolvedPath, content, 'utf-8');
      }
      
      return {
        success: true,
        data: {
          path: resolvedPath,
          mode,
          size: content.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
};

// Skill 
export class SkillRegistry {
  private skills: Map<string, Skill> = new Map();

  constructor() {
    //  Skills
    this.register(bashSkill);
    this.register(fileReadSkill);
    this.register(fileWriteSkill);
    
    //  Skills
    systemSkills.forEach((skill) => this.register(skill));
    
    //  Skills
    desktopAutomationSkills.forEach((skill) => this.register(skill));
  }

  register(skill: Skill): void {
    this.skills.set(skill.id, skill);
  }

  get(skillId: string): Skill | undefined {
    return this.skills.get(skillId);
  }

  list(): Skill[] {
    return Array.from(this.skills.values());
  }

  async execute(skillId: string, params: Record<string, unknown>): Promise<SkillResult> {
    const skill = this.skills.get(skillId);
    if (!skill) {
      return {
        success: false,
        error: `Skill not found: ${skillId}`,
      };
    }
    return await skill.execute(params);
  }
}

//  Skill 
export const skillRegistry = new SkillRegistry();
