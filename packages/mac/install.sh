#!/bin/bash

#################################################################################
# OpenDragon Mac 安装向导
# 终端交互式安装脚本
#################################################################################

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# 符号
CHECK="✅"
CROSS="❌"
WARN="⚠️"
INFO="ℹ️"
ROCKET="🚀"
DRAGON="🐉"
GEAR="⚙️"

# 获取脚本所在目录 (packages/mac/)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# 项目根目录是脚本所在目录的上两级 (packages/mac -> packages -> .)
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

# 配置变量
AI_MODEL_TYPE=""
AI_MODEL_ID=""
AI_PROVIDER=""
API_KEY=""
IMESSAGE_ENABLED=false
IMESSAGE_METHOD=""
BLUEBUBBLES_URL=""
BLUEBUBBLES_PASSWORD=""
PORT=8001

#################################################################################
# 工具函数
#################################################################################

# 打印标题
print_title() {
    clear
    echo -e "${RED}"
    cat << "DRAGON"
                    
                    ███╗   ███╗███████╗██████╗ ██╗   ██╗███╗   ██╗██╗████████╗██╗   ██╗
                    ████╗ ████║██╔════╝██╔══██╗██║   ██║████╗  ██║██║╚══██╔══╝╚██╗ ██╔╝
                    ██╔████╔██║█████╗  ██████╔╝██║   ██║██╔██╗ ██║██║   ██║    ╚████╔╝ 
                    ██║╚██╔╝██║██╔══╝  ██╔══██╗██║   ██║██║╚██╗██║██║   ██║     ╚██╔╝  
                    ██║ ╚═╝ ██║███████╗██║  ██║╚██████╔╝██║ ╚████║██║   ██║      ██║   
                    ╚═╝     ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚═╝   ╚═╝      ╚═╝   

                          ██████╗ ██████╗  ██████╗ ██╗  ████████╗███████╗██████╗ 
                          ██╔══██╗██╔══██╗██╔═══██╗██║  ╚══██╔══╝██╔════╝██╔══██╗
                          ██║  ██║██████╔╝██║   ██║██║     ██║   █████╗  ██████╔╝
                          ██║  ██║██╔══██╗██║   ██║██║     ██║   ██╔══╝  ██╔══██╗
                          ██████╔╝██║  ██║╚██████╔╝███████╗██║   ███████╗██║  ██║
                          ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝   ╚══════╝╚═╝  ╚═╝

                                    ███████╗██╗  ██╗███████╗
                                    ██╔════╝╚██╗██╔╝██╔════╝
                                    █████╗   ╚███╔╝ █████╗  
                                    ██╔══╝   ██╔██╗ ██╔══╝  
                                    ███████╗██╔╝ ██╗███████╗
                                    ╚══════╝╚═╝  ╚═╝╚══════╝

                        ████████████████████████████████████████████████████
                        █                                                          █
                        █   ██████████                                             █
                        █ ███        ███                                           █
                        ███   ██    ██ ███        ███████████████                 █
                        ███   ████  ██ ███      ██              ██                █
                        ███   ██████ ██ ███    ██  ████████████  ██               █
                        ███   ██████████ ███  ██  ██          ██  ██              █
                        ███   ██████████ ███  ██  ██████████████  ██              █
                        ███   ██████████ ███  ██  ██          ██  ██              █
                        ███   ██████████ ███  ██  ██████████████  ██              █
                        ███   ██████████ ███  ██  ██              ██              █
                        ███   ███████████████  ██  ██████████████████             █
                        ███   ███████████████   ██                     ██          █
                        ███   ███████████████    ████████████████████  ██         █
                        ███   ███████████████                          ██         █
                        ███   ███████████████████████████████████████████         █
                        █                                                          █
                        ████████████████████████████████████████████████████

                                  ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄
                                  █████ FIRE ██████████ FIRE ████
                                  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
DRAGON
    echo -e "${NC}"
    echo -e "${NC}"
    echo -e "${NC}"
    echo -e "${CYAN}   ███████╗███████╗ ██████╗██╗   ██╗██████╗ ███████╗██████╗ ███╗   ███╗${NC}"
    echo -e "${CYAN}   ██╔════╝██╔════╝██╔════╝██║   ██║██╔══██╗██╔════╝██╔══██╗████╗ ████║${NC}"
    echo -e "${CYAN}   ███████╗█████╗  ██║     ██║   ██║██████╔╝█████╗  ██████╔╝██╔████╔██║${NC}"
    echo -e "${CYAN}   ╚════██║██╔══╝  ██║     ██║   ██║██╔══██╗██╔══╝  ██╔══██╗██║╚██╔╝██║${NC}"
    echo -e "${CYAN}   ███████║███████╗╚██████╗╚██████╔╝██║  ██║███████╗██║  ██║██║ ╚═╝ ██║${NC}"
    echo -e "${CYAN}   ╚══════╝╚══════╝ ╚═════╝ ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝${NC}"
    echo ""
    echo -e "${WHITE}          🐉 AI 自主进化框架 - Mac 终端安装向导 🐉${NC}"
    echo ""
    echo -e "${PURPLE}══════════════════════════════════════════════════════════════${NC}"
    echo ""
}

