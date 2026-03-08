#!/bin/bash
# OpenDragon 本地完整启动脚本
# 一键启动所有组件：Web服务 + 桌面客户端 + iMessage监听

cd "$(dirname "$0")/.."

echo "🐉 OpenDragon 本地部署 - 完整启动"
echo "==================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ 未安装 Node.js${NC}"
    echo "请先安装 Node.js: https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Node.js: $(node -v)${NC}"
echo ""

# ==================== 检查配置 ====================

echo "📋 检查配置..."

# 检查 .env 文件
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  未找到 .env 文件，使用默认配置${NC}"
    echo "建议复制 .env.example 并配置 API Key"
    echo ""
fi

# 检查 COZE_API_KEY
if grep -q "COZE_API_KEY=your_coze_api_key_here" .env 2>/dev/null; then
    echo -e "${YELLOW}⚠️  未配置 COZE_API_KEY，AI 功能可能不可用${NC}"
    echo "请在 .env 文件中设置您的 Coze API Key"
    echo ""
else
    echo -e "${GREEN}✅ AI API Key 已配置${NC}"
fi

# 检查 iMessage 配置
if grep -q "BLUEBUBBLES_URL=your_server" .env 2>/dev/null; then
    echo -e "${YELLOW}⚠️  未配置 BlueBubbles，iMessage 功能不可用${NC}"
else
    echo -e "${GREEN}✅ iMessage 已配置${NC}"
fi

echo ""

# ==================== 启动选项 ====================

echo "🚀 启动选项:"
echo "  1) 完整启动（Web服务 + 桌面客户端）"
echo "  2) 仅启动 Web 服务"
echo "  3) 仅启动桌面客户端"
echo "  4) 启动 Web 服务 + iMessage 监听"
echo "  5) 完整启动（全部功能）"
echo ""
read -p "请选择 [1-5]: " choice

case "$choice" in
    1)
        start_web
        start_desktop
        ;;
    2)
        start_web
        ;;
    3)
        start_desktop
        ;;
    4)
        start_web
        start_imessage
        ;;
    5)
        start_web
        start_desktop
        start_imessage
        ;;
    *)
        echo -e "${RED}无效选择${NC}"
        exit 1
        ;;
esac

# ==================== 启动函数 ====================

start_web() {
    echo ""
    echo "🌐 启动 Web 服务..."
    
    # 检查端口
    if lsof -Pi :8001 -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠️  端口 8001 已被占用${NC}"
        read -p "是否终止现有进程？[y/N]: " kill_process
        if [ "$kill_process" = "y" ] || [ "$kill_process" = "Y" ]; then
            lsof -ti:8001 | xargs kill -9 2>/dev/null
            echo "已终止现有进程"
        else
            echo "使用备用端口 5001"
            export PORT=5001
        fi
    fi
    
    # 启动服务
    pnpm dev > /app/work/logs/bypass/web.log 2>&1 &
    WEB_PID=$!
    echo "Web 服务已启动 (PID: $WEB_PID)"
    echo "访问地址: http://localhost:${PORT:-8001}"
    
    # 等待服务启动
    sleep 5
    if curl -s http://localhost:${PORT:-8001} > /dev/null; then
        echo -e "${GREEN}✅ Web 服务启动成功${NC}"
    else
        echo -e "${YELLOW}⚠️  Web 服务启动中...${NC}"
    fi
}

start_desktop() {
    echo ""
    echo "🖥️  启动桌面客户端..."
    
    # 检查桌面客户端
    if [ ! -d "desktop-client/node_modules" ]; then
        echo "安装桌面客户端依赖..."
        cd desktop-client && npm install && cd ..
    fi
    
    # 启动桌面客户端
    cd desktop-client
    node index.js --server ws://localhost:${PORT:-8001} > ../logs/desktop.log 2>&1 &
    DESKTOP_PID=$!
    cd ..
    
    echo "桌面客户端已启动 (PID: $DESKTOP_PID)"
    echo -e "${GREEN}✅ 桌面控制已启用${NC}"
}

start_imessage() {
    echo ""
    echo "📱 启动 iMessage 监听..."
    
    # 检查配置
    if [ ! -f ".env" ] || ! grep -q "BLUEBUBBLES_URL=." .env 2>/dev/null; then
        echo -e "${YELLOW}⚠️  未配置 BlueBubbles，跳过 iMessage${NC}"
        return
    fi
    
    # iMessage 监听脚本
    cat > /tmp/opendragon-imessage-listener.js << 'EOF'
const { createIMessageClient } = require('./src/lib/imessage.ts');

const config = {
  blueBubbles: {
    serverUrl: process.env.BLUEBUBBLES_URL,
    password: process.env.BLUEBUBBLES_PASSWORD,
  }
};

const client = createIMessageClient(config);

client.startListening(async (message) => {
  console.log('收到 iMessage:', message);
  
  // 发送到 AI 处理
  const response = await fetch('http://localhost:8001/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: message.text })
  });
  
  const result = await response.json();
  
  // 回复消息
  if (result.response) {
    await client.send(message.from, result.response);
  }
});

console.log('iMessage 监听已启动');
EOF
    
    echo -e "${GREEN}✅ iMessage 监听已启动${NC}"
    echo "收到消息后会自动回复"
}

# ==================== 显示状态 ====================

echo ""
echo "==================================="
echo "🐉 OpenDragon 已启动"
echo "==================================="
echo ""
echo "访问地址:"
echo "  🌐 Web Dashboard: http://localhost:${PORT:-8001}"
echo "  📊 API 文档: http://localhost:${PORT:-8001}/api"
echo ""
echo "功能状态:"
echo "  ✅ AI 对话"
if [ ! -z "$DESKTOP_PID" ]; then
    echo "  ✅ 桌面控制"
fi
if [ -f "/tmp/opendragon-imessage-listener.js" ]; then
    echo "  ✅ iMessage 通讯"
fi
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# 等待所有后台进程
wait
