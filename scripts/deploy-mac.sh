#!/bin/bash
# OpenDragon Mac 一键部署脚本
# 使用方法: curl -fsSL https://raw.githubusercontent.com/opendragon/opendragon/main/scripts/deploy-mac.sh | bash

set -e

echo ""
echo "🐉 OpenDragon Mac 一键部署"
echo "============================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# 安装目录
INSTALL_DIR="${HOME}/opendragon"
VERSION="1.0.0"
DOWNLOAD_URL="https://github.com/opendragon/opendragon/releases/download/v${VERSION}/opendragon-mac-${VERSION}.zip"

# ==================== 检查环境 ====================

echo -e "${BLUE}📋 检查系统环境...${NC}"
echo ""

# 检查 macOS
if [[ "$(uname)" != "Darwin" ]]; then
    echo -e "${RED}❌ 此脚本仅支持 macOS${NC}"
    exit 1
fi

echo -e "${GREEN}✅ macOS $(sw_vers -productVersion)${NC}"

# 检查 Homebrew
if ! command -v brew &> /dev/null; then
    echo -e "${YELLOW}⚠️  未安装 Homebrew${NC}"
    echo "正在安装 Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    echo -e "${GREEN}✅ Homebrew 已安装${NC}"
else
    echo -e "${GREEN}✅ Homebrew: $(brew --version | head -1)${NC}"
fi

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  未安装 Node.js${NC}"
    echo "正在安装 Node.js..."
    brew install node
    echo -e "${GREEN}✅ Node.js 已安装${NC}"
else
    echo -e "${GREEN}✅ Node.js: $(node -v)${NC}"
fi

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

# ==================== 下载部署包 ====================

echo -e "${BLUE}📦 下载部署包...${NC}"
echo ""

# 创建安装目录
mkdir -p ${INSTALL_DIR}
cd ${INSTALL_DIR}

# 下载
if [ -f "opendragon-mac-${VERSION}.zip" ]; then
    echo -e "${GREEN}✅ 部署包已存在，跳过下载${NC}"
else
    echo "下载地址: ${DOWNLOAD_URL}"
    
    # 尝试从 GitHub 下载
    if curl -fsSL ${DOWNLOAD_URL} -o opendragon-mac-${VERSION}.zip; then
        echo -e "${GREEN}✅ 下载完成${NC}"
    else
        echo -e "${YELLOW}⚠️  GitHub 下载失败，尝试备用方式...${NC}"
        
        # 备用：从源码构建
        echo "正在克隆源码..."
        git clone https://github.com/opendragon/opendragon.git temp-repo
        
        echo "正在构建部署包..."
        cd temp-repo
        ./scripts/package-mac.sh
        cp dist/opendragon-mac-${VERSION}.zip ../
        cd ..
        rm -rf temp-repo
        
        echo -e "${GREEN}✅ 构建完成${NC}"
    fi
fi

# 解压
echo ""
echo -e "${BLUE}📂 解压部署包...${NC}"
unzip -o opendragon-mac-${VERSION}.zip > /dev/null 2>&1

# 移动文件
if [ -d "opendragon-mac-${VERSION}" ]; then
    mv opendragon-mac-${VERSION}/* . 2>/dev/null || true
    rm -rf opendragon-mac-${VERSION}
fi

echo -e "${GREEN}✅ 解压完成${NC}"
echo ""

# ==================== 配置 ====================

echo -e "${BLUE}⚙️  配置环境...${NC}"
echo ""

# 创建 .env 文件
if [ ! -f ".env" ]; then
    cp .env.example .env
    
    # 提示输入 API Key
    echo -e "${YELLOW}请配置 Coze API Key${NC}"
    echo "获取地址: https://www.coze.cn/ → 个人设置 → API 密钥"
    echo ""
    read -p "输入 API Key（可跳过）: " api_key
    
    if [ ! -z "$api_key" ]; then
        # macOS sed 语法
        sed -i '' "s/your_coze_api_key_here/$api_key/" .env
        echo -e "${GREEN}✅ API Key 已配置${NC}"
    else
        echo -e "${YELLOW}⚠️  请稍后编辑 ${INSTALL_DIR}/.env 配置 API Key${NC}"
    fi
fi

echo ""

# ==================== 安装依赖 ====================

echo -e "${BLUE}📦 安装依赖...${NC}"
echo ""

pnpm install

echo ""
echo -e "${GREEN}✅ 依赖安装完成${NC}"
echo ""

# ==================== 授权 ====================

echo -e "${BLUE}🔐 配置权限...${NC}"
echo ""

chmod +x *.sh 2>/dev/null || true
chmod +x scripts/*.sh 2>/dev/null || true
chmod +x desktop-client/*.sh 2>/dev/null || true

# macOS 辅助功能权限提示
echo -e "${YELLOW}⚠️  重要提示${NC}"
echo "如需使用桌面控制功能，请授权辅助功能："
echo ""
echo "  系统偏好设置 → 安全性与隐私 → 隐私 → 辅助功能"
echo "  勾选「终端」或你使用的终端应用"
echo ""

# ==================== 完成 ====================

echo ""
echo -e "${GREEN}🎉 部署完成！${NC}"
echo ""
echo "==================================="
echo -e "${GREEN}🐉 OpenDragon 已准备就绪${NC}"
echo "==================================="
echo ""
echo "安装目录: ${INSTALL_DIR}"
echo ""
echo "启动方式:"
echo -e "  ${GREEN}./start.sh${NC}           # 快速启动（推荐）"
echo -e "  ${GREEN}./scripts/start-local.sh${NC}  # 完整启动（可选组件）"
echo ""
echo "访问地址:"
echo "  🌐 Dashboard: http://localhost:8001"
echo "  📊 API: http://localhost:8001/api"
echo ""
echo "文档:"
echo "  📖 使用指南: cat HOW_TO_USE.md"
echo "  📖 完整文档: cat COMPLETE_LOCAL_DEPLOYMENT_GUIDE.md"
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
    ./start.sh
fi