# 打印步骤标题
print_step() {
    local step_num=$1
    local step_title=$2
    echo ""
    echo -e "${CYAN}════════════════════════════════════════════════════════════${NC}"
    echo -e "${WHITE}  步骤 ${step_num}: ${step_title}${NC}"
    echo -e "${CYAN}════════════════════════════════════════════════════════════${NC}"
    echo ""
}

# 打印信息
print_info() {
    echo -e "${BLUE}${INFO} $1${NC}"
}

# 打印成功
print_success() {
    echo -e "${GREEN}${CHECK} $1${NC}"
}

# 打印警告
print_warning() {
    echo -e "${YELLOW}${WARN} $1${NC}"
}

# 打印错误
print_error() {
    echo -e "${RED}${CROSS} $1${NC}"
}

# 等待用户确认
press_enter() {
    echo ""
    echo -e "${WHITE}按 Enter 键继续...${NC}"
    read -r
}

# 清理输入中的 ANSI 转义序列和非 ASCII 字符
# 用于确保写入 .env 文件的内容干净
# 注意：API Key 等配置值必须是纯 ASCII
sanitize_input() {
    local input="$1"
    
    # 如果为空，直接返回
    if [ -z "$input" ]; then
        echo ""
        return
    fi
    
    # 1. 先移除 ANSI 转义序列（ESC[...m 格式）
    # 2. 只保留可打印 ASCII 字符 (32-126)，移除所有其他字符
    # 3. 移除开头和结尾的空白
    
    # 使用 LANG=C 确保正确处理字节
    printf '%s' "$input" | LANG=C sed 's/\x1b\[[0-9;]*[mKH]//g' | LANG=C tr -cd '\40-\176' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//'
}

# 选择菜单
select_option() {
    local prompt="$1"
    shift
    local options=("$@")
    
    echo -e "${WHITE}$prompt${NC}"
    echo ""
    
    local i=1
    for opt in "${options[@]}"; do
        echo -e "  ${CYAN}$i)${NC} $opt"
        ((i++))
    done
    echo ""
    
    local choice
    while true; do
        echo -ne "${WHITE}请选择 [1-${#options[@]}]: ${NC}"
        read -r choice
        if [[ "$choice" =~ ^[0-9]+$ ]] && [ "$choice" -ge 1 ] && [ "$choice" -le ${#options[@]} ]; then
            echo "$choice"
            return 0
        fi
        print_error "无效选择，请重新输入"
    done
}

# 是/否选择
confirm() {
    local prompt="$1"
    local default="${2:-n}"
    
    local yn
    if [ "$default" = "y" ]; then
        echo -ne "${WHITE}$prompt [Y/n]: ${NC}"
    else
        echo -ne "${WHITE}$prompt [y/N]: ${NC}"
    fi
    read -r yn
    
    yn=${yn:-$default}
    case $yn in
        [Yy]* ) return 0;;
        * ) return 1;;
    esac
}

