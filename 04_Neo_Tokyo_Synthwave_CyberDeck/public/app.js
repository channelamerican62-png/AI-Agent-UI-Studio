/* ===================================================
   NEO-TOKYO SYNTHWAVE // APP & INTERACTION CONTROLLER
   Three.js 3D Grid, Animated VU Meter & Gemini Chat
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const promptInput = document.getElementById('prompt-input');
  const btnSend = document.getElementById('btn-send');
  const chatContainer = document.getElementById('chat-messages-container');
  const btnCopyCode = document.getElementById('btn-copy-code');
  const codeContent = document.getElementById('code-content');

  // ===================================================
  // 1. THREE.JS 3D SYNTHWAVE PERSPECTIVE GRID
  // ===================================================
  const gridCanvas = document.getElementById('synth-grid-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, gridCanvas.clientWidth / gridCanvas.clientHeight, 0.1, 100);
  camera.position.set(0, 3, 7);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas: gridCanvas, alpha: true, antialias: true });
  renderer.setSize(gridCanvas.clientWidth, gridCanvas.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Cyber Grid Plane
  const gridHelper = new THREE.GridHelper(30, 30, 0x00F2FE, 0xFF007A);
  gridHelper.position.y = -0.5;
  scene.add(gridHelper);

  function animateGrid() {
    requestAnimationFrame(animateGrid);
    gridHelper.position.z = (gridHelper.position.z + 0.04) % 1;
    renderer.render(scene, camera);
  }
  animateGrid();


  // ===================================================
  // 2. ANIMATED NEON VU METER (AUDIO SPECTRUM)
  // ===================================================
  const vuCanvas = document.getElementById('vu-canvas');
  const vuCtx = vuCanvas.getContext('2d');
  let vuPhase = 0;

  function drawVUMeter() {
    requestAnimationFrame(drawVUMeter);
    vuPhase += 0.06;

    vuCtx.clearRect(0, 0, vuCanvas.width, vuCanvas.height);

    const bars = 28;
    const barWidth = 6;
    const gap = 4;

    for (let i = 0; i < bars; i++) {
      const x = i * (barWidth + gap) + 4;
      const height = Math.abs(Math.sin(vuPhase + i * 0.25)) * 32 + Math.cos(vuPhase * 0.8 + i * 0.1) * 8 + 4;
      const y = vuCanvas.height - height;

      // Magenta to Cyan gradient
      const isCyan = i > 14;
      vuCtx.fillStyle = isCyan ? '#00F2FE' : '#FF007A';
      vuCtx.shadowColor = isCyan ? '#00F2FE' : '#FF007A';
      vuCtx.shadowBlur = 6;

      vuCtx.fillRect(x, y, barWidth, height);
    }
  }
  drawVUMeter();


  // ===================================================
  // 3. QUICK-TAG PILLS HANDLER
  // ===================================================
  document.querySelectorAll('.pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      promptInput.value = tag + ' ' + promptInput.value.replace(/^\/\w+\s*/, '');
      promptInput.focus();
    });
  });

  // Copy Code Button
  if (btnCopyCode) {
    btnCopyCode.addEventListener('click', () => {
      navigator.clipboard.writeText(codeContent.innerText);
      btnCopyCode.innerText = 'COPIED! ✓';
      setTimeout(() => (btnCopyCode.innerText = 'COPY'), 2000);
    });
  }


  // ===================================================
  // 4. LIVE GEMINI 3.6 FLASH CHAT INTEGRATION
  // ===================================================
  const chatHistory = [];

  async function handleSend() {
    const text = promptInput.value.trim();
    if (!text) return;

    // Render User Message
    const userRow = document.createElement('div');
    userRow.className = 'chat-row user-row';
    userRow.innerHTML = `
      <div class="row-icon-box magenta-bubble">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
      </div>
      <div class="user-msg-bubble">${escapeHtml(text)}</div>
    `;
    chatContainer.appendChild(userRow);
    chatHistory.push({ role: 'user', text });
    promptInput.value = '';
    chatContainer.scrollTop = chatContainer.scrollHeight;

    // Loading State
    const loadRow = document.createElement('div');
    loadRow.className = 'chat-row assistant-row';
    loadRow.innerHTML = `
      <div class="row-icon-box cyan-brain">⚡</div>
      <div class="assistant-content-stack">
        <div class="cyber-reasoning-card" style="padding: 10px 14px; font-family: var(--font-mono); font-size: 11px; color: var(--laser-cyan);">
          [CYBER-REASONING] Matrix synapsing & executing command...
        </div>
      </div>
    `;
    chatContainer.appendChild(loadRow);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: chatHistory })
      });
      const data = await resp.json();
      chatContainer.removeChild(loadRow);

      if (data.success) {
        chatHistory.push({ role: 'model', text: data.response });

        const agentRow = document.createElement('div');
        agentRow.className = 'chat-row assistant-row';

        const latencyMs = Math.round(parseFloat(data.latency || '0.3') * 1000);
        let formattedHtml = '';
        if (window.marked) {
          formattedHtml = marked.parse(data.response);
        } else {
          formattedHtml = escapeHtml(data.response).replace(/\n/g, '<br/>');
        }

        agentRow.innerHTML = `
          <div class="row-icon-box cyan-brain">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00F2FE" stroke-width="2"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04z"/></svg>
          </div>
          <div class="assistant-content-stack">
            <div class="cyber-reasoning-card">
              <div class="reasoning-header">
                <span class="reasoning-title">CYBER-REASONING // ${latencyMs}ms</span>
                <span class="reasoning-arrow">∧</span>
              </div>
              <div style="padding: 12px 16px; font-size: 13px; line-height: 1.6; color: var(--text-main);">
                ${formattedHtml}
              </div>
            </div>

            <div class="execution-badge-row cyan-badge">
              <span class="badge-label"><strong>ENGINE</strong> // ${escapeHtml(data.model || 'OpenInterpreter // Gemini 3.6')}</span>
              <span class="badge-status">SUCCESS ${data.latency || '0.3s'}</span>
            </div>
          </div>
        `;
        chatContainer.appendChild(agentRow);
        chatContainer.scrollTop = chatContainer.scrollHeight;

      } else {
        const errRow = document.createElement('div');
        errRow.className = 'chat-row assistant-row';
        errRow.innerHTML = `
          <div class="row-icon-box magenta-bubble">!</div>
          <div class="user-msg-bubble" style="border-color:#FF007A; color:#FCA5A5;">Error: ${escapeHtml(data.error)}</div>
        `;
        chatContainer.appendChild(errRow);
      }
    } catch (e) {
      chatContainer.removeChild(loadRow);
      const errRow = document.createElement('div');
      errRow.className = 'chat-row assistant-row';
      errRow.innerHTML = `
        <div class="row-icon-box magenta-bubble">!</div>
        <div class="user-msg-bubble" style="border-color:#FF007A; color:#FCA5A5;">Network Error: ${escapeHtml(e.message)}</div>
      `;
      chatContainer.appendChild(errRow);
    }
  }

  btnSend.addEventListener('click', handleSend);
  promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

});
