/**
 *  API
 *  CPU、、
 */

import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface SystemInfo {
  platform: string;
  arch: string;
  cpuCores: number;
  cpuModel: string;
  totalMemory: number; // GB
  freeMemory: number; // GB
  totalDisk: number; // GB
  freeDisk: number; // GB
  gpu?: string;
  canRunLocal: boolean;
  recommendedModel?: string;
}

async function getMacSystemInfo(): Promise<Partial<SystemInfo>> {
  try {
    // CPU 
    const { stdout: cpuCores } = await execAsync('sysctl -n hw.ncpu');
    
    // CPU 
    const { stdout: cpuModel } = await execAsync('sysctl -n machdep.cpu.brand_string 2>/dev/null || echo "Apple Silicon"');
    
    // 
    const { stdout: memInfo } = await execAsync('sysctl -n hw.memsize');
    const totalMemory = parseInt(memInfo) / (1024 * 1024 * 1024);
    
    //  (macOS)
    const { stdout: vmStat } = await execAsync('vm_stat | head -10');
    const freePagesMatch = vmStat.match(/free.*?(\d+)/);
    const freePages = freePagesMatch ? parseInt(freePagesMatch[1]) : 0;
    const freeMemory = (freePages * 4096) / (1024 * 1024 * 1024); //  4KB
    
    // 
    const { stdout: diskInfo } = await execAsync('df -k / | tail -1');
    const diskParts = diskInfo.split(/\s+/);
    const totalDisk = parseInt(diskParts[1]) / (1024 * 1024);
    const freeDisk = parseInt(diskParts[3]) / (1024 * 1024);
    
    // GPU  (Apple Silicon  AMD)
    let gpu: string | undefined;
    try {
      const { stdout: gpuInfo } = await execAsync('system_profiler SPDisplaysDataType 2>/dev/null | grep "Chipset Model" | head -1');
      gpu = gpuInfo.replace(/Chipset Model:\s*/, '').trim();
    } catch {
      // GPU ，
    }
    
    return {
      cpuCores: parseInt(cpuCores),
      cpuModel: cpuModel.trim(),
      totalMemory: Math.round(totalMemory * 10) / 10,
      freeMemory: Math.round(freeMemory * 10) / 10,
      totalDisk: Math.round(totalDisk),
      freeDisk: Math.round(freeDisk),
      gpu,
    };
  } catch (error) {
    console.error('macOS system info error:', error);
    return {};
  }
}

async function getLinuxSystemInfo(): Promise<Partial<SystemInfo>> {
  try {
    // CPU 
    const { stdout: cpuCores } = await execAsync('nproc');
    
    // CPU 
    const { stdout: cpuModel } = await execAsync('cat /proc/cpuinfo | grep "model name" | head -1 | cut -d: -f2');
    
    // 
    const { stdout: memInfo } = await execAsync('cat /proc/meminfo | grep -E "MemTotal|MemAvailable"');
    const totalMatch = memInfo.match(/MemTotal:\s+(\d+)/);
    const freeMatch = memInfo.match(/MemAvailable:\s+(\d+)/);
    const totalMemory = totalMatch ? parseInt(totalMatch[1]) / (1024 * 1024) : 0;
    const freeMemory = freeMatch ? parseInt(freeMatch[1]) / (1024 * 1024) : 0;
    
    // 
    const { stdout: diskInfo } = await execAsync('df -k / | tail -1');
    const diskParts = diskInfo.split(/\s+/);
    const totalDisk = parseInt(diskParts[1]) / (1024 * 1024);
    const freeDisk = parseInt(diskParts[3]) / (1024 * 1024);
    
    // GPU 
    let gpu: string | undefined;
    try {
      const { stdout: gpuInfo } = await execAsync('lspci | grep -i vga 2>/dev/null | head -1');
      gpu = gpuInfo.replace(/.*:\s*/, '').trim();
    } catch {
      // GPU ，
    }
    
    return {
      cpuCores: parseInt(cpuCores),
      cpuModel: cpuModel.trim(),
      totalMemory: Math.round(totalMemory * 10) / 10,
      freeMemory: Math.round(freeMemory * 10) / 10,
      totalDisk: Math.round(totalDisk),
      freeDisk: Math.round(freeDisk),
      gpu,
    };
  } catch (error) {
    console.error('Linux system info error:', error);
    return {};
  }
}