# 获取输入
# 注意：提示信息输出到 stderr（>&2），避免被 $(...) 捕获
get_input() {
    local prompt="$1"
    local default="$2"
    local is_password="$3"
    
    # 输出提示到 stderr，避免被捕获
    if [ -n "$default" ]; then
        echo -ne "${WHITE}$prompt [$default]: ${NC}" >&2
    else
        echo -ne "${WHITE}$prompt: ${NC}" >&2
    fi
    
    local input
    if [ "$is_password" = "password" ]; then
        read -rs input
        echo "" >&2
    else
        read -r input
    fi
    
    # 使用 sanitize_input 清理输入
    local cleaned_input
    cleaned_input=$(sanitize_input "${input:-$default}")
    
    # 返回清理后的输入
    echo "$cleaned_input"
}

#################################################################################
# 步骤 1: 欢迎和环境检查
#################################################################################

step_welcome() {
    print_title
    
    echo -e "${WHITE}欢迎使用 OpenDragon 安装向导！${NC}"
    echo ""
    echo -e "OpenDragon 是一个 AI 自主进化框架，可以控制你的电脑、执行自动化任务。"
    echo ""
    echo -e "${CYAN}主要特性：${NC}"
    echo -e "  ${GREEN}•${NC} 支持本地 AI 模型（保护隐私，无需网络）"
    echo -e "  ${GREEN}•${NC} 支持云端 AI API（DeepSeek、Kimi、OpenAI 等）"
    echo -e "  ${GREEN}•${NC} 支持 iMessage 远程控制"
    echo -e "  ${GREEN}•${NC} 桌面自动化能力（鼠标、键盘、浏览器）"
    echo ""
    
    press_enter
}

#################################################################################
# 步骤 2: 系统检测
#################################################################################

step_detect_system() {
    print_step "2" "系统配置检测"
    
    print_info "正在检测系统配置..."
    echo ""
    
    # CPU
    local cpu_cores=$(sysctl -n hw.ncpu)
    local cpu_model=$(sysctl -n machdep.cpu.brand_string 2>/dev/null || echo "Apple Silicon")
    echo -e "${WHITE}CPU:${NC}     $cpu_model (${cpu_cores} 核心)"
    
    # 内存
    local total_mem=$(sysctl -n hw.memsize)
    local total_mem_gb=$(echo "scale=1; $total_mem / 1073741824" | bc)
    
    # 可用内存（macOS 方式）
    local free_mem=$(vm_stat | head -10 | grep "free" | awk '{print $3}' | sed 's/\.//')
    local free_mem_gb=$(echo "scale=1; $free_mem * 4096 / 1073741824" | bc 2>/dev/null || echo "N/A")
    echo -e "${WHITE}内存:${NC}    总计 ${total_mem_gb} GB / 可用 ${free_mem_gb} GB"
    
    # 磁盘
    local disk_info=$(df -k / | tail -1)
    local total_disk=$(echo $disk_info | awk '{print $2}')
    local free_disk=$(echo $disk_info | awk '{print $4}')
    local total_disk_gb=$(echo "scale=0; $total_disk / 1048576" | bc)
    local free_disk_gb=$(echo "scale=0; $free_disk / 1048576" | bc)
    echo -e "${WHITE}磁盘:${NC}    总计 ${total_disk_gb} GB / 可用 ${free_disk_gb} GB"
    
    # GPU
    local gpu=$(system_profiler SPDisplaysDataType 2>/dev/null | grep "Chipset Model" | head -1 | sed 's/.*: //')
    if [ -n "$gpu" ]; then
        echo -e "${WHITE}GPU:${NC}     $gpu"
    fi
    
    echo ""
    
    # 检查 Node.js
    print_info "检查软件环境..."
    if command -v node &> /dev/null; then
        local node_version=$(node -v)
        print_success "Node.js $node_version 已安装"
    else
        print_error "Node.js 未安装"
        print_info "请先安装 Node.js: https://nodejs.org/"
        exit 1
    fi
    
    # 检查 pnpm
    if command -v pnpm &> /dev/null; then
        local pnpm_version=$(pnpm -v)
        print_success "pnpm $pnpm_version 已安装"
    else
        print_warning "pnpm 未安装"
        if confirm "是否现在安装 pnpm?" "y"; then
            npm install -g pnpm
            print_success "pnpm 安装完成"
        fi
    fi
    
    # 检查 Ollama
    if command -v ollama &> /dev/null; then
        print_success "Ollama 已安装"
        OLLAMA_INSTALLED=true
    else
        print_info "Ollama 未安装（本地模型需要）"
        OLLAMA_INSTALLED=false
    fi
    
    echo ""
    
    # 推荐配置
    print_info "配置推荐："
    local free_mem_int=${free_mem_gb%.*}
    if [ "$free_mem_int" -ge 16 ]; then
        print_success "您的电脑配置可以运行大型本地模型"
        RECOMMENDED_MODEL="llama3.1"
    elif [ "$free_mem_int" -ge 8 ]; then
        print_success "您的电脑配置可以运行中等本地模型"
        RECOMMENDED_MODEL="llama3.2"
    elif [ "$free_mem_int" -ge 6 ]; then
        print_warning "您的电脑配置建议使用轻量级模型或云端 API"
        RECOMMENDED_MODEL="phi3"
    else
        print_warning "建议使用云端 API"
        RECOMMENDED_MODEL="cloud"
    fi
    
    press_enter
}

