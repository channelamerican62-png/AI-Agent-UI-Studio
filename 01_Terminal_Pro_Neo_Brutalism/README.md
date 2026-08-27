# ⚡ Terminal-Pro // Neo-Brutalist AI Chat UI

> **A high-performance, distraction-free, 3-panel Neo-Brutalist AI Chat Interface designed for Developers, AI Engineers, and Vibecoders.**

---

## 🌟 Key Features

- **🎨 Pixel-Perfect Neo-Brutalist Aesthetic:** Hard geometric drop-shadows, high-contrast borders, 4 switchable accent color palettes (Terminal Green `#00FF66`, Cyber Yellow `#FFE600`, Pure White, Alert Red).
- **📂 Attachments Vault & Asset Reuse:** Uploaded screenshots, code snippets, PDFs, and images are saved in the left sidebar vault. Reuse any past upload into your active prompt with **1 click** (`➕ ADD`).
- **🖼️ Multimodal Vision Ready:** Full support for Gemini 3.6 Flash / OpenAI Vision — drop images directly into chat for instant code debugging, UI feedback, and OCR analysis.
- **🌐 Live Web Reader & DuckDuckGo Search:** Paste any URL (`https://...`) to automatically scrape and analyze webpage content. Toggle live internet search with `--search` or `Alt`.
- **🧘 Auto-Zen & Collapsible Panels:** 
  - `Ctrl + B` → Toggle Left Vault / Subagents Sidebar.
  - `Ctrl + D` → Toggle Right Git Diff / Telemetry Sidebar.
  - `Ctrl + M` or `⛶ [MAX CHAT]` → 100% full-width cinema chat mode.
- **🧠 Inline Expandable Reasoning Chips:** Sleek 1-line summary chips for AI thinking & tool executions (`[ 🧠 Reasoning // Step 1..4 ] ▾`).
- **📋 1-Click Code Copy:** Instant copy buttons above every generated code snippet.

---

## 🚀 Quick Start in 60 Seconds

### 1. Prerequisites
- **Node.js** (v18 or higher): [Download Node.js](https://nodejs.org/)

### 2. Setup
```bash
# 1. Clone or extract this repository
cd Terminal_Pro_AI_Chat_Template

# 2. Copy the example environment file
cp .env.example .env

# 3. Open .env and add your free Google Gemini API Key:
# GEMINI_API_KEY=AIzaSy...
```

### 3. Launch
- **Windows:** Double-click `start.bat` (or run `node server.mjs`)
- **Mac / Linux:** Run `bash start.sh` (or `node server.mjs`)
- Open your browser at: **`http://localhost:5500`**

---

## 🔌 Connecting to ANY AI Agent or Backend

Terminal-Pro is completely decoupled and can connect to:

### A. Google Gemini (Default & Recommended)
Add your key to `.env`:
```env
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere
```

### B. Custom Python / FastAPI / Node.js AI Agent
If you have an existing agent (LangChain, AutoGen, CrewAI, OpenClaw, ElizaOS), point `.env` to your agent endpoint:
```env
AGENT_API_URL=http://localhost:8000/api/chat
```
Your backend just needs to accept `POST /api/chat` with `{ "message": "...", "history": [] }` and return `{ "response": "..." }`.

### C. Local Ollama (Offline LLMs)
You can route requests to your local Ollama instance (`http://localhost:11434/api/generate`).

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + B` | Toggle Left Vault / Subagent Sidebar |
| `Ctrl + D` | Toggle Right Git Diff Pane |
| `Ctrl + M` | Maximize Chat to 100% Full Width |
| `Ctrl + K` | Focus Prompt Input with Search |
| `Alt` | Toggle Web Search Flag (`--search`) |
| `Enter` | Send Message |

---

## 📄 License
MIT License — Free to use, modify, and distribute for personal and commercial projects.
