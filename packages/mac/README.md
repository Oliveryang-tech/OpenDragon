# OpenDragon Mac 

## 🚀 

### ：

```bash
# 
cd /path/to/opendragon

# 
chmod +x packages/mac/install.sh
./packages/mac/install.sh
```

### ：

```bash
# 
bash packages/mac/install.sh
```

---

## 📋 

：

1. **** -  OpenDragon 
2. **** -  CPU、、
3. **AI ** -  API
4. **iMessage ** - ，
5. **** -  .env 
6. **** - 

---

## 🖥️ 

###  Ollama

```bash
#  Homebrew
brew install ollama

# 
# https://ollama.com/download
```

### 

```bash
# ：Llama 3.2（8GB ）
ollama pull llama3.2

# 
ollama pull qwen2.5:7b      # 
ollama pull deepseek-coder  # 
ollama pull phi3            # 
```

###  Ollama

```bash
ollama serve
```

---

## ☁️  API 

， API Key：

|  |  |  |
|--------|------|----------|
| DeepSeek | ¥0.001/tokens | https://platform.deepseek.com/ |
| Kimi | ¥0.06/tokens | https://moonshot.cn/ |
| OpenAI | $0.0015/tokens | https://platform.openai.com/ |
| Anthropic | - | https://console.anthropic.com/ |
|  AI | ¥0.005/tokens | https://open.bigmodel.cn/ |

---

## 📱 iMessage 

### AppleScript （）

macOS ，。

### BlueBubbles 

， BlueBubbles 。

- ：https://bluebubbles.app/
- ：

---

## 🏃 

，：

```bash
# ：
./packages/mac/start.sh

# ：
npx next dev --port 8001
```

：**http://localhost:8001**

---

## 📁 

```
packages/mac/
├── install.sh    # 
├── start.sh      # 
└── README.md     # 
```

---

## ⚙️ 

， `.env` ：

```env
# AI 
AI_MODEL_TYPE=local
AI_MODEL_ID=ollama-llama3.2

# 
AI_PROVIDER=deepseek
DEEPSEEK_API_KEY=your_key

# iMessage 
IMESSAGE_ENABLED=true
IMESSAGE_METHOD=applescript

# 
PORT=8001
```

---

## ❓ 

### Q: ？

```bash
# 
lsof -i:8001

# 
kill -9 <PID>

# 
npx next dev --port 8002
```

### Q: Ollama ？

```bash
#  Ollama 
ollama serve

# 
curl http://localhost:11434
```

### Q: ？

```bash
# 
rm .env setup.json

# 
./packages/mac/install.sh
```

### Q: ？

```bash
# 
git pull

# 
pnpm install
```

---

## 🔗 

- **Ollama:** https://ollama.com/
- **DeepSeek:** https://platform.deepseek.com/
- **Kimi:** https://moonshot.cn/
- **BlueBubbles:** https://bluebubbles.app/

---

** AI ！** 🐉