#################################################################################
# 步骤 3: AI 模型选择
#################################################################################

step_select_ai() {
    print_step "3" "AI 模型配置"
    
    echo -e "${WHITE}请选择 AI 模型来源：${NC}"
    echo ""
    echo -e "  ${CYAN}1)${NC} 本地模型 (Ollama) - 保护隐私，无需网络"
    echo -e "  ${CYAN}2)${NC} 云端 API - 更强大，需要 API Key"
    echo ""
    
    local choice
    echo -ne "${WHITE}请选择 [1-2]: ${NC}"
    read -r choice
    
    case $choice in
        1)
            AI_MODEL_TYPE="local"
            step_setup_local_model
            ;;
        2)
            AI_MODEL_TYPE="cloud"
            step_setup_cloud_model
            ;;
        *)
            print_error "无效选择"
            step_select_ai
            ;;
    esac
}

# 配置本地模型
step_setup_local_model() {
    echo ""
    echo -e "${WHITE}═══ 本地模型配置 ═══${NC}"
    echo ""
    
    # 检查 Ollama
    if [ "$OLLAMA_INSTALLED" = false ]; then
        print_warning "Ollama 未安装"
        echo ""
        echo -e "Ollama 是运行本地 AI 模型的必备工具。"
        echo ""
        echo -e "安装方式："
        echo -e "  ${CYAN}方式1:${NC} 访问 https://ollama.com/download 下载安装"
        echo -e "  ${CYAN}方式2:${NC} 运行 ${YELLOW}brew install ollama${NC}"
        echo ""
        
        if confirm "是否现在安装 Ollama (使用 Homebrew)?" "y"; then
            brew install ollama
            print_success "Ollama 安装完成"
            OLLAMA_INSTALLED=true
        else
            print_warning "请稍后手动安装 Ollama"
        fi
    fi
    
    echo ""
    echo -e "${WHITE}请选择要使用的本地模型：${NC}"
    echo ""
    echo -e "  ${CYAN}1)${NC} Llama 3.2 (推荐) - 8GB内存，平衡性能"
    echo -e "  ${CYAN}2)${NC} Llama 3.1 8B - 16GB内存，更强推理"
    echo -e "  ${CYAN}3)${NC} Qwen 2.5 7B - 中文能力强"
    echo -e "  ${CYAN}4)${NC} DeepSeek Coder - 代码专用"
    echo -e "  ${CYAN}5)${NC} Phi-3 Mini - 轻量级，6GB内存"
    echo ""
    
    local choice
    echo -ne "${WHITE}请选择 [1-5]: ${NC}"
    read -r choice
    
    case $choice in
        1) AI_MODEL_ID="llama3.2"; AI_MODEL_NAME="Llama 3.2" ;;
        2) AI_MODEL_ID="llama3.1:8b"; AI_MODEL_NAME="Llama 3.1 8B" ;;
        3) AI_MODEL_ID="qwen2.5:7b"; AI_MODEL_NAME="Qwen 2.5 7B" ;;
        4) AI_MODEL_ID="deepseek-coder:6.7b"; AI_MODEL_NAME="DeepSeek Coder" ;;
        5) AI_MODEL_ID="phi3"; AI_MODEL_NAME="Phi-3 Mini" ;;
        *) AI_MODEL_ID="llama3.2"; AI_MODEL_NAME="Llama 3.2" ;;
    esac
    
    print_success "已选择: $AI_MODEL_NAME"
    
    # 询问是否现在下载模型
    if [ "$OLLAMA_INSTALLED" = true ]; then
        echo ""
        if confirm "是否现在下载模型 $AI_MODEL_ID? (约 2-5GB)" "y"; then
            print_info "正在下载模型，请稍候..."
            ollama pull "$AI_MODEL_ID"
            print_success "模型下载完成"
        fi
    fi
}

