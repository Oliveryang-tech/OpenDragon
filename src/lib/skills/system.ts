/**
 * OpenDragon  Skills
 * ：、、
 */

import { Skill, SkillResult } from '@/types/agent';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import os from 'os';

const execAsync = promisify(exec);

// ====================  Skills ====================

//  Skill
export const systemInfoSkill: Skill = {
  id: 'system_info',
  name: 'System Information',
  description: '，CPU、、、',
  parameters: [
    {
      name: 'type',
      type: 'string',
      required: false,
      description: '：cpu, memory, disk, network, all',
      default: 'all',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const type = (params.type as string) || 'all';
      const result: Record<string, unknown> = {};

      if (type === 'all' || type === 'cpu') {
        const cpus = os.cpus();
        result.cpu = {
          model: cpus[0].model,
          cores: cpus.length,
          speed: cpus[0].speed + ' MHz',
          usage: process.cpuUsage(),
        };
      }

      if (type === 'all' || type === 'memory') {
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        result.memory = {
          total: (totalMem / 1024 / 1024 / 1024).toFixed(2) + ' GB',
          free: (freeMem / 1024 / 1024 / 1024).toFixed(2) + ' GB',
          used: ((totalMem - freeMem) / 1024 / 1024 / 1024).toFixed(2) + ' GB',
          usage: ((1 - freeMem / totalMem) * 100).toFixed(2) + '%',
        };
      }

      if (type === 'all' || type === 'disk') {
        try {
          const { stdout } = await execAsync('df -h');
          result.disk = stdout;
        } catch {
          result.disk = 'Disk information not available';
        }
      }

      if (type === 'all' || type === 'network') {
        const networkInterfaces = os.networkInterfaces();
        result.network = Object.keys(networkInterfaces).map((name) => ({
          name,
          addresses: networkInterfaces[name]?.map((addr) => addr.address),
        }));
      }

      if (type === 'all') {
        result.hostname = os.hostname();
        result.platform = os.platform();
        result.type = os.type();
        result.release = os.release();
        result.uptime = (os.uptime() / 3600).toFixed(2) + ' hours';
        result.userInfo = os.userInfo();
      }

      return { success: true, data: result };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
};

// ====================  Skills ====================

//  Skill
export const processListSkill: Skill = {
  id: 'process_list',
  name: 'Process List',
  description: '',
  parameters: [
    {
      name: 'filter',
      type: 'string',
      required: false,
      description: '',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const filter = params.filter as string;
      const platform = os.platform();

      let command: string;
      if (platform === 'win32') {
        command = filter
          ? `tasklist | findstr /I "${filter}"`
          : 'tasklist';
      } else {
        command = filter
          ? `ps aux | grep -i "${filter}" | grep -v grep`
          : 'ps aux --sort=-%mem | head -20';
      }

      const { stdout } = await execAsync(command);
      return { success: true, data: stdout };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
};

//  Skill
export const processKillSkill: Skill = {
  id: 'process_kill',
  name: 'Process Kill',
  description: '',
  parameters: [
    {
      name: 'pid',
      type: 'number',
      required: false,
      description: 'ID（name）',
    },
    {
      name: 'name',
      type: 'string',
      required: false,
      description: '（pid）',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const pid = params.pid as number;
      const name = params.name as string;
      const platform = os.platform();

      if (!pid && !name) {
        return {
          success: false,
          error: 'Please provide either pid or name',
        };
      }

      let command: string;
      if (platform === 'win32') {
        command = pid
          ? `taskkill /F /PID ${pid}`
          : `taskkill /F /IM ${name}`;
      } else {
        command = pid
          ? `kill -9 ${pid}`
          : `pkill -9 ${name}`;
      }

      const { stdout, stderr } = await execAsync(command);
      return {
        success: true,
        data: { stdout, stderr, message: 'Process killed successfully' },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to kill process',
      };
    }
  },
};

//  Skill
export const appLaunchSkill: Skill = {
  id: 'app_launch',
  name: 'Launch Application',
  description: '',
  parameters: [
    {
      name: 'app',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'args',
      type: 'string',
      required: false,
      description: '',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const app = params.app as string;
      const args = (params.args as string) || '';
      const platform = os.platform();

      let command: string;
      if (platform === 'win32') {
        command = `start "" "${app}" ${args}`;
      } else if (platform === 'darwin') {
        command = `open -a "${app}" ${args}`;
      } else {
        command = `${app} ${args} &`;
      }

      const { stdout, stderr } = await execAsync(command, {
        timeout: 5000,
      });

      return {
        success: true,
        data: { stdout, stderr, message: `Application ${app} launched` },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to launch application',
      };
    }
  },
};

// ====================  Skills ====================

//  Skill
export const fileCopySkill: Skill = {
  id: 'file_copy',
  name: 'File Copy',
  description: '',
  parameters: [
    {
      name: 'source',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'destination',
      type: 'string',
      required: true,
      description: '',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const source = params.source as string;
      const destination = params.destination as string;

      await fs.cp(source, destination, { recursive: true });

      return {
        success: true,
        data: {
          source,
          destination,
          message: 'File copied successfully',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to copy file',
      };
    }
  },
};

//  Skill
export const fileMoveSkill: Skill = {
  id: 'file_move',
  name: 'File Move',
  description: '',
  parameters: [
    {
      name: 'source',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'destination',
      type: 'string',
      required: true,
      description: '',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const source = params.source as string;
      const destination = params.destination as string;

      await fs.rename(source, destination);

      return {
        success: true,
        data: {
          source,
          destination,
          message: 'File moved successfully',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to move file',
      };
    }
  },
};

//  Skill
export const fileDeleteSkill: Skill = {
  id: 'file_delete',
  name: 'File Delete',
  description: '',
  parameters: [
    {
      name: 'path',
      type: 'string',
      required: true,
      description: '',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const filePath = params.path as string;

      // 
      const resolvedPath = require('path').resolve(filePath);
      const workspaceRoot = process.env.COZE_WORKSPACE_PATH || process.cwd();
      
      // 
      if (!resolvedPath.startsWith(workspaceRoot) && 
          !resolvedPath.startsWith('/tmp') &&
          !resolvedPath.startsWith('/workspace')) {
        return {
          success: false,
          error: 'Access denied: can only delete files in workspace or /tmp',
        };
      }

      await fs.rm(filePath, { recursive: true, force: true });

      return {
        success: true,
        data: {
          path: filePath,
          message: 'File deleted successfully',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete file',
      };
    }
  },
};

//  Skill
export const directoryListSkill: Skill = {
  id: 'directory_list',
  name: 'Directory List',
  description: '',
  parameters: [
    {
      name: 'path',
      type: 'string',
      required: false,
      description: '（）',
    },
    {
      name: 'hidden',
      type: 'boolean',
      required: false,
      description: '',
      default: false,
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const dirPath = (params.path as string) || '.';
      const hidden = (params.hidden as boolean) || false;

      const command = hidden
        ? `ls -la "${dirPath}"`
        : `ls -l "${dirPath}"`;

      const { stdout } = await execAsync(command);
      return { success: true, data: stdout };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list directory',
      };
    }
  },
};

// ====================  Skills ====================

// HTTP  Skill
export const httpRequestSkill: Skill = {
  id: 'http_request',
  name: 'HTTP Request',
  description: ' HTTP ',
  parameters: [
    {
      name: 'url',
      type: 'string',
      required: true,
      description: 'URL',
    },
    {
      name: 'method',
      type: 'string',
      required: false,
      description: '：GET, POST, PUT, DELETE',
      default: 'GET',
    },
    {
      name: 'data',
      type: 'string',
      required: false,
      description: '（JSON）',
    },
    {
      name: 'headers',
      type: 'string',
      required: false,
      description: '（JSON）',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const url = params.url as string;
      const method = (params.method as string) || 'GET';
      const data = params.data as string;
      const headers = params.headers as string;

      let command = `curl -s -X ${method}`;
      
      if (headers) {
        const headersObj = JSON.parse(headers);
        Object.entries(headersObj).forEach(([key, value]) => {
          command += ` -H "${key}: ${value}"`;
        });
      }
      
      command += ` -H "Content-Type: application/json"`;
      
      if (data) {
        command += ` -d '${data}'`;
      }
      
      command += ` "${url}"`;

      const { stdout, stderr } = await execAsync(command, {
        timeout: 30000,
      });

      return {
        success: true,
        data: {
          response: stdout,
          error: stderr,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'HTTP request failed',
      };
    }
  },
};

//  Skill
export const networkStatusSkill: Skill = {
  id: 'network_status',
  name: 'Network Status',
  description: '',
  parameters: [
    {
      name: 'host',
      type: 'string',
      required: false,
      description: '',
      default: 'google.com',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const host = (params.host as string) || 'google.com';
      const platform = os.platform();

      const command = platform === 'win32'
        ? `ping -n 4 ${host}`
        : `ping -c 4 ${host}`;

      const { stdout } = await execAsync(command);
      return { success: true, data: stdout };
    } catch (error) {
      return {
        success: false,
        error: 'Network connection failed',
      };
    }
  },
};

// ====================  Skills ====================

export const systemSkills = [
  systemInfoSkill,
  processListSkill,
  processKillSkill,
  appLaunchSkill,
  fileCopySkill,
  fileMoveSkill,
  fileDeleteSkill,
  directoryListSkill,
  httpRequestSkill,
  networkStatusSkill,
];
