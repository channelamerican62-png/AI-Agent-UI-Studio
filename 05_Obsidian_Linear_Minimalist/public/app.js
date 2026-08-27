/* ===================================================
   OBSIDIAN LINEAR // APP CONTROLLER
   Purple Waveform, Motor Torque Dial & Gemini Chat
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const linearInput = document.getElementById('linear-input');
  const btnSend = document.getElementById('btn-send');
  const chatScroll = document.getElementById('chat-stream-scroll');
  const btnAutoPilot = document.getElementById('btn-autopilot');
  const btnToggleReasoning = document.getElementById('btn-toggle-reasoning');
  const reasoningContent = document.getElementById('reasoning-content');

  // ===================================================
  // 1. PURPLE SINE WAVEFORM CANVAS (DEEP REASONING)
  // ===================================================
  const waveCanvas = document.getElementById('purple-wave-canvas');
  const waveCtx = waveCanvas.getContext('2d');
  let wavePhase = 0;

  function drawPurpleWave() {
    requestAnimationFrame(drawPurpleWave);
    wavePhase += 0.06;

    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);

    waveCtx.lineWidth = 2.5;
    waveCtx.strokeStyle = '#C084FC';
    waveCtx.shadowColor = '#C084FC';
    waveCtx.shadowBlur = 10;

    waveCtx.beginPath();
    const width = waveCanvas.width;
    const height = waveCanvas.height;
    const centerY = height / 2;

    for (let x = 0; x < width; x += 3) {
      const freq1 = Math.sin((x * 0.03) + wavePhase) * 10;
      const freq2 = Math.cos((x * 0.06) - wavePhase * 0.8) * 6;
      const envelope = Math.sin((x / width) * Math.PI);
      const y = centerY + (freq1 + freq2) * envelope;

      if (x === 0) waveCtx.moveTo(x, y);
      else waveCtx.lineTo(x, y);
    }
    waveCtx.stroke();
  }
  drawPurpleWave();


  // ===================================================
  // 2. MOTOR TORQUE SPEEDOMETER DIAL (RIGHT PANEL)
  // ===================================================
  const gaugeCanvas = document.getElementById('gauge-canvas');
  const gaugeCtx = gaugeCanvas.getContext('2d');
  let torqueAngle = 0;

  function drawSpeedometer() {
    requestAnimationFrame(drawSpeedometer);
    torqueAngle += 0.02;

    gaugeCtx.clearRect(0, 0, gaugeCanvas.width, gaugeCanvas.height);

    const centerX = gaugeCanvas.width / 2;
    const centerY = gaugeCanvas.height / 2;
    const radius = 75;

    // Track Arc (Outer Blue/Purple Ring)
    gaugeCtx.beginPath();
    gaugeCtx.arc(centerX, centerY, radius, 0.75 * Math.PI, 2.25 * Math.PI);
    gaugeCtx.lineWidth = 6;
    gaugeCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    gaugeCtx.stroke();

    // Active Gradient Arc
    const currentTorque = (Math.sin(torqueAngle) * 0.5 + 0.5); // 0 to 1
    const endAngle = 0.75 * Math.PI + currentTorque * 1.5 * Math.PI;

    const grad = gaugeCtx.createLinearGradient(0, 0, gaugeCanvas.width, gaugeCanvas.height);
    grad.addColorStop(0, '#38BDF8');
    grad.addColorStop(1, '#C084FC');

    gaugeCtx.beginPath();
    gaugeCtx.arc(centerX, centerY, radius, 0.75 * Math.PI, endAngle);
    gaugeCtx.lineWidth = 6;
    gaugeCtx.strokeStyle = grad;
    gaugeCtx.shadowColor = '#38BDF8';
    gaugeCtx.shadowBlur = 8;
    gaugeCtx.stroke();
    gaugeCtx.shadowBlur = 0;

    // Draw Tick Numbers: 0, 10, 20, 30, 40, 50, 60, 70, 80
    const numbers = [0, 10, 20, 30, 40, 50, 60, 70, 80];
    gaugeCtx.font = '9px "JetBrains Mono"';
    gaugeCtx.fillStyle = '#64748B';
    gaugeCtx.textAlign = 'center';
    gaugeCtx.textBaseline = 'middle';

    numbers.forEach((num, index) => {
      const angle = 0.75 * Math.PI + (index / (numbers.length - 1)) * 1.5 * Math.PI;
      const numX = centerX + Math.cos(angle) * (radius - 18);
      const numY = centerY + Math.sin(angle) * (radius - 18);
      gaugeCtx.fillText(num, numX, numY);
    });
  }
  drawSpeedometer();


  // ===================================================
  // 3. TOGGLES & COPY BUTTONS
  // ===================================================
  if (btnToggleReasoning && reasoningContent) {
    btnToggleReasoning.addEventListener('click', () => {
      reasoningContent.style.display = reasoningContent.style.display === 'none' ? 'flex' : 'none';
    });
  }

  let isAutoPilot = true;
  btnAutoPilot.addEventListener('click', () => {
    isAutoPilot = !isAutoPilot;
    btnAutoPilot.style.opacity = isAutoPilot ? '1' : '0.5';
  });

  document.querySelectorAll('.code-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.closest('.linear-code-block').querySelector('pre').innerText;
      navigator.clipboard.writeText(code);
      btn.innerText = 'COPIED! ✓';
      setTimeout(() => (btn.innerText = 'COPY'), 2000);
    });
  });


  // ===================================================
  // 4. LIVE GEMINI 3.6 FLASH CHAT INTEGRATION
  // ===================================================
  const chatHistory = [];

  async function handleSend() {
    const text = linearInput.value.trim();
    if (!text) return;

    // Render User Topic Header
    const userTopic = document.createElement('div');
    userTopic.className = 'chat-topic-header';
    userTopic.style.color = '#FFFFFF';
    userTopic.style.fontWeight = '600';
    userTopic.innerText = text;
    chatScroll.appendChild(userTopic);
    chatHistory.push({ role: 'user', text });
    linearInput.value = '';
    chatScroll.scrollTop = chatScroll.scrollHeight;

    // Loading State
    const loadBlock = document.createElement('div');
    loadBlock.className = 'assistant-response-block';
    loadBlock.innerHTML = `
      <div class="assistant-logo-badge">⚡</div>
      <div class="assistant-body-stack">
        <div class="deep-reasoning-card" style="padding: 10px 14px; font-size: 12px; color: var(--neon-purple);">
          [DEEP REASONING] Synthesizing clean hierarchy & contracts...
        </div>
      </div>
    `;
    chatScroll.appendChild(loadBlock);
    chatScroll.scrollTop = chatScroll.scrollHeight;

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: chatHistory })
      });
      const data = await resp.json();
      chatScroll.removeChild(loadBlock);

      if (data.success) {
        chatHistory.push({ role: 'model', text: data.response });

        const agentBlock = document.createElement('div');
        agentBlock.className = 'assistant-response-block';

        let formattedHtml = '';
        if (window.marked) {
          formattedHtml = marked.parse(data.response);
        } else {
          formattedHtml = escapeHtml(data.response).replace(/\n/g, '<br/>');
        }

        agentBlock.innerHTML = `
          <div class="assistant-logo-badge">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C084FC" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M7.5 7.5l9 9M7.5 16.5l9-9"/></svg>
          </div>

          <div class="assistant-body-stack">
            
            <div class="deep-reasoning-card">
              <div class="reasoning-top-bar">
                <span class="reasoning-title"><span class="arr-icon">∨</span> Deep Reasoning</span>
                <span class="reasoning-time">Thought for ${data.latency || '0.4s'} <span class="arr-icon">∧</span></span>
              </div>
              <div class="reasoning-inner-content">
                <div class="thinking-steps-box">
                  <div class="steps-title">Executed Verification:</div>
                  <ol class="steps-list">
                    <li>Parsed syntax tree and AST contracts</li>
                    <li>Evaluated performance telemetry & token streaming</li>
                    <li>Synthesized structured solution for Abdulaziz aka</li>
                  </ol>
                </div>
              </div>
            </div>

            <div class="response-prose-text">
              ${formattedHtml}
            </div>

            <div class="tool-exec-badge">
              <div class="tool-left-info">
                <span class="tool-prefix">'- Tool Execution</span>
                <span class="tool-command">${escapeHtml(data.model || 'Gemini 3.6 Flash')}</span>
              </div>
              <span class="tool-timing">Done ${data.latency || '0.4s'}</span>
            </div>

          </div>
        `;
        chatScroll.appendChild(agentBlock);
        chatScroll.scrollTop = chatScroll.scrollHeight;

      } else {
        const errBlock = document.createElement('div');
        errBlock.className = 'assistant-response-block';
        errBlock.innerHTML = `
          <div class="assistant-logo-badge" style="border-color:#EF4444; color:#EF4444;">!</div>
          <div class="assistant-body-stack">
            <div class="deep-reasoning-card" style="border-color:#EF4444; color:#FCA5A5; padding: 10px 14px;">
              Error: ${escapeHtml(data.error)}
            </div>
          </div>
        `;
        chatScroll.appendChild(errBlock);
      }
    } catch (e) {
      chatScroll.removeChild(loadBlock);
      const errBlock = document.createElement('div');
      errBlock.className = 'assistant-response-block';
      errBlock.innerHTML = `
        <div class="assistant-logo-badge" style="border-color:#EF4444; color:#EF4444;">!</div>
        <div class="assistant-body-stack">
          <div class="deep-reasoning-card" style="border-color:#EF4444; color:#FCA5A5; padding: 10px 14px;">
            Network Error: ${escapeHtml(e.message)}
          </div>
        </div>
      `;
      chatScroll.appendChild(errBlock);
    }
  }

  btnSend.addEventListener('click', handleSend);
  linearInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

});
