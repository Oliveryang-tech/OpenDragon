/**
 * OpenDragon 
 * ：、、
 */

import { Skill, SkillResult } from '@/types/agent';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

// ====================  Skills ====================

//  Skill
export const browserOpenSkill: Skill = {
  id: 'browser_open',
  name: 'Open Browser',
  description: '',
  parameters: [
    {
      name: 'url',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'browser',
      type: 'string',
      required: false,
      description: '：chrome, firefox, safari, edge',
      default: 'chrome',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const url = params.url as string;
      const browser = (params.browser as string) || 'chrome';
      
      // 
      const commands: Record<string, string> = {
        chrome: process.platform === 'win32' 
          ? `start chrome "${url}"`
          : process.platform === 'darwin'
          ? `open -a "Google Chrome" "${url}"`
          : `google-chrome "${url}" &`,
        firefox: process.platform === 'win32'
          ? `start firefox "${url}"`
          : process.platform === 'darwin'
          ? `open -a Firefox "${url}"`
          : `firefox "${url}" &`,
        safari: process.platform === 'darwin'
          ? `open -a Safari "${url}"`
          : `echo "Safari only available on macOS"`,
        edge: process.platform === 'win32'
          ? `start msedge "${url}"`
          : `echo "Edge only available on Windows"`,
      };

      const command = commands[browser] || commands.chrome;
      const { stdout, stderr } = await execAsync(command);

      return {
        success: true,
        data: {
          message: ` ${browser}  ${url}`,
          url,
          browser,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to open browser',
      };
    }
  },
};

//  Skill
export const webSearchSkill: Skill = {
  id: 'web_search',
  name: 'Web Search',
  description: '',
  parameters: [
    {
      name: 'query',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'engine',
      type: 'string',
      required: false,
      description: '：google, bing, baidu',
      default: 'google',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const query = encodeURIComponent(params.query as string);
      const engine = (params.engine as string) || 'google';
      
      const urls: Record<string, string> = {
        google: `https://www.google.com/search?q=${query}`,
        bing: `https://www.bing.com/search?q=${query}`,
        baidu: `https://www.baidu.com/s?wd=${query}`,
      };

      const url = urls[engine] || urls.google;
      
      //  browser_open 
      const command = process.platform === 'win32'
        ? `start chrome "${url}"`
        : process.platform === 'darwin'
        ? `open -a "Google Chrome" "${url}"`
        : `google-chrome "${url}" &`;

      await execAsync(command);

      return {
        success: true,
        data: {
          message: `: ${params.query}`,
          searchUrl: url,
          engine,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Search failed',
      };
    }
  },
};

// ====================  Skills ====================

//  Skill
export const openFolderSkill: Skill = {
  id: 'open_folder',
  name: 'Open Folder',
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
      const folderPath = params.path as string;
      
      // 
      const command = process.platform === 'win32'
        ? `explorer "${folderPath}"`
        : process.platform === 'darwin'
        ? `open "${folderPath}"`
        : `xdg-open "${folderPath}"`;

      const { stdout, stderr } = await execAsync(command);

      return {
        success: true,
        data: {
          message: `: ${folderPath}`,
          path: folderPath,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to open folder',
      };
    }
  },
};

//  Skill
export const openDocumentSkill: Skill = {
  id: 'open_document',
  name: 'Open Document',
  description: '（Word, Excel, PDF ）',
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
      const docPath = params.path as string;
      
      // 
      try {
        await fs.access(docPath);
      } catch {
        return {
          success: false,
          error: `: ${docPath}`,
        };
      }

      // 
      const command = process.platform === 'win32'
        ? `start "" "${docPath}"`
        : process.platform === 'darwin'
        ? `open "${docPath}"`
        : `xdg-open "${docPath}"`;

      await execAsync(command);

      return {
        success: true,
        data: {
          message: `: ${docPath}`,
          path: docPath,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to open document',
      };
    }
  },
};

