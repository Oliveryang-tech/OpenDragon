@echo off
REM OpenDragon 桌面客户端启动脚本 (Windows)

echo 🐉 OpenDragon 桌面客户端启动器
echo ================================
echo.

REM 检查 Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ 错误: 未安装 Node.js
    echo 请先安装 Node.js: https://nodejs.org/
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✅ Node.js 版本: %NODE_VERSION%
echo.

REM 检查依赖
if not exist "node_modules\ws" (
    echo 📦 安装 WebSocket 依赖...
    pnpm add ws
    echo.
)

echo 🪟 检测到 Windows 系统
echo ✅ PowerShell 已内置，可直接使用
echo.

REM 设置服务器 URL
if "%OPENDRAGON_URL%"=="" (
    set SERVER_URL=ws://localhost:8001
) else (
    set SERVER_URL=%OPENDRAGON_URL%
)
echo 🌐 服务器地址: %SERVER_URL%
echo.

echo 🚀 启动桌面客户端...
echo ================================
echo.

node scripts/desktop-client.js
