import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env manually if present
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || '';
        value = value.trim().replace(/^['"](.*)['"]$/, '$1');
        process.env[key] = value;
      }
    }
  }
}
loadEnv();

const PORT = process.env.PORT || 5500;
const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
const DATA_DIR = path.join(__dirname, 'data');
const VAULT_FILE = path.join(DATA_DIR, 'uploaded_files.json');

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(VAULT_FILE)) fs.writeFileSync(VAULT_FILE, JSON.stringify([]), 'utf8');

// URL Extractor
function extractUrls(text) {
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  return text.match(urlRegex) || [];
}

// Live Webpage Scraper & Reader
async function fetchWebpageContent(url) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      }
    });
    clearTimeout(timeout);

    if (!res.ok) return { success: false, error: `HTTP ${res.status}` };

    const html = await res.text();
    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : 'Webpage';

    let cleanText = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
      .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, ' ')
      .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, ' ')
      .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (cleanText.length > 10000) cleanText = cleanText.slice(0, 10000) + '...';
    return { success: true, url, title, text: cleanText };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// Live DuckDuckGo Search
async function duckDuckGoSearch(query) {
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    const html = await res.text();
    const results = [];
    const linkRegex = /<a class="result__snippet[^>]*>(.*?)<\/a>/g;
    let match;
    while ((match = linkRegex.exec(html)) !== null && results.length < 5) {
      const clean = match[1].replace(/<[^>]+>/g, '').trim();
      if (clean) results.push(clean);
    }
    return results.length > 0 ? results.join(' | ') : 'No web snippets found.';
  } catch (err) {
    return 'Search error: ' + err.message;
  }
}

// Generic AI Router (Gemini, Custom Proxy, or Fallback Demo)
async function generateAgentResponse(userMessage, chatHistory = [], flags = {}, attachments = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  const customAgentUrl = process.env.AGENT_API_URL;

  let injectedContext = '';
  let toolExecuted = null;

  // 1. Live URL Reader
  const detectedUrls = extractUrls(userMessage);
  if (detectedUrls.length > 0) {
    const pageData = await fetchWebpageContent(detectedUrls[0]);
    if (pageData.success) {
      toolExecuted = {
        name: 'fetch_webpage_reader',
        target: detectedUrls[0],
        result: `[200 OK] "${pageData.title}" (${pageData.text.length} chars)`,
        exitCode: 0
      };
      injectedContext = `\n[LIVE FETCHED WEBPAGE CONTENT]:\nURL: ${pageData.url}\nTitle: ${pageData.title}\nText: ${pageData.text}\n`;
    }
  } 
  // 2. Live Web Search
  else if (flags.search || userMessage.toLowerCase().includes('search') || userMessage.toLowerCase().includes('qidir')) {
    const query = userMessage.replace(/\/search|search|qidir/gi, '').trim();
    const searchRes = await duckDuckGoSearch(query || userMessage);
    toolExecuted = {
      name: 'duckduckgo_live_search',
      target: query || userMessage,
      result: `${searchRes.slice(0, 80)}...`,
      exitCode: 0
    };
    injectedContext = `\n[LIVE SEARCH RESULTS]:\n${searchRes}\n`;
  }

  // A. CUSTOM AGENT BACKEND PROXY
  if (customAgentUrl) {
    try {
      const resp = await fetch(customAgentUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, history: chatHistory, attachments, injectedContext })
      });
      const data = await resp.json();
      return {
        success: true,
        model: data.model || 'Custom-Agent',
        latency: data.latency || '0.3s',
        response: data.response || data.text || JSON.stringify(data),
        reasoning: data.reasoning || ['Forwarded to custom agent backend', 'Response synthesized'],
        tool: toolExecuted
      };
    } catch (e) {
      return { success: false, error: 'Custom agent backend error: ' + e.message };
    }
  }

  // B. GOOGLE GEMINI API (Native Multimodal & Text)
  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    const model = 'gemini-3.6-flash';
    const startTime = Date.now();
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const systemInstruction = `You are Terminal-Pro AI — a high-performance, developer-centric Neo-Brutalist AI Assistant.
You can read user attachments (images, documents), inspect live webpage content, write clean code, and execute reasoning.
Format your responses with clear Markdown, code snippets, and crisp structured explanations.`;

    const contents = [];
    for (const h of chatHistory.slice(-8)) {
      contents.push({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      });
    }

    const currentParts = [{ text: systemInstruction + '\n' + injectedContext + '\nUser: ' + userMessage }];

    if (Array.isArray(attachments)) {
      for (const att of attachments) {
        if (att.base64 && att.mimeType) {
          currentParts.push({
            inlineData: {
              mimeType: att.mimeType,
              data: att.base64.split(',')[1] || att.base64
            }
          });
        }
      }
    }

    contents.push({ role: 'user', parts: currentParts });

    try {
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      });
      const data = await resp.json();

      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        const text = data.candidates[0].content.parts[0].text;
        const latency = ((Date.now() - startTime) / 1000).toFixed(2);
        return {
          success: true,
          model,
          latency: `${latency}s`,
          response: text,
          reasoning: [
            attachments.length > 0 ? `Multimodal Engine processed ${attachments.length} attachment(s)` : `Input parsed in AST syntax tree`,
            detectedUrls.length > 0 ? `Live Scraper extracted content: ${detectedUrls[0]}` : `Context reasoning pipeline executed`,
            `Synthesizing final response output [${latency}s]`
          ],
          tool: toolExecuted
        };
      } else {
        return { success: false, error: data.error ? data.error.message : 'No candidate returned from Gemini.' };
      }
    } catch (e) {
      return { success: false, error: 'Gemini request failed: ' + e.message };
    }
  }

  // C. DEMO / NO-KEY HELPER MODE
  return {
    success: true,
    model: 'Terminal-Pro Demo Mode',
    latency: '0.05s',
    response: `⚡ **Welcome to Terminal-Pro AI Chat!**\n\nTo connect live AI intelligence (Gemini, OpenAI, Claude, or your own agent):\n1. Open the \`.env\` file in the project folder.\n2. Paste your free Google Gemini API key: \`GEMINI_API_KEY=AIzaSy...\` (Get one at [Google AI Studio](https://aistudio.google.com/)).\n3. Restart the server: \`npm start\`.\n\n*You sent:* "${userMessage}"`,
    reasoning: ['Configuration check: GEMINI_API_KEY not found in .env', 'Switched to helpful Demo Mode'],
    tool: toolExecuted
  };
}