//  Skill
export const editTextFileSkill: Skill = {
  id: 'edit_text_file',
  name: 'Edit Text File',
  description: '',
  parameters: [
    {
      name: 'path',
      type: 'string',
      required: true,
      description: '',
    },
    {
      name: 'editor',
      type: 'string',
      required: false,
      description: '：notepad, vscode, sublime, vim',
      default: 'vscode',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const filePath = params.path as string;
      const editor = (params.editor as string) || 'vscode';

      // 
      const editors: Record<string, string> = {
        notepad: process.platform === 'win32' ? `notepad "${filePath}"` : `nano "${filePath}"`,
        vscode: `code "${filePath}"`,
        sublime: process.platform === 'win32' 
          ? `subl "${filePath}"`
          : process.platform === 'darwin'
          ? `open -a "Sublime Text" "${filePath}"`
          : `subl "${filePath}"`,
        vim: `vim "${filePath}"`,
      };

      const command = editors[editor] || editors.vscode;
      const { stdout, stderr } = await execAsync(command, {
        timeout: 5000,
      });

      return {
        success: true,
        data: {
          message: ` ${editor} : ${filePath}`,
          path: filePath,
          editor,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to open editor',
      };
    }
  },
};

// ====================  Skills ====================

//  Skill
export const screenshotSkill: Skill = {
  id: 'screenshot',
  name: 'Take Screenshot',
  description: '',
  parameters: [
    {
      name: 'output',
      type: 'string',
      required: false,
      description: '',
      default: '/tmp/screenshot.png',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const outputPath = (params.output as string) || '/tmp/screenshot.png';
      
      const command = process.platform === 'win32'
        ? `powershell -command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $bitmap = New-Object System.Drawing.Bitmap([System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Width, [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Height); $graphics = [System.Drawing.Graphics]::FromImage($bitmap); $graphics.CopyFromScreen([System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Location, [System.Drawing.Point]::Empty, [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Size); $bitmap.Save('${outputPath}');"`
        : process.platform === 'darwin'
        ? `screencapture "${outputPath}"`
        : `import -window root "${outputPath}"`;

      await execAsync(command, { timeout: 10000 });

      return {
        success: true,
        data: {
          message: `: ${outputPath}`,
          path: outputPath,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Screenshot failed',
      };
    }
  },
};

//  Skill
export const clipboardSkill: Skill = {
  id: 'clipboard',
  name: 'Clipboard Operations',
  description: '',
  parameters: [
    {
      name: 'action',
      type: 'string',
      required: true,
      description: '：read, write',
    },
    {
      name: 'content',
      type: 'string',
      required: false,
      description: '（action=write ）',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const action = params.action as string;
      const content = params.content as string;

      if (action === 'write') {
        if (!content) {
          return { success: false, error: 'Content is required for write action' };
        }

        const command = process.platform === 'win32'
          ? `echo | set /p="${content}" | clip`
          : process.platform === 'darwin'
          ? `echo "${content}" | pbcopy`
          : `echo "${content}" | xclip -selection clipboard`;

        await execAsync(command);

        return {
          success: true,
          data: { message: `: ${content}` },
        };
      } else if (action === 'read') {
        const command = process.platform === 'win32'
          ? 'powershell -command "Get-Clipboard"'
          : process.platform === 'darwin'
          ? 'pbpaste'
          : 'xclip -selection clipboard -o';

        const { stdout } = await execAsync(command);

        return {
          success: true,
          data: {
            message: '',
            content: stdout.trim(),
          },
        };
      }

      return { success: false, error: 'Invalid action. Use read or write.' };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Clipboard operation failed',
      };
    }
  },
};

//  Skill
export const volumeControlSkill: Skill = {
  id: 'volume_control',
  name: 'Volume Control',
  description: '',
  parameters: [
    {
      name: 'action',
      type: 'string',
      required: true,
      description: '：mute, unmute, up, down, set',
    },
    {
      name: 'level',
      type: 'number',
      required: false,
      description: '（0-100，action=set ）',
    },
  ],
  execute: async (params: Record<string, unknown>): Promise<SkillResult> => {
    try {
      const action = params.action as string;
      const level = params.level as number;

      let command: string;

      if (process.platform === 'darwin') {
        switch (action) {
          case 'mute':
            command = 'osascript -e "set volume output muted true"';
            break;
          case 'unmute':
            command = 'osascript -e "set volume output muted false"';
            break;
          case 'up':
            command = 'osascript -e "set volume output volume (output volume of (get volume settings) + 10)"';
            break;
          case 'down':
            command = 'osascript -e "set volume output volume (output volume of (get volume settings) - 10)"';
            break;
          case 'set':
            command = `osascript -e "set volume output volume ${level}"`;
            break;
          default:
            return { success: false, error: 'Invalid action' };
        }
      } else if (process.platform === 'win32') {
        switch (action) {
          case 'mute':
            command = 'powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]173)"';
            break;
          case 'up':
            command = 'powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]175)"';
            break;
          case 'down':
            command = 'powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]174)"';
            break;
          default:
            return { success: false, error: 'Action not supported on Windows' };
        }
      } else {
        return {
          success: false,
          error: 'Volume control not implemented for this platform',
        };
      }

      await execAsync(command);

      return {
        success: true,
        data: {
          message: `: ${action}${level ? ` (${level})` : ''}`,
          action,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Volume control failed',
      };
    }
  },
};

// ====================  Skills ====================

export const desktopAutomationSkills = [
  browserOpenSkill,
  webSearchSkill,
  openFolderSkill,
  openDocumentSkill,
  editTextFileSkill,
  screenshotSkill,
  clipboardSkill,
  volumeControlSkill,
];
