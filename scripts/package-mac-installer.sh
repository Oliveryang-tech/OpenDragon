#!/bin/bash

#################################################################################
# OpenDragon Mac 安装包打包脚本
# 将项目打包成可下载的 tar.gz 文件
#################################################################################

set -e

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# 获取项目根目录
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$PROJECT_ROOT/public"
PACKAGE_NAME="opendragon-mac"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo -e "${GREEN}🐉 OpenDragon Mac 安装包打包工具${NC}"
echo ""

# 创建 dist 目录
mkdir -p "$DIST_DIR"

# 清理旧文件
echo -e "${YELLOW}清理旧文件...${NC}"
rm -f "$DIST_DIR/$PACKAGE_NAME"*.tar.gz

# 打包
echo -e "${YELLOW}打包项目中...${NC}"

tar -czf "$DIST_DIR/${PACKAGE_NAME}-${TIMESTAMP}.tar.gz" \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='*.tar.gz' \
    --exclude='*.log' \
    --exclude='.git' \
    --exclude='dist' \
    --exclude='setup.json' \
    --exclude='.env' \
    --transform "s,^\.,opendragon," \
    -C "$PROJECT_ROOT" .

# 创建最新版本的软链接
ln -sf "${PACKAGE_NAME}-${TIMESTAMP}.tar.gz" "$DIST_DIR/${PACKAGE_NAME}-latest.tar.gz"

# 显示结果
echo ""
echo -e "${GREEN}✅ 打包完成！${NC}"
echo ""
echo -e "文件位置:"
echo -e "  ${CYAN}$DIST_DIR/${PACKAGE_NAME}-${TIMESTAMP}.tar.gz${NC}"
echo ""
echo -e "最新版本:"
echo -e "  ${CYAN}$DIST_DIR/${PACKAGE_NAME}-latest.tar.gz${NC}"
echo ""

# 显示文件大小
SIZE=$(ls -lh "$DIST_DIR/${PACKAGE_NAME}-${TIMESTAMP}.tar.gz" | awk '{print $5}')
echo -e "文件大小: ${YELLOW}$SIZE${NC}"
echo ""

# 显示使用说明
echo -e "${WHITE}使用说明:${NC}"
echo ""
echo -e "  1. 下载安装包后解压:"
echo -e "     ${CYAN}tar -xzf opendragon-mac-latest.tar.gz${NC}"
echo ""
echo -e "  2. 进入目录:"
echo -e "     ${CYAN}cd opendragon${NC}"
echo ""
echo -e "  3. 运行安装向导:"
echo -e "     ${CYAN}chmod +x packages/mac/install.sh${NC}"
echo -e "     ${CYAN}./packages/mac/install.sh${NC}"
echo ""