async function getWindowsSystemInfo(): Promise<Partial<SystemInfo>> {
  try {
    // CPU 
    const { stdout: cpuCores } = await execAsync('echo %NUMBER_OF_PROCESSORS%');
    
    // CPU 
    const { stdout: cpuModel } = await execAsync('wmic cpu get name | findstr /v "Name"');
    
    //  ( PowerShell)
    const { stdout: memInfo } = await execAsync('powershell "(Get-CimInstance Win32_OperatingSystem) | Select-Object TotalVisibleMemorySize, FreePhysicalMemory | ConvertTo-Json"');
    const mem = JSON.parse(memInfo);
    const totalMemory = mem.TotalVisibleMemorySize / (1024 * 1024);
    const freeMemory = mem.FreePhysicalMemory / (1024 * 1024);
    
    // 
    const { stdout: diskInfo } = await execAsync('wmic logicaldisk where "DeviceID=\'C:\'" get Size,FreeSpace /format:csv');
    const lines = diskInfo.split('\n').filter((l: string) => l.trim());
    const diskParts = lines[1].split(',');
    const totalDisk = parseInt(diskParts[1]) / (1024 * 1024 * 1024);
    const freeDisk = parseInt(diskParts[2]) / (1024 * 1024 * 1024);
    
    // GPU 
    let gpu: string | undefined;
    try {
      const { stdout: gpuInfo } = await execAsync('wmic path win32_VideoController get name | findstr /v "Name"');
      gpu = gpuInfo.trim();
    } catch {
      // GPU ，
    }
    
    return {
      cpuCores: parseInt(cpuCores.trim()),
      cpuModel: cpuModel.trim(),
      totalMemory: Math.round(totalMemory * 10) / 10,
      freeMemory: Math.round(freeMemory * 10) / 10,
      totalDisk: Math.round(totalDisk),
      freeDisk: Math.round(freeDisk),
      gpu,
    };
  } catch (error) {
    console.error('Windows system info error:', error);
    return {};
  }
}

//  Ollama
async function checkOllamaInstalled(): Promise<boolean> {
  try {
    await execAsync('which ollama || where ollama 2>/dev/null');
    return true;
  } catch {
    return false;
  }
}

// 
function recommendModel(freeMemory: number): { canRunLocal: boolean; recommendedModel: string } {
  if (freeMemory >= 16) {
    return { canRunLocal: true, recommendedModel: 'ollama-llama3.1' };
  } else if (freeMemory >= 8) {
    return { canRunLocal: true, recommendedModel: 'ollama-llama3.2' };
  } else if (freeMemory >= 6) {
    return { canRunLocal: true, recommendedModel: 'ollama-phi3' };
  } else {
    return { canRunLocal: false, recommendedModel: 'cloud' };
  }
}

export async function GET(request: NextRequest) {
  try {
    const platform = process.platform;
    const arch = process.arch;
    
    let systemInfo: Partial<SystemInfo> = {
      platform,
      arch,
    };
    
    // 
    switch (platform) {
      case 'darwin':
        systemInfo = { ...systemInfo, ...(await getMacSystemInfo()) };
        break;
      case 'linux':
        systemInfo = { ...systemInfo, ...(await getLinuxSystemInfo()) };
        break;
      case 'win32':
        systemInfo = { ...systemInfo, ...(await getWindowsSystemInfo()) };
        break;
      default:
        //  Node.js 
        systemInfo = {
          ...systemInfo,
          cpuCores: 1,
          totalMemory: 8,
          freeMemory: 4,
          totalDisk: 100,
          freeDisk: 50,
        };
    }
    
    // 
    const freeMemory = systemInfo.freeMemory || 0;
    const { canRunLocal, recommendedModel } = recommendModel(freeMemory);
    
    //  Ollama 
    const ollamaInstalled = await checkOllamaInstalled();
    
    const result: SystemInfo = {
      platform: systemInfo.platform || 'unknown',
      arch: systemInfo.arch || 'unknown',
      cpuCores: systemInfo.cpuCores || 1,
      cpuModel: systemInfo.cpuModel || 'Unknown',
      totalMemory: systemInfo.totalMemory || 0,
      freeMemory: systemInfo.freeMemory || 0,
      totalDisk: systemInfo.totalDisk || 0,
      freeDisk: systemInfo.freeDisk || 0,
      gpu: systemInfo.gpu,
      canRunLocal,
      recommendedModel,
    };
    
    return NextResponse.json({
      success: true,
      data: result,
      extras: {
        ollamaInstalled,
        recommendation: canRunLocal 
          ? ` ${recommendedModel.replace('ollama-', '')} `
          : ' API',
      },
    });
  } catch (error) {
    console.error('System detection error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : '',
      },
      { status: 500 }
    );
  }
}
