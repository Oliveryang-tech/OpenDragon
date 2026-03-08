#!/bin/bash
# OpenDragon 本地打包脚本 - 创建可下载的部署包

cd "$(dirname "$0")/.."

VERSION="1.0.0"
PACKAGE_NAME="opendragon-${VERSION}"

echo "🐉 创建 OpenDragon 部署包..."
echo ""

# 创建临时目录
TEMP_DIR=$(mktemp -d)
PACKAGE_DIR="${TEMP_DIR}/${PACKAGE_NAME}"

echo "📦 复制文件..."

# 创建目录结构
mkdir -p ${PACKAGE_DIR}/scripts
mkdir -p ${PACKAGE_DIR}/desktop-client
mkdir -p ${PACKAGE_DIR}/src
mkdir -p ${PACKAGE_DIR}/public

# 复制核心文件
cp -r src/* ${PACKAGE_DIR}/src/
cp -r public/* ${PACKAGE_DIR}/public/ 2>/dev/null || mkdir -p ${PACKAGE_DIR}/public

# 复制配置文件
for file in package.json pnpm-lock.yaml tsconfig.json postcss.config.mjs components.json next.config.ts .coze .npmrc .babelrc .gitignore; do
    if [ -f "$file" ]; then
        cp "$file" ${PACKAGE_DIR}/
    fi
done

# tailwind 配置
if [ -f "tailwind.config.ts" ]; then
    cp tailwind.config.ts ${PACKAGE_DIR}/
elif [ -f "tailwind.config.js" ]; then
    cp tailwind.config.js ${PACKAGE_DIR}/
fi

# 复制环境变量模板
if [ -f ".env.example" ]; then
    cp .env.example ${PACKAGE_DIR}/
else
    cat > ${PACKAGE_DIR}/.env.example << 'EOF'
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

# 复制桌面客户端
cp -r desktop-client/* ${PACKAGE_DIR}/desktop-client/

# 复制文档
for doc in README.md QUICK_START.md HOW_TO_USE.md COMPLETE_LOCAL_DEPLOYMENT_GUIDE.md COMPUTER_CONTROL_GUIDE.md DESKTOP_CLIENT_GUIDE.md DOWNLOAD.md; do
    if [ -f "$doc" ]; then
        cp "$doc" ${PACKAGE_DIR}/
    fi
done

# 复制脚本
cp scripts/*.sh ${PACKAGE_DIR}/scripts/ 2>/dev/null || true

echo "📝 创建启动脚本..."

# 创建安装脚本
cat > ${PACKAGE_DIR}/install.sh << 'INSTALL_EOF'
#!/bin/bash
cd "$(dirname "$0")"

echo "🐉 OpenDragon 安装向导"
echo "========================"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未安装 Node.js"
    echo ""
    echo "请先安装 Node.js:"
    echo "  macOS: brew install node"
    echo "  Ubuntu: curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs"
    echo "  或访问: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js: $(node -v)"

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 安装 pnpm..."
    npm install -g pnpm
fi

echo "✅ pnpm: $(pnpm -v)"
echo ""

# 配置环境变量
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "⚙️  已创建 .env 文件"
    echo ""
    echo "请编辑 .env 文件配置你的 API Key："
    echo "  COZE_API_KEY=your_api_key_here"
    echo ""
    echo "获取 API Key: https://www.coze.cn/ → 个人设置 → API 密钥"
fi

echo ""
echo "📦 安装依赖..."
pnpm install

echo ""
echo "🎉 安装完成！"
echo ""
echo "启动方式:"
echo "  ./start.sh  # 快速启动"
INSTALL_EOF

chmod +x ${PACKAGE_DIR}/install.sh

# 创建启动脚本
cat > ${PACKAGE_DIR}/start.sh << 'START_EOF'
#!/bin/bash
cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
    echo "运行安装..."
    ./install.sh
fi

echo "🐉 启动 OpenDragon..."

# 启动服务
pnpm dev &

sleep 3

# 打开浏览器
if command -v open &> /dev/null; then
    open http://localhost:8001
elif command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:8001
fi

echo ""
echo "✅ OpenDragon 已启动"
echo "访问: http://localhost:8001"
echo "按 Ctrl+C 停止"

wait
START_EOF

chmod +x ${PACKAGE_DIR}/start.sh

# 设置权限
chmod +x ${PACKAGE_DIR}/scripts/*.sh 2>/dev/null || true
chmod +x ${PACKAGE_DIR}/desktop-client/*.sh 2>/dev/null || true

# 创建使用说明
cat > ${PACKAGE_DIR}/开始使用.txt << 'EOF'
🐉 OpenDragon 部署包
====================

快速开始：
1. 运行 ./install.sh 安装
2. 编辑 .env 文件配置 API Key
3. 运行 ./start.sh 启动
4. 访问 http://localhost:8001

配置 AI：
1. 访问 https://www.coze.cn/
2. 注册/登录
3. 进入「个人设置」→「API 密钥」
4. 创建并复制 API Key
5. 编辑 .env 文件，粘贴到 COZE_API_KEY

iMessage 通讯（可选）：
1. 安装 BlueBubbles: https://bluebubbles.app/
2. 配置 .env 中的 BLUEBUBBLES_URL 和 BLUEBUBBLES_PASSWORD

文档：
- README.md - 项目说明
- HOW_TO_USE.md - 使用指南
- COMPLETE_LOCAL_DEPLOYMENT_GUIDE.md - 完整部署指南
EOF

echo "📦 打包中..."

# 打包 - 使用 tar.gz 格式
cd ${TEMP_DIR}
tar -czf ${PACKAGE_NAME}.tar.gz ${PACKAGE_NAME}

# 复制到输出目录
mkdir -p ${OLDPWD}/dist
mkdir -p ${OLDPWD}/public
cp ${PACKAGE_NAME}.tar.gz ${OLDPWD}/dist/
cp ${PACKAGE_NAME}.tar.gz ${OLDPWD}/public/opendragon.tar.gz

# 清理
rm -rf ${TEMP_DIR}

# 显示结果
cd ${OLDPWD}

echo ""
echo "✅ 打包完成！"
echo ""

# 显示文件大小
SIZE=$(du -sh dist/${PACKAGE_NAME}.tar.gz | cut -f1)
echo "文件大小: ${SIZE}"
echo ""
echo "文件位置: dist/${PACKAGE_NAME}.tar.gz"
echo ""
echo "下载链接:"
echo "  本地下载: http://localhost:8001/opendragon.tar.gz"
echo ""
echo "解压命令:"
echo "  tar -xzf opendragon.tar.gz"
echo "  cd opendragon-1.0.0"
echo ""