# 配置云端模型
step_setup_cloud_model() {
    echo ""
    echo -e "${WHITE}═══ 云端 API 配置 ═══${NC}"
    echo ""
    
    echo -e "${WHITE}请选择云端 AI 提供商：${NC}"
    echo ""
    echo -e "  ${CYAN}1)${NC} DeepSeek - ¥0.001/千tokens，性价比高"
    echo -e "  ${CYAN}2)${NC} Kimi (Moonshot) - ¥0.06/千tokens，超长上下文"
    echo -e "  ${CYAN}3)${NC} OpenAI - GPT 系列"
    echo -e "  ${CYAN}4)${NC} Anthropic Claude - Claude 系列"
    echo -e "  ${CYAN}5)${NC} 智谱 AI (GLM) - 中文能力强"
    echo ""
    
    local choice
    echo -ne "${WHITE}请选择 [1-5]: ${NC}"
    read -r choice
    
    case $choice in
        1)
            AI_PROVIDER="deepseek"
            echo ""
            echo -e "获取 API Key: ${CYAN}https://platform.deepseek.com/${NC}"
            ;;
        2)
            AI_PROVIDER="kimi"
            echo ""
            echo -e "获取 API Key: ${CYAN}https://moonshot.cn/${NC}"
            ;;
        3)
            AI_PROVIDER="openai"
            echo ""
            echo -e "获取 API Key: ${CYAN}https://platform.openai.com/${NC}"
            ;;
        4)
            AI_PROVIDER="anthropic"
            echo ""
            echo -e "获取 API Key: ${CYAN}https://console.anthropic.com/${NC}"
            ;;
        5)
            AI_PROVIDER="zhipu"
            echo ""
            echo -e "获取 API Key: ${CYAN}https://open.bigmodel.cn/${NC}"
            ;;
        *)
            AI_PROVIDER="deepseek"
            ;;
    esac
    
    echo ""
    API_KEY=$(get_input "请输入 API Key" "" "password")
    
    if [ -z "$API_KEY" ]; then
        print_warning "未输入 API Key，稍后可在 .env 文件中配置"
    else
        print_success "API Key 已保存"
    fi
}

#################################################################################
# 步骤 4: iMessage 配置
#################################################################################

step_setup_imessage() {
    print_step "4" "iMessage 远程控制配置（可选）"
    
    echo -e "${WHITE}iMessage 远程控制允许你通过短信控制电脑。${NC}"
    echo ""
    
    if confirm "是否启用 iMessage 远程控制?" "n"; then
        IMESSAGE_ENABLED=true
        
        echo ""
        echo -e "${WHITE}请选择 iMessage 配置方式：${NC}"
        echo ""
        echo -e "  ${CYAN}1)${NC} AppleScript (推荐) - macOS 原生，无需额外配置"
        echo -e "  ${CYAN}2)${NC} BlueBubbles - 支持远程访问"
        echo ""
        
        local choice
        echo -ne "${WHITE}请选择 [1-2]: ${NC}"
        read -r choice
        
        case $choice in
            1)
                IMESSAGE_METHOD="applescript"
                print_success "已选择 AppleScript 方式"
                ;;
            2)
                IMESSAGE_METHOD="bluebubbles"
                echo ""
                echo -e "BlueBubbles 配置: ${CYAN}https://bluebubbles.app/${NC}"
                echo ""
                BLUEBUBBLES_URL=$(get_input "请输入 BlueBubbles 服务器地址" "http://localhost:1234")
                BLUEBUBBLES_PASSWORD=$(get_input "请输入 BlueBubbles 密码" "" "password")
                print_success "BlueBubbles 配置完成"
                ;;
        esac
    else
        IMESSAGE_ENABLED=false
        print_info "已跳过 iMessage 配置"
    fi
}

#################################################################################
# 步骤 5: 保存配置
#################################################################################

