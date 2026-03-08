#!/bin/bash
# OpenDragon 桌面客户端启动脚本

echo "🐉 OpenDragon 桌面客户端启动器"
echo "================================"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未安装 Node.js"
    echo "请先安装 Node.js: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo ""

# 检查依赖
if [ ! -d "node_modules/ws" ]; then
    echo "📦 安装 WebSocket 依赖..."
    pnpm add ws
    echo ""
fi

# 检测操作系统
OS="$(uname -s)"
case "$OS" in
    Linux*)
        echo "🐧 检测到 Linux 系统"
        
        # 检查 xdotool
        if ! command -v xdotool &> /dev/null; then
            echo "⚠️  警告: 未安装 xdotool，高级鼠标键盘控制将不可用"
            echo "安装命令: sudo apt-get install xdotool xclip xsel"
            echo ""
        else
            echo "✅ xdotool 已安装"
        fi
        ;;
    Darwin*)
        echo "🍎 检测到 macOS 系统"
        echo "⚠️  提示: 首次运行可能需要在「系统偏好设置」→「安全性与隐私」→「隐私」→「辅助功能」中授权终端"
        echo ""
        ;;
    CYGWIN*|MINGW*|MSYS*)
        echo "🪟 检测到 Windows 系统"
        echo "✅ PowerShell 已内置，可直接使用"
        echo ""
        ;;
    *)
        echo "⚠️  未知系统: $OS"
        echo ""
        ;;
esac

# 设置服务器 URL
SERVER_URL="${OPENDRAGON_URL:-ws://localhost:8001}"
echo "🌐 服务器地址: $SERVER_URL"
echo ""

# 启动客户端
echo "🚀 启动桌面客户端..."
echo "================================"
echo ""

node scripts/desktop-client.js
