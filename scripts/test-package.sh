#!/bin/bash
# OpenDragon 本地快速部署脚本（直接从当前目录安装）
# 适用于已经下载了项目源码的用户

cd "$(dirname "$0")/.."

echo ""
echo "🐉 OpenDragon 本地快速部署"
echo "============================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# ==================== 检查环境 ====================

echo -e "${BLUE}📋 检查系统环境...${NC}"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ 未安装 Node.js${NC}"
    echo ""
    
    if [[ "$(uname)" == "Darwin" ]]; then
        echo "安装方法："
        echo "  brew install node"
        echo ""
        echo "或访问: https://nodejs.org/"
    elif [[ "$(uname)" == "Linux" ]]; then
        echo "安装方法："
        echo "  Ubuntu/Debian: curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs"
        echo "  Fedora: sudo dnf install nodejs"
    else
        echo "请访问: https://nodejs.org/"
    fi
    
    exit 1
fi

echo -e "${GREEN}✅ Node.js: $(node -v)${NC}"

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}⚠️  未安装 pnpm${NC}"
    echo "正在安装 pnpm..."
    npm install -g pnpm
    echo -e "${GREEN}✅ pnpm 已安装${NC}"
else
    echo -e "${GREEN}✅ pnpm: $(pnpm -v)${NC}"
fi

echo ""

# ==================== 配置环境变量 ====================

echo -e "${BLUE}⚙️  配置环境变量...${NC}"
echo ""

if [ ! -f ".env" ]; then
    # 检查 .env.example 是否存在
    if [ -f ".env.example" ]; then
        cp .env.example .env
    else
        # 创建基本的 .env 文件
        cat > .env << 'EOF'
# OpenDragon 环境配置

# AI 配置（必需）
COZE_API_KEY=your_coze_api_key_here
DEFAULT_MODEL=doubao-seed-1-8-251228
DEFAULT_TEMPERATURE=0.7

# iMessage 配置（可选）
# BLUEBUBBLES_URL=http://localhost:1234
# BLUEBUBBLES_PASSWORD=your_password

# 服务配置
PORT=8001
LOG_LEVEL=info
EOF
    fi
    
    echo -e "${YELLOW}请配置 Coze API Key${NC}"
    echo "获取地址: https://www.coze.cn/ → 个人设置 → API 密钥"
    echo ""
    read -p "输入 API Key（可跳过，稍后配置）: " api_key
    
    if [ ! -z "$api_key" ]; then
        if [[ "$(uname)" == "Darwin" ]]; then
            sed -i '' "s/your_coze_api_key_here/$api_key/" .env
        else
            sed -i "s/your_coze_api_key_here/$api_key/" .env
        fi
        echo -e "${GREEN}✅ API Key 已配置${NC}"
    else
        echo -e "${YELLOW}⚠️  请稍后编辑 .env 文件配置 API Key${NC}"
    fi
else
    echo -e "${GREEN}✅ .env 文件已存在${NC}"
fi

echo ""

# ==================== 安装依赖 ====================

echo -e "${BLUE}📦 安装依赖...${NC}"
echo ""

pnpm install

echo ""
echo -e "${GREEN}✅ 依赖安装完成${NC}"
echo ""

# ==================== 权限设置 ====================

echo -e "${BLUE}🔐 设置权限...${NC}"
echo ""

chmod +x scripts/*.sh 2>/dev/null || true
chmod +x desktop-client/*.sh 2>/dev/null || true

# ==================== macOS 特定提示 ====================

if [[ "$(uname)" == "Darwin" ]]; then
    echo -e "${YELLOW}⚠️  macOS 提示${NC}"
    echo ""
    echo "如需使用桌面控制功能，请授权辅助功能："
    echo ""
    echo "  系统偏好设置 → 安全性与隐私 → 隐私 → 辅助功能"
    echo "  勾选「终端」或你使用的终端应用"
    echo ""
fi

# ==================== 完成 ====================

echo ""
echo -e "${GREEN}🎉 部署完成！${NC}"
echo ""
echo "==================================="
echo -e "${GREEN}🐉 OpenDragon 已准备就绪${NC}"
echo "==================================="
echo ""
echo "启动方式:"
echo -e "  ${GREEN}pnpm dev${NC}              # 启动 Web 服务"
echo -e "  ${GREEN}./scripts/start-local.sh${NC}  # 完整启动（可选组件）"
echo ""
echo "访问地址:"
echo "  🌐 Dashboard: http://localhost:8001"
echo "  📊 API: http://localhost:8001/api"
echo ""
echo "iMessage 通讯（可选）:"
echo "  1. 安装 BlueBubbles: https://bluebubbles.app/"
echo "  2. 配置 .env 中的 BLUEBUBBLES_URL 和 BLUEBUBBLES_PASSWORD"
echo "  3. 重启服务"
echo ""
echo "现在启动？ [y/N]"
read -p "> " start_now

if [ "$start_now" = "y" ] || [ "$start_now" = "Y" ]; then
    echo ""
    pnpm dev
fi