step_save_config() {
    print_step "5" "保存配置并安装依赖"
    
    # 创建 .env 文件
    print_info "创建配置文件..."
    
    ENV_FILE="$PROJECT_ROOT/.env"
    
    # 清理所有变量中的非 ASCII 字符和 ANSI 转义序列，避免 ByteString 编码错误
    CLEAN_AI_MODEL_TYPE=$(sanitize_input "$AI_MODEL_TYPE")
    CLEAN_AI_MODEL_ID=$(sanitize_input "$AI_MODEL_ID")
    CLEAN_AI_MODEL_NAME=$(sanitize_input "$AI_MODEL_NAME")
    CLEAN_AI_PROVIDER=$(sanitize_input "$AI_PROVIDER")
    CLEAN_API_KEY=$(sanitize_input "$API_KEY")
    
    cat > "$ENV_FILE" << EOF
# OpenDragon 配置文件
# 生成时间: $(date)

# ==================== AI 模型配置 ====================

AI_MODEL_TYPE=$CLEAN_AI_MODEL_TYPE
EOF

    if [ "$AI_MODEL_TYPE" = "local" ]; then
        cat >> "$ENV_FILE" << EOF
AI_MODEL_ID=ollama-$CLEAN_AI_MODEL_ID
AI_MODEL_NAME=$CLEAN_AI_MODEL_NAME
EOF
    else
        cat >> "$ENV_FILE" << EOF
AI_PROVIDER=$CLEAN_AI_PROVIDER
EOF
        # 写入对应的 API Key
        case $AI_PROVIDER in
            deepseek) echo "DEEPSEEK_API_KEY=$CLEAN_API_KEY" >> "$ENV_FILE" ;;
            kimi) echo "KIMI_API_KEY=$CLEAN_API_KEY" >> "$ENV_FILE" ;;
            openai) echo "OPENAI_API_KEY=$CLEAN_API_KEY" >> "$ENV_FILE" ;;
            anthropic) echo "ANTHROPIC_API_KEY=$CLEAN_API_KEY" >> "$ENV_FILE" ;;
            zhipu) echo "ZHIPU_API_KEY=$CLEAN_API_KEY" >> "$ENV_FILE" ;;
        esac
    fi

    cat >> "$ENV_FILE" << EOF

# ==================== iMessage 配置 ====================

IMESSAGE_ENABLED=$IMESSAGE_ENABLED
EOF

    if [ "$IMESSAGE_ENABLED" = true ]; then
        # 清理 iMessage 配置中的特殊字符
        CLEAN_IMESSAGE_METHOD=$(sanitize_input "$IMESSAGE_METHOD")
        echo "IMESSAGE_METHOD=$CLEAN_IMESSAGE_METHOD" >> "$ENV_FILE"
        
        if [ "$IMESSAGE_METHOD" = "bluebubbles" ]; then
            # 清理 BlueBubbles 配置中的特殊字符
            CLEAN_BLUEBUBBLES_URL=$(sanitize_input "$BLUEBUBBLES_URL")
            CLEAN_BLUEBUBBLES_PASSWORD=$(sanitize_input "$BLUEBUBBLES_PASSWORD")
            cat >> "$ENV_FILE" << EOF
BLUEBUBBLES_URL=$CLEAN_BLUEBUBBLES_URL
BLUEBUBBLES_PASSWORD=$CLEAN_BLUEBUBBLES_PASSWORD
EOF
        fi
    fi

    cat >> "$ENV_FILE" << EOF

# ==================== 服务配置 ====================

PORT=$PORT
HOST=localhost

# ==================== 安装状态 ====================