// HTTP Server
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API: File Upload
  if (req.method === 'POST' && req.url === '/api/upload') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const { fileName, mimeType, size, base64 } = JSON.parse(body || '{}');
        if (!fileName || !base64) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'fileName and base64 required' }));
          return;
        }

        const safeName = Date.now() + '_' + fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
        const diskPath = path.join(UPLOADS_DIR, safeName);
        const buffer = Buffer.from(base64.split(',')[1] || base64, 'base64');
        fs.writeFileSync(diskPath, buffer);

        let vault = [];
        try { vault = JSON.parse(fs.readFileSync(VAULT_FILE, 'utf8') || '[]'); } catch {}
        
        const fileRecord = {
          id: 'file_' + Date.now(),
          originalName: fileName,
          savedName: safeName,
          url: `/uploads/${safeName}`,
          mimeType: mimeType || 'application/octet-stream',
          size: size || buffer.length,
          uploadedAt: new Date().toISOString()
        };

        vault.unshift(fileRecord);
        if (vault.length > 50) vault = vault.slice(0, 50);
        fs.writeFileSync(VAULT_FILE, JSON.stringify(vault, null, 2), 'utf8');

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, file: fileRecord }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // API: Vault Files
  if (req.method === 'GET' && req.url === '/api/files') {
    try {
      const vault = JSON.parse(fs.readFileSync(VAULT_FILE, 'utf8') || '[]');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, files: vault }));
    } catch {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, files: [] }));
    }
    return;
  }

  // API: Chat Endpoint
  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', async () => {
      try {
        const { message, history, flags, attachments } = JSON.parse(body || '{}');
        const result = await generateAgentResponse(message || '', history || [], flags || {}, attachments || []);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Static File Serving
  let reqPath = req.url === '/' ? '/index.html' : req.url;
  reqPath = reqPath.split('?')[0];
  const filePath = path.join(PUBLIC_DIR, reqPath);

  const extMap = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.mjs': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.txt': 'text/plain; charset=utf-8'
  };

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = extMap[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`⚡ TERMINAL-PRO AI CHAT SERVER RUNNING ON PORT ${PORT}`);
  console.log(`🌐 Local URL: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
