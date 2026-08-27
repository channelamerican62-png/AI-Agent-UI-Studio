import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

const PORT = process.env.PORT || 5900;
const PUBLIC_DIR = path.join(__dirname, 'public');

async function generateLinearResponse(userMessage, chatHistory = []) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    const model = 'gemini-3.6-flash';
    const startTime = Date.now();
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const systemInstruction = `You are Obsidian Linear AI — a minimalist, Raycast and Vercel-inspired engineering studio assistant.
Provide crisp, high-impact responses formatted with clean Markdown hierarchy and code snippets.`;

    const contents = [];
    for (const h of chatHistory.slice(-8)) {
      contents.push({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text }] });
    }
    contents.push({ role: 'user', parts: [{ text: systemInstruction + '\n\nUser: ' + userMessage }] });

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
          model: `Linear // ${model}`,
          latency: `${latency}s`,
          response: text
        };
      } else {
        return { success: false, error: data.error ? data.error.message : 'No candidate returned.' };
      }
    } catch (e) {
      return { success: false, error: 'Gemini request failed: ' + e.message };
    }
  }

  return {
    success: true,
    model: 'Obsidian Linear Demo Mode',
    latency: '0.05s',
    response: `🕶 **Welcome to Obsidian Linear Studio!**\n\nTo connect live AI intelligence:\n1. Open \`.env\` in this folder.\n2. Add your free Gemini API key: \`GEMINI_API_KEY=AIzaSy...\` (from https://aistudio.google.com/)\n3. Restart server: \`npm start\`.\n\n*Received:* "${userMessage}"`
  };
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', async () => {
      try {
        const { message, history } = JSON.parse(body || '{}');
        const result = await generateLinearResponse(message || '', history || []);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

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
    '.svg': 'image/svg+xml'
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
  console.log(`🕶 OBSIDIAN LINEAR STUDIO RUNNING ON PORT ${PORT}`);
  console.log(`🌐 Local URL: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
