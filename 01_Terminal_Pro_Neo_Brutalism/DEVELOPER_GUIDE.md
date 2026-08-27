# 📘 Terminal-Pro AI Chat // Integration Guide for Developers & Vibecoders

This guide explains how to connect this UI to **any AI Agent, Python backend, Node.js bot, or Local LLM**.

---

## 🎯 SECTION 1: For Vibecoders (Zero-Code / Prompt-Only)

If you are a vibecoder using tools like Cursor, Windsurf, Claude Code, or Antigravity:

### Step 1: Get a Free Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Click **"Get API key"** and create a key.
3. Open `.env` file in this folder and paste it:
   ```env
   GEMINI_API_KEY=your_key_here
   ```

### Step 2: Run with 1 Click
- Double click `start.bat` on Windows.
- Open `http://localhost:5500` in your browser. That's it!

### Step 3: Changing the Agent Name & Persona
Open `server.mjs` (line ~135) and customize `systemInstruction`:
```javascript
const systemInstruction = `You are ApexCoder 🚀 - a senior full-stack AI engineer.
Provide concise code solutions, explain trade-offs, and always optimize for speed.`;
```

---

## 🛠️ SECTION 2: For Software Developers (Python, FastAPI, LangChain, Node.js)

If you have built your own autonomous AI agent (e.g. Python FastAPI, LangGraph, AutoGen, CrewAI, ElizaOS):

### Architecture Overview

```
 ┌──────────────────────┐         HTTP POST /api/chat        ┌──────────────────────┐
 │  Terminal-Pro UI     │ ─────────────────────────────────> │  Your Custom Agent   │
 │  (Frontend: Port 5500)│ <───────────────────────────────── │  (Python / Node / Go)│
 └──────────────────────┘       JSON: { response, tool }     └──────────────────────┘
```

### 1. In `.env`, set your custom agent URL:
```env
AGENT_API_URL=http://localhost:8000/chat
```

### 2. Python FastAPI Example Backend:
```python
from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI()

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = []
    attachments: Optional[List[dict]] = []
    injectedContext: Optional[str] = ""

@app.post("/chat")
async def chat_handler(req: ChatRequest):
    # Process with LangChain / OpenAI / Claude / Local Model
    user_query = req.message
    
    # Example agent logic:
    agent_output = f"Hello! I processed your task: {user_query}"
    
    return {
        "success": True,
        "model": "MyCustomAgent-V1",
        "latency": "0.42s",
        "response": agent_output,
        "reasoning": [
            "Parsed input token stream",
            "Executed custom Python tool",
            "Generated final response"
        ],
        "tool": {
            "name": "python_eval",
            "target": user_query,
            "result": "Output 200 OK",
            "exitCode": 0
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

## 📂 SECTION 3: Frontend API Contract

When `Terminal-Pro` calls your agent, it sends:

### Request Payload (`POST /api/chat`):
```json
{
  "message": "Analyze this code bug",
  "history": [
    { "role": "user", "text": "Hi" },
    { "role": "model", "text": "Hello!" }
  ],
  "flags": {
    "fix": true,
    "search": false
  },
  "attachments": [
    {
      "fileName": "screenshot.png",
      "mimeType": "image/png",
      "base64": "data:image/png;base64,iVBORw0KGgo..."
    }
  ]
}
```

### Expected Response Payload:
```json
{
  "success": true,
  "model": "gemini-3.6-flash",
  "latency": "0.35s",
  "response": "**Found the issue!** Here is the fixed code:\n\n```python\ndef solve():\n    return True\n```",
  "reasoning": [
    "Step 1: AST parsed syntax",
    "Step 2: Identified memory leak on line 14",
    "Step 3: Applied patch"
  ],
  "tool": {
    "name": "git_patch",
    "target": "server.py",
    "result": "Clean diff generated",
    "exitCode": 0
  }
}
```

---

## 🎨 SECTION 4: Customizing Colors & Theme Tokens

All styling tokens are exposed in `public/style.css`:
```css
:root {
  --bg-canvas: #121212;      /* Outer canvas */
  --bg-panel: #181818;       /* Window background */
  --bg-card: #1f1f1f;        /* Message cards */
  
  --accent-green: #00FF66;   /* Primary terminal green */
  --accent-yellow: #FFE600;  /* Prompt buttons */
  --accent-red: #FF4D4D;     /* Error badges */
  
  --font-mono: 'JetBrains Mono', monospace;
  --font-display: 'Space Grotesk', sans-serif;
}
```

---

## 🤝 Community & Support
Built with passion for open-source AI developer tooling. Feel free to star, fork, and share on GitHub!
