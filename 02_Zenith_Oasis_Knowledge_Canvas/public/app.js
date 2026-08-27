/* ===================================================
   RUFLO AI // ZENITH OASIS KNOWLEDGE ENGINE
   Dynamic Swarm Routing, Collapsible Panels & Zen Focus
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const appShell = document.getElementById('app-shell');
  const canvasStream = document.getElementById('canvas-stream');
  const promptInput = document.getElementById('prompt-input');
  const btnSend = document.getElementById('btn-send');
  const btnCopyCode = document.getElementById('btn-copy-code');
  const sessionTimer = document.getElementById('session-timer');

  const btnTogglePods = document.getElementById('btn-toggle-pods');
  const btnToggleDocs = document.getElementById('btn-toggle-docs');
  const btnZenMode = document.getElementById('btn-zen-mode');
  const btnCloseRight = document.getElementById('btn-close-right');

  let isPodsOpen = true;
  let isDocsOpen = true;

  function updateLayout() {
    appShell.classList.remove('collapse-left', 'collapse-right', 'collapse-both');
    
    if (!isPodsOpen && !isDocsOpen) {
      appShell.classList.add('collapse-both');
      btnZenMode.innerText = '◫ [RESTORE PANELS]';
    } else if (!isPodsOpen) {
      appShell.classList.add('collapse-left');
      btnZenMode.innerText = '⛶ [ZEN FOCUS]';
    } else if (!isDocsOpen) {
      appShell.classList.add('collapse-right');
      btnZenMode.innerText = '⛶ [ZEN FOCUS]';
    } else {
      btnZenMode.innerText = '⛶ [ZEN FOCUS]';
    }

    btnTogglePods.classList.toggle('active', isPodsOpen);
    btnTogglePods.innerText = isPodsOpen ? '◀ [PODS]' : '▶ [PODS]';

    btnToggleDocs.classList.toggle('active', isDocsOpen);
    btnToggleDocs.innerText = isDocsOpen ? '[DOCS & MAP] ▶' : '[DOCS & MAP] ◀';
  }

  btnTogglePods.addEventListener('click', () => { isPodsOpen = !isPodsOpen; updateLayout(); });
  btnToggleDocs.addEventListener('click', () => { isDocsOpen = !isDocsOpen; updateLayout(); });
  if (btnCloseRight) btnCloseRight.addEventListener('click', () => { isDocsOpen = false; updateLayout(); });

  btnZenMode.addEventListener('click', () => {
    if (!isPodsOpen && !isDocsOpen) {
      isPodsOpen = true;
      isDocsOpen = true;
    } else {
      isPodsOpen = false;
      isDocsOpen = false;
    }
    updateLayout();
  });

  // Global Hotkeys
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault(); isPodsOpen = !isPodsOpen; updateLayout();
    } else if (e.ctrlKey && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault(); isDocsOpen = !isDocsOpen; updateLayout();
    } else if (e.ctrlKey && (e.key === 'm' || e.key === 'M')) {
      e.preventDefault(); btnZenMode.click();
    }
  });

  // Session timer ticker
  let minutes = 24;
  setInterval(() => {
    minutes++;
    sessionTimer.innerText = minutes + 'm';
  }, 60000);

  // Copy code handler
  if (btnCopyCode) {
    btnCopyCode.addEventListener('click', () => {
      const code = document.querySelector('.code-content').innerText;
      navigator.clipboard.writeText(code);
      btnCopyCode.innerHTML = '✓';
      setTimeout(() => {
        btnCopyCode.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
      }, 2000);
    });
  }

  const chatHistory = [];

  async function sendMessage() {
    const text = promptInput.value.trim();
    if (!text) return;

    // Render User Row
    const userRow = document.createElement('div');
    userRow.className = 'canvas-item-row user-row';
    userRow.innerHTML = `
      <div class="item-avatar-brand" style="background: #064E3B; color: var(--accent-mint);">U</div>
      <div class="item-body-content">
        <div class="assistant-label" style="color: var(--accent-mint);">You</div>
        <p class="flowing-prose">${escapeHtml(text)}</p>
      </div>
    `;
    canvasStream.appendChild(userRow);
    chatHistory.push({ role: 'user', text });
    promptInput.value = '';
    canvasStream.scrollTop = canvasStream.scrollHeight;

    // Loading State
    const loadingRow = document.createElement('div');
    loadingRow.className = 'canvas-item-row';
    loadingRow.innerHTML = `
      <div class="item-avatar-brand" style="background:#064E3B; color:var(--accent-mint);">R</div>
      <div class="item-body-content">
        <div class="assistant-label">RuFlo Swarm AI</div>
        <div class="tool-chips-group">
          <span class="tool-chip-green">
            <span class="pulse-dot-emerald" style="width:6px; height:6px;"></span> RuFlo Swarm synthesizing 134 skills...
          </span>
        </div>
      </div>
    `;
    canvasStream.appendChild(loadingRow);
    canvasStream.scrollTop = canvasStream.scrollHeight;

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: chatHistory })
      });
      const data = await resp.json();
      canvasStream.removeChild(loadingRow);

      if (data.success) {
        chatHistory.push({ role: 'model', text: data.response });

        const agentRow = document.createElement('div');
        agentRow.className = 'canvas-item-row';

        agentRow.innerHTML = `
          <div class="item-avatar-brand" style="background:#064E3B; color:var(--accent-mint);">R</div>
          <div class="item-body-content">
            <div class="assistant-label">RuFlo Swarm // ${escapeHtml(data.model || 'Gemini 3.6 Flash')}</div>
            
            <div class="flowing-prose">
              ${formatProse(data.response)}
            </div>

            <div class="tool-chips-group">
              <span class="tool-chip-green">
                <span class="check-icon">✓</span> swarm_orchestration - ${data.latency || '0.24s'}
              </span>
              <span class="tool-chip-green">
                <span class="check-icon">✓</span> agentdb_memory_synced
              </span>
            </div>
          </div>
        `;

        canvasStream.appendChild(agentRow);
        canvasStream.scrollTop = canvasStream.scrollHeight;

        // Auto update live Notion document
        updateNotionDraft(text, data.response);

      } else {
        const errRow = document.createElement('div');
        errRow.className = 'canvas-item-row';
        errRow.innerHTML = `
          <div class="item-avatar-brand" style="background:#7F1D1D; color:#FCA5A5;">!</div>
          <div class="item-body-content">
            <p class="flowing-prose" style="color: #FCA5A5;"><strong>[Error]:</strong> ${escapeHtml(data.error || 'Connection issue')}</p>
          </div>
        `;
        canvasStream.appendChild(errRow);
      }
    } catch (err) {
      canvasStream.removeChild(loadingRow);
      const errRow = document.createElement('div');
      errRow.className = 'canvas-item-row';
      errRow.innerHTML = `
        <div class="item-avatar-brand" style="background:#7F1D1D; color:#FCA5A5;">!</div>
        <div class="item-body-content">
          <p class="flowing-prose" style="color: #FCA5A5;"><strong>[Network Error]:</strong> ${escapeHtml(err.message)}</p>
        </div>
      `;
      canvasStream.appendChild(errRow);
    }
  }

  btnSend.addEventListener('click', sendMessage);
  promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatProse(text) {
    let t = escapeHtml(text);
    t = t.replace(/^>\s*(.*?)$/gm, '<div class="emerald-callout-card"><span class="quote-symbol">❝</span><p class="quote-text">$1</p></div>');
    t = t.replace(/```([a-zA-Z]*)\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<div class="syntax-code-card">
        <pre class="code-pre"><code class="code-content">${code}</code></pre>
      </div>`;
    });
    t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\*(.*?)\*/g, '<em>$1</em>');
    t = t.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.08); padding:2px 4px; border-radius:4px; font-family:var(--font-mono);">$1</code>');
    t = t.replace(/\n/g, '<br/>');
    return t;
  }

  function updateNotionDraft(query, answer) {
    const checklist = document.getElementById('notion-checklist-box');
    if (checklist) {
      const newItem = document.createElement('label');
      newItem.className = 'check-item';
      newItem.innerHTML = `<input type="checkbox" checked /> <span class="check-label">${escapeHtml(query.slice(0, 32))}...</span>`;
      checklist.prepend(newItem);
    }
  }

});