SETUP_COMPLETED=true
EOF

    print_success "配置文件已创建: $ENV_FILE"
    
    # 创建 setup.json，清理所有变量中的特殊字符
    SETUP_JSON="$PROJECT_ROOT/setup.json"
    
    # 清理变量中的特殊字符，并转义 JSON 特殊字符
    CLEAN_AI_MODEL_TYPE=$(sanitize_input "$AI_MODEL_TYPE" | sed 's/"/\\"/g')
    CLEAN_AI_MODEL_NAME=$(sanitize_input "$AI_MODEL_NAME" | sed 's/"/\\"/g')
    CLEAN_AI_MODEL_ID=$(sanitize_input "$AI_MODEL_ID" | sed 's/"/\\"/g')
    CLEAN_IMESSAGE_METHOD=$(sanitize_input "$IMESSAGE_METHOD" | sed 's/"/\\"/g')
    
    cat > "$SETUP_JSON" << EOF
{
  "completed": true,
  "completedAt": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "aiModelType": "$CLEAN_AI_MODEL_TYPE",
  "aiModelName": "$CLEAN_AI_MODEL_NAME",
  "aiModelId": "ollama-$CLEAN_AI_MODEL_ID",
  "iMessageEnabled": $IMESSAGE_ENABLED,
  "iMessageMethod": "$CLEAN_IMESSAGE_METHOD"
}
EOF

    print_success "安装状态已保存"
    
    # 安装依赖
    echo ""
    print_info "安装项目依赖..."
    cd "$PROJECT_ROOT"
    pnpm install --silent
    
    print_success "依赖安装完成"
}

#################################################################################
# 步骤 6: 完成
#################################################################################

step_complete() {
    print_step "6" "安装完成"
    
    echo ""
    echo -e "${GREEN}"
    cat << "DRAGON"
                              🐉
                           /     \
                          /       \
                         |  O   O  |
                         |    ^    |
                          \  ___  /
                           \_____/
                    __    /       \    __
                   /  \  /         \  /  \
                  /    \/           \/    \
                 |      |           |      |
                 |      |___________|      |
                 |      |           |      |
                  \_____|           |_____/
                        |           |
                        |           |
            ~~~~~~~~~~~~|~~~~~~~~~~~|~~~~~~~~~~~
DRAGON
    echo -e "${NC}"
    echo ""
    echo -e "${WHITE}        🎉 恭喜！OpenDragon 安装完成！🐉${NC}"
    echo ""
    echo -e "${GREEN}══════════════════════════════════════════════════════════════${NC}"
    echo ""
    
    echo -e "${WHITE}📋 配置摘要：${NC}"
    echo ""
    
    if [ "$AI_MODEL_TYPE" = "local" ]; then
        echo -e "  ${GREEN}✓${NC} AI 模型: ${CYAN}$AI_MODEL_NAME${NC} (本地)"
    else
        echo -e "  ${GREEN}✓${NC} AI 提供商: ${CYAN}$AI_PROVIDER${NC} (云端)"
    fi
    
    if [ "$IMESSAGE_ENABLED" = true ]; then
        echo -e "  ${GREEN}✓${NC} iMessage: ${CYAN}已启用${NC} ($IMESSAGE_METHOD)"
    else
        echo -e "  ${GREEN}✓${NC} iMessage: 未启用"
    fi
    
    echo -e "  ${GREEN}✓${NC} 服务端口: ${CYAN}$PORT${NC}"
    echo ""
    
    echo -e "${WHITE}🚀 启动命令：${NC}"
    echo ""
    echo -e "  ${YELLOW}cd $PROJECT_ROOT${NC}"
    echo -e "  ${YELLOW}npx next dev --port $PORT${NC}"
    echo ""
    
    echo -e "${WHITE}🌐 访问地址：${NC}"
    echo ""
    echo -e "  ${CYAN}http://localhost:$PORT${NC}"
    echo ""
    
    if [ "$AI_MODEL_TYPE" = "local" ] && [ "$OLLAMA_INSTALLED" = true ]; then
        echo -e "${WHITE}本地模型命令：${NC}"
        echo ""
        echo -e "  ${YELLOW}ollama serve${NC}          # 启动 Ollama 服务"
        echo -e "  ${YELLOW}ollama pull $AI_MODEL_ID${NC}  # 下载模型（如果未下载）"
        echo ""
    fi
    
    echo -e "${WHITE}配置文件：${NC}"
    echo ""
    echo -e "  ${CYAN}$PROJECT_ROOT/.env${NC}"
    echo ""
    
    # 询问是否立即启动
    if confirm "是否现在启动 OpenDragon?" "y"; then
        echo ""
        print_info "正在启动..."
        cd "$PROJECT_ROOT"
        npx next dev --port "$PORT"
    fi
}

#################################################################################
# 主流程
#################################################################################

main() {
    step_welcome
    step_detect_system
    step_select_ai
    step_setup_imessage
    step_save_config
    step_complete
}

# 运行主流程
main
