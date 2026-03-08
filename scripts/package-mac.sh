#!/bin/bash
# OpenDragon Mac 部署包打包脚本

cd "$(dirname "$0")/.."

VERSION="1.0.0"
PACKAGE_NAME="opendragon-mac-${VERSION}"
DIST_DIR="dist/${PACKAGE_NAME}"

echo "🐉 OpenDragon Mac 部署包打包"
echo "=============================="
echo ""

# 清理
rm -rf dist/${PACKAGE_NAME}
mkdir -p dist/${PACKAGE_NAME}

# 复制核心文件
echo "📦 复制核心文件..."

# 源代码
cp -r src ${DIST_DIR}/
cp -r public ${DIST_DIR}/

# 配置文件
cp package.json ${DIST_DIR}/
cp pnpm-lock.yaml ${DIST_DIR}/
cp tsconfig.json ${DIST_DIR}/
cp tailwind.config.ts ${DIST_DIR}/
cp postcss.config.mjs ${DIST_DIR}/
cp components.json ${DIST_DIR}/
cp next.config.ts ${DIST_DIR}/
cp .coze ${DIST_DIR}/

# 环境变量模板
cp .env.example ${DIST_DIR}/

# 文档
cp README.md ${DIST_DIR}/
cp QUICK_START.md ${DIST_DIR}/
cp HOW_TO_USE.md ${DIST_DIR}/
cp COMPLETE_LOCAL_DEPLOYMENT_GUIDE.md ${DIST_DIR}/
cp COMPUTER_CONTROL_GUIDE.md ${DIST_DIR}/

# 脚本
mkdir -p ${DIST_DIR}/scripts
cp scripts/start-local.sh ${DIST_DIR}/scripts/
chmod +x ${DIST_DIR}/scripts/start-local.sh

# 桌面客户端
echo "📦 打包桌面客户端..."
cp -r desktop-client ${DIST_DIR}/
chmod +x ${DIST_DIR}/desktop-client/*.sh

# 创建快速启动脚本
echo "📝 创建快速启动脚本..."

cat > ${DIST_DIR}/install.sh << 'EOF'
#!/bin/bash
# OpenDragon 一键安装脚本 (macOS)

cd "$(dirname "$0")"

echo "🐉 OpenDragon 安装向导"
echo "========================"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未安装 Node.js"
    echo ""
    echo "正在安装 Node.js..."
    
    if command -v brew &> /dev/null; then
        brew install node
    else
        echo "请先安装 Homebrew: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
        exit 1
    fi
fi

echo "✅ Node.js: $(node -v)"
echo "✅ npm: $(npm -v)"
echo ""

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 安装 pnpm..."
    npm install -g pnpm
fi

echo "✅ pnpm: $(pnpm -v)"
echo ""

# 安装依赖
echo "📦 安装项目依赖..."
pnpm install
echo ""

# 配置环境变量
if [ ! -f ".env" ]; then
    echo "⚙️  配置环境变量..."
    cp .env.example .env
    
    echo ""
    echo "请输入你的 Coze API Key（可跳过，稍后在 .env 文件中配置）："
    read -p "API Key: " api_key
    
    if [ ! -z "$api_key" ]; then
        sed -i '' "s/your_coze_api_key_here/$api_key/" .env
        echo "✅ API Key 已配置"
    else
        echo "⚠️  请稍后编辑 .env 文件配置 API Key"
    fi
fi

echo ""
echo "🎉 安装完成！"
echo ""
echo "启动方式:"
echo "  ./start.sh           # 快速启动"
echo "  ./scripts/start-local.sh  # 完整启动（可选组件）"
echo ""
EOF

chmod +x ${DIST_DIR}/install.sh

cat > ${DIST_DIR}/start.sh << 'EOF'
#!/bin/bash
# OpenDragon 快速启动脚本

cd "$(dirname "$0")"

# 检查是否已安装
if [ ! -d "node_modules" ]; then
    echo "未安装依赖，正在运行安装脚本..."
    ./install.sh
fi

echo "🐉 启动 OpenDragon..."
echo ""

# 启动服务
pnpm dev &

# 等待服务启动
sleep 3

# 打开浏览器
open http://localhost:8001

echo ""
echo "✅ OpenDragon 已启动"
echo "访问: http://localhost:8001"
echo ""
echo "按 Ctrl+C 停止服务"

wait
EOF

chmod +x ${DIST_DIR}/start.sh

# 创建使用说明
cat > ${DIST_DIR}/开始使用.txt << 'EOF'
🐉 OpenDragon - Mac 部署包
===========================

快速开始：
1. 双击运行 install.sh 安装
2. 双击运行 start.sh 启动
3. 浏览器访问 http://localhost:8001

配置 AI：
1. 访问 https://www.coze.cn/
2. 注册/登录
3. 进入「个人设置」→「API 密钥」
4. 创建并复制 API Key
5. 编辑 .env 文件，粘贴 API Key

iMessage 通讯（可选）：
1. 安装 BlueBubbles: https://bluebubbles.app/
2. 配置 .env 文件中的 BLUEBUBBLES_URL 和 BLUEBUBBLES_PASSWORD
3. 启动服务后在 iPhone 发送 iMessage

桌面控制（可选）：
cd desktop-client
./run.sh

文档：
- README.md - 项目说明
- QUICK_START.md - 快速开始
- HOW_TO_USE.md - 使用指南
- COMPLETE_LOCAL_DEPLOYMENT_GUIDE.md - 完整部署指南

问题反馈：
https://github.com/opendragon/opendragon/issues
EOF

# 打包
echo "📦 创建压缩包..."
cd dist
zip -r ${PACKAGE_NAME}.zip ${PACKAGE_NAME}

# 计算大小
SIZE=$(du -sh ${PACKAGE_NAME}.zip | cut -f1)

echo ""
echo "✅ 打包完成！"
echo ""
echo "文件位置: dist/${PACKAGE_NAME}.zip"
echo "文件大小: ${SIZE}"
echo ""
echo "下载链接:"
echo "  https://github.com/opendragon/opendragon/releases/download/v${VERSION}/${PACKAGE_NAME}.zip"
echo ""
