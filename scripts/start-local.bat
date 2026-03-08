@echo off
REM OpenDragon 本地完整启动脚本 (Windows)
REM 一键启动所有组件：Web服务 + 桌面客户端 + iMessage监听

cd /d "%~dp0\.."

echo 🐉 OpenDragon 本地部署 - 完整启动
echo ==================================
echo.

REM 检查 Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ 未安装 Node.js
    echo 请先安装 Node.js: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✅ Node.js: %NODE_VERSION%
echo.

REM ==================== 检查配置 ====================

echo 📋 检查配置...

if not exist ".env" (
    echo ⚠️  未找到 .env 文件，使用默认配置
    echo 建议复制 .env.example 并配置 API Key
    echo.
)

findstr /C:"COZE_API_KEY=your_coze_api_key_here" .env >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ⚠️  未配置 COZE_API_KEY，AI 功能可能不可用
    echo 请在 .env 文件中设置您的 Coze API Key
    echo.
) else (
    echo ✅ AI API Key 已配置
)

echo.

REM ==================== 启动选项 ====================

echo 🚀 启动选项:
echo   1) 完整启动（Web服务 + 桌面客户端）
echo   2) 仅启动 Web 服务
echo   3) 仅启动桌面客户端
echo   4) 完整启动（全部功能）
echo.

set /p choice="请选择 [1-4]: "

if "%choice%"=="1" goto full
if "%choice%"=="2" goto web
if "%choice%"=="3" goto desktop
if "%choice%"=="4" goto all
echo ❌ 无效选择
pause
exit /b 1

:web
call :start_web
goto end

:desktop
call :start_desktop
goto end

:full
call :start_web
call :start_desktop
goto end

:all
call :start_web
call :start_desktop
REM Windows 不支持 iMessage，跳过
goto end

REM ==================== 启动函数 ====================

:start_web
echo.
echo 🌐 启动 Web 服务...

REM 检查端口
netstat -ano | findstr ":8001.*LISTENING" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ⚠️  端口 8001 已被占用
    set /p kill_process="是否终止现有进程？[y/N]: "
    if /i "%kill_process%"=="y" (
        for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8001.*LISTENING"') do (
            taskkill /PID %%a /F >nul 2>&1
        )
        echo 已终止现有进程
    ) else (
        echo 使用备用端口 5001
        set PORT=5001
    )
)

REM 启动服务
start "OpenDragon Web" cmd /c "pnpm dev"
echo Web 服务已启动
echo 访问地址: http://localhost:%PORT%

REM 等待服务启动
timeout /t 5 /nobreak >nul

curl -s http://localhost:%PORT% >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Web 服务启动成功
) else (
    echo ⚠️  Web 服务启动中...
)

exit /b 0

:start_desktop
echo.
echo 🖥️  启动桌面客户端...

REM 检查桌面客户端
if not exist "desktop-client\node_modules" (
    echo 安装桌面客户端依赖...
    cd desktop-client
    call npm install
    cd ..
)

REM 启动桌面客户端
start "OpenDragon Desktop" cmd /c "cd desktop-client && node index.js --server ws://localhost:%PORT%"
echo 桌面客户端已启动
echo ✅ 桌面控制已启用
exit /b 0

:end
echo.
echo ==================================
echo 🐉 OpenDragon 已启动
echo ==================================
echo.
echo 访问地址:
echo   🌐 Web Dashboard: http://localhost:%PORT%
echo   📊 API 文档: http://localhost:%PORT%/api
echo.
echo 功能状态:
echo   ✅ AI 对话
if "%choice%"=="1" (
    echo   ✅ 桌面控制
)
if "%choice%"=="4" (
    echo   ✅ 桌面控制
    echo   ⚠️  iMessage 仅支持 macOS
)
echo.
echo 按任意键停止所有服务...
pause >nul

REM 停止服务
taskkill /FI "WINDOWTITLE eq OpenDragon*" /F >nul 2>&1
echo 服务已停止
