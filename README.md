# 🐉 OpenDragon

**AI 自主进化框架** - 基于 OpenClaw 设计哲学

> 最小化框架 + AI 自主进化，通过 Skill 系统实现无限可能

## 📦 Mac 部署包下载

### 立即下载

**下载链接：** [http://localhost:8001/opendragon.tar.gz](http://localhost:8001/opendragon.tar.gz)

**下载页面：** [http://localhost:8001/download.html](http://localhost:8001/download.html)

### 命令行下载

```bash
# 下载部署包
curl -O http://localhost:8001/opendragon.tar.gz

# 解压
tar -xzf opendragon.tar.gz
cd opendragon-1.0.0

# 安装
./install.sh

# 配置 API Key（编辑 .env 文件）
# 启动
./start.sh
```

## ✨ 特性

- 🤖 **智能 Agent 引擎** - AI 自主决策，选择最优方案
- 🖥️ **桌面自动化控制** - 浏览器、文档、系统操作，像人一样控制电脑
- 🛠️ **强大 Skill 系统** - 21 个技能，覆盖电脑控制各个方面
- 💬 **流式对话** - SSE 实时流式输出，打字机效果
- 🎨 **精美界面** - 现代化 Dashboard，响应式设计
- 🔌 **多模型支持** - 豆包、DeepSeek、Kimi 等

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/opendragon/opendragon.git
cd opendragon
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置 AI

创建 `.env` 文件：

```env
COZE_API_KEY=your_coze_api_key_here
```

获取 API Key: https://www.coze.cn/ → 个人设置 → API 密钥

### 4. 一键启动（完整功能）

**Windows:**
```cmd
scripts\start-local.bat
```

**macOS/Linux:**
```bash
chmod +x scripts/start-local.sh
./scripts/start-local.sh
```

### 5. 访问 Dashboard

打开浏览器访问：**http://localhost:8001**

### 📱 iMessage 通讯（可选）

像 OpenClaw 一样通过 iMessage 远程控制：

```env
# .env 中添加
BLUEBUBBLES_URL=http://localhost:1234
BLUEBUBBLES_PASSWORD=your_password
```

然后在 iPhone 上发 iMessage 给 Mac，AI 会自动处理并回复！

详细配置：[完整本地部署指南](./COMPLETE_LOCAL_DEPLOYMENT_GUIDE.md#imessage-通讯)

## 🎯 使用示例

### 🌐 浏览器控制

```
用户：打开百度
OpenDragon：[使用 browser_open skill 打开浏览器访问百度]

用户：搜索今天天气
OpenDragon：[使用 web_search skill 在浏览器中搜索]

用户：用 Chrome 打开 GitHub
OpenDragon：[使用 browser_open skill，指定 Chrome 浏览器]
```

### 📁 文件和文档

```
用户：打开我的文档
OpenDragon：[使用 open_folder skill 打开 Documents 目录]

用户：打开桌面上的报告.docx
OpenDragon：[使用 open_document skill 打开 Word 文档]

用户：用 VS Code 打开项目
OpenDragon：[使用 edit_text_file skill 启动编辑器]
```

### 🖥️ 系统监控

```
用户：查看系统信息
OpenDragon：[使用 system_info skill 获取 CPU、内存、磁盘信息]

用户：CPU 使用率是多少？
OpenDragon：[使用 system_info skill，type="cpu"]
```

### ⚙️ 进程管理

```
用户：列出所有 node 进程
OpenDragon：[使用 process_list skill 查找进程]

用户：终止进程 ID 12345
OpenDragon：[使用 process_kill skill 终止进程]

用户：打开 Chrome 浏览器
OpenDragon：[使用 app_launch skill 启动应用]
```

### 📁 文件管理

```
用户：列出当前目录的文件
OpenDragon：[使用 directory_list skill 查看文件列表]

用户：复制 package.json 到 backup 文件夹
OpenDragon：[使用 file_copy skill 复制文件]

用户：删除 temp 目录
OpenDragon：[使用 file_delete skill 删除目录]
```

### 🎨 屏幕和多媒体

```
用户：截屏
OpenDragon：[使用 screenshot skill 截取屏幕]

用户：读取剪贴板内容
OpenDragon：[使用 clipboard skill，action="read"]

用户：音量调大
OpenDragon：[使用 volume_control skill，action="up"]
```

### 🌐 网络操作

```
用户：测试网络连接
OpenDragon：[使用 network_status skill 测试连通性]

用户：调用 API 获取数据
OpenDragon：[使用 http_request skill 发送请求]
```

## 🛠️ Skill 系统（21 个技能）

### 📦 基础 Skills（3 个）
- `bash` - 执行 Shell 命令
- `file_read` - 读取文件
- `file_write` - 写入文件

### 🖥️ 系统控制 Skills（10 个）
- `system_info` - 系统信息
- `process_list` - 进程列表
- `process_kill` - 终止进程
- `app_launch` - 启动应用
- `file_copy` - 复制文件
- `file_move` - 移动文件
- `file_delete` - 删除文件
- `directory_list` - 列出目录
- `http_request` - HTTP 请求
- `network_status` - 网络状态

### 🌐 桌面自动化 Skills（8 个）
- `browser_open` - 打开浏览器
- `web_search` - 网络搜索
- `open_folder` - 打开文件夹
- `open_document` - 打开文档
- `edit_text_file` - 编辑文本文件
- `screenshot` - 截屏
- `clipboard` - 剪贴板操作
- `volume_control` - 音量控制

## 🎨 支持的模型

| 模型 | 特点 | 适用场景 |
|------|------|----------|
| 豆包 1.8 | Agent 优化（默认） | 通用对话、工具调用 |
| 豆包 2.0 Pro | 复杂推理 | 多步规划 |
| DeepSeek V3 | 性价比高 | 数学、逻辑 |
| Kimi K2.5 | 长上下文 | 长文档 |

## 🔑 获取 API Key

### Coze 平台（推荐）

1. 访问 https://www.coze.cn/
2. 注册/登录
3. 进入"个人设置" → "API 密钥"
4. 创建 API Key

## 📚 文档

- [⚡ 快速启动指南](./QUICK_START.md) - 5 分钟快速上手
- [🚀 **完整本地部署指南**](./COMPLETE_LOCAL_DEPLOYMENT_GUIDE.md) - **本地部署 + AI + iMessage 通讯**
- [🖥️ 桌面客户端](./DESKTOP_CLIENT_GUIDE.md) - 本地部署包使用指南
- [AI 配置指南](./AI_CONFIG_GUIDE.md) - 详细的 AI 模型配置说明
- [电脑控制指南](./COMPUTER_CONTROL_GUIDE.md) - 桌面自动化功能详解

## 🖥️ 高级功能：桌面客户端

### 独立本地部署包

OpenDragon 提供了**独立的桌面客户端部署包**，无需依赖线上服务，可在本地实现真正的桌面自动化控制！

📁 **部署包位置**：`desktop-client/` 目录

### 🚀 一键启动

**Windows:**
```cmd
cd desktop-client
双击 install.bat（首次使用）
双击 run.bat
```

**macOS/Linux:**
```bash
cd desktop-client
chmod +x install.sh run.sh
./install.sh  # 首次使用
./run.sh
```

### ✨ 支持的高级操作

| 操作 | 说明 | 示例 |
|------|------|------|
| 🖱️ 鼠标点击 | 点击指定坐标 | `{"action": "mouse_click", "x": 100, "y": 200}` |
| 🖱️ 鼠标移动 | 移动到指定位置 | `{"action": "mouse_move", "x": 500, "y": 300}` |
| 🖱️ 鼠标拖拽 | 从 A 拖到 B | `{"action": "mouse_drag", "fromX": 100, ...}` |
| 🖱️ 滚动屏幕 | 上/下滚动 | `{"action": "scroll", "direction": "down"}` |
| ⌨️ 输入文本 | 模拟键盘输入 | `{"action": "keyboard_type", "text": "Hello"}` |
| ⌨️ 按下按键 | 特殊按键 | `{"action": "press_key", "key": "enter"}` |
| ⌨️ 组合键 | Ctrl+C 等 | `{"action": "hotkey", "keys": ["ctrl", "c"]}` |
| 📺 鼠标位置 | 获取当前位置 | `{"action": "get_mouse_position"}` |
| 📺 屏幕尺寸 | 获取分辨率 | `{"action": "get_screen_size"}` |

### 📦 打包成可执行文件

```bash
cd desktop-client
npm install
npm run build:win   # Windows .exe
npm run build:mac   # macOS 可执行文件
npm run build:linux # Linux 可执行文件
```

详细文档：[桌面客户端指南](./DESKTOP_CLIENT_GUIDE.md)

## 🔒 安全说明

- 文件删除仅限于工作目录和 /tmp 目录
- 终止进程前会确认进程信息
- 执行命令时有安全检查
- 支持沙箱环境隔离
- 桌面客户端需在本地运行

## 🤝 贡献

欢迎贡献代码、报告问题或提出建议！

## 📄 许可证

MIT License

---

**基于 OpenClaw 设计哲学** | Made with ❤️ by OpenDragon Team
