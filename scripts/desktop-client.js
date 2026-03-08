#!/usr/bin/env node
/**
 * OpenDragon 桌面客户端
 * 在本地运行此脚本，通过 WebSocket 连接到 OpenDragon 服务器
 * 实现真正的桌面自动化控制
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

const execAsync = promisify(exec);

// WebSocket 客户端
let ws = null;
const SERVER_URL = process.env.OPENDRAGON_URL || 'ws://localhost:8001';

// ==================== 桌面自动化函数 ====================

// 模拟鼠标点击
async function mouseClick(x, y, button = 'left') {
  if (os.platform() === 'win32') {
    // Windows 使用 PowerShell
    const ps = `
      Add-Type -AssemblyName System.Windows.Forms
      [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point(${x}, ${y})
      Start-Sleep -Milliseconds 100
      ${button === 'left' 
        ? '$mouseEvent = [System.Windows.Forms.MouseEvents]::LeftClick'
        : '$mouseEvent = [System.Windows.Forms.MouseEvents]::RightClick'}
    `;
    await execAsync(`powershell -command "${ps}"`);
  } else if (os.platform() === 'darwin') {
    // macOS 使用 AppleScript
    await execAsync(`osascript -e 'tell application "System Events" to click at {${x}, ${y}}'`);
  } else {
    // Linux 使用 xdotool (需要安装)
    await execAsync(`xdotool mousemove ${x} ${y} click ${button === 'left' ? '1' : '3'}`);
  }
  return { success: true, message: `Clicked at (${x}, ${y})` };
}

// 模拟键盘输入
async function keyboardType(text) {
  if (os.platform() === 'win32') {
    await execAsync(`powershell -c "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${text}')"`);
  } else if (os.platform() === 'darwin') {
    await execAsync(`osascript -e 'tell application "System Events" to keystroke "${text}"'`);
  } else {
    await execAsync(`xdotool type "${text}"`);
  }
  return { success: true, message: `Typed: ${text}` };
}

// 按下特殊键
async function pressKey(key) {
  const keyMap = {
    'enter': 'Return',
    'tab': 'Tab',
    'escape': 'Escape',
    'space': 'space',
    'backspace': 'BackSpace',
    'delete': 'Delete',
    'up': 'Up',
    'down': 'Down',
    'left': 'Left',
    'right': 'Right',
    'ctrl': 'Control_L',
    'alt': 'Alt_L',
    'shift': 'Shift_L',
    'cmd': 'Meta_L',
  };

  const mappedKey = keyMap[key.toLowerCase()] || key;

  if (os.platform() === 'win32') {
    await execAsync(`powershell -c "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{${mappedKey}}')"`);
  } else if (os.platform() === 'darwin') {
    await execAsync(`osascript -e 'tell application "System Events" to key code ${mappedKey}'`);
  } else {
    await execAsync(`xdotool key ${mappedKey}`);
  }
  return { success: true, message: `Pressed key: ${key}` };
}

// 组合键
async function hotkey(...keys) {
  if (os.platform() === 'win32') {
    const keyStr = keys.map(k => k.charAt(0).toUpperCase() + k.slice(1)).join('+');
    await execAsync(`powershell -c "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^%{${keyStr}}')"`);
  } else if (os.platform() === 'darwin') {
    const keyStr = keys.map(k => k.toLowerCase()).join(' down } {');
    await execAsync(`osascript -e 'tell application "System Events" to keystroke "${keys[keys.length - 1]}" using {${keys.slice(0, -1).map(k => k + ' down').join(', ')}}'`);
  } else {
    const keyStr = keys.join('+');
    await execAsync(`xdotool key ${keyStr}`);
  }
  return { success: true, message: `Pressed hotkey: ${keys.join(' + ')}` };
}

// 移动鼠标
async function mouseMove(x, y) {
  if (os.platform() === 'win32') {
    await execAsync(`powershell -c "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point(${x}, ${y})"`);
  } else if (os.platform() === 'darwin') {
    await execAsync(`osascript -e 'tell application "System Events" to set mouse position to {${x}, ${y}}'`);
  } else {
    await execAsync(`xdotool mousemove ${x} ${y}`);
  }
  return { success: true, message: `Mouse moved to (${x}, ${y})` };
}

// 拖拽
async function mouseDrag(fromX, fromY, toX, toY) {
  if (os.platform() === 'linux') {
    await execAsync(`xdotool mousemove ${fromX} ${fromY} mousedown 1 mousemove ${toX} ${toY} mouseup 1`);
  } else {
    await mouseMove(fromX, fromY);
    await mouseClick(fromX, fromY);
    await mouseMove(toX, toY);
  }
  return { success: true, message: `Dragged from (${fromX}, ${fromY}) to (${toX}, ${toY})` };
}

// 滚动
async function scroll(direction, amount = 3) {
  const scrollAmount = direction === 'down' ? amount : -amount;
  
  if (os.platform() === 'darwin') {
    await execAsync(`osascript -e 'tell application "System Events" to tell process "Window Server" to key code ${direction === 'down' ? '125' : '126'} using {command down}'`);
  } else if (os.platform() === 'linux') {
    await execAsync(`xdotool click ${direction === 'down' ? '5' : '4'} repeat ${amount}`);
  } else {
    // Windows
    await execAsync(`powershell -c "$wshell = New-Object -ComObject WScript.Shell; $wshell.SendKeys('${direction === 'down' ? '{PGDN}' : '{PGUP}'}')"`);
  }
  return { success: true, message: `Scrolled ${direction}` };
}

// 获取鼠标位置
async function getMousePosition() {
  if (os.platform() === 'linux') {
    const { stdout } = await execAsync('xdotool getmouselocation');
    const match = stdout.match(/x:(\d+) y:(\d+)/);
    if (match) {
      return { success: true, x: parseInt(match[1]), y: parseInt(match[2]) };
    }
  }
  return { success: false, error: 'Not implemented for this platform' };
}

// 获取屏幕尺寸
async function getScreenSize() {
  if (os.platform() === 'win32') {
    const { stdout } = await execAsync('powershell -c "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Screen]::PrimaryScreen.Bounds"');
    const match = stdout.match(/Width=(\d+).*Height=(\d+)/s);
    if (match) {
      return { success: true, width: parseInt(match[1]), height: parseInt(match[2]) };
    }
  } else if (os.platform() === 'darwin') {
    const { stdout } = await execAsync('osascript -e "tell application \\"Finder\\" to get bounds of window of desktop"');
    const [x, y, width, height] = stdout.trim().split(', ').map(Number);
    return { success: true, width, height };
  }
  return { success: false, error: 'Not implemented' };
}

// ==================== WebSocket 连接 ====================

function connect() {
  console.log(`Connecting to OpenDragon server at ${SERVER_URL}...`);
  
  // 注意：这里需要 WebSocket 库
  // 在实际部署中，你需要安装 ws 包: npm install ws
  try {
    const WebSocket = require('ws');
    ws = new WebSocket(SERVER_URL);
    
    ws.on('open', () => {
      console.log('✅ Connected to OpenDragon server');
      ws.send(JSON.stringify({
        type: 'register',
        clientType: 'desktop',
        platform: os.platform(),
        hostname: os.hostname(),
      }));
    });
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data);
        console.log('Received command:', message);
        
        let result;
        switch (message.command) {
          case 'mouse_click':
            result = await mouseClick(message.x, message.y, message.button);
            break;
          case 'mouse_move':
            result = await mouseMove(message.x, message.y);
            break;
          case 'mouse_drag':
            result = await mouseDrag(message.fromX, message.fromY, message.toX, message.toY);
            break;
          case 'scroll':
            result = await scroll(message.direction, message.amount);
            break;
          case 'keyboard_type':
            result = await keyboardType(message.text);
            break;
          case 'press_key':
            result = await pressKey(message.key);
            break;
          case 'hotkey':
            result = await hotkey(...message.keys);
            break;
          case 'get_mouse_position':
            result = await getMousePosition();
            break;
          case 'get_screen_size':
            result = await getScreenSize();
            break;
          default:
            result = { success: false, error: 'Unknown command' };
        }
        
        ws.send(JSON.stringify({
          type: 'result',
          id: message.id,
          result,
        }));
      } catch (error) {
        console.error('Error processing command:', error);
        ws.send(JSON.stringify({
          type: 'error',
          error: error.message,
        }));
      }
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
    
    ws.on('close', () => {
      console.log('Connection closed. Reconnecting in 5s...');
      setTimeout(connect, 5000);
    });
  } catch (error) {
    console.error('Failed to connect:', error.message);
    console.log('Make sure to install ws: npm install ws');
    console.log('Or use: pnpm add ws');
  }
}

// ==================== 启动客户端 ====================

console.log('🐉 OpenDragon Desktop Client');
console.log('=============================');
console.log(`Platform: ${os.platform()}`);
console.log(`Hostname: ${os.hostname()}`);
console.log('');

connect();

// 保持进程运行
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  if (ws) ws.close();
  process.exit(0);
});
