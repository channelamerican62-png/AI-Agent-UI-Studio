/* ===================================================
   LUMINA // NEUMORPHIC APP CONTROLLER
   Three.js 3D Pearl Glass Sphere & Gemini Chat
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const promptInput = document.getElementById('prompt-input');
  const btnSend = document.getElementById('btn-send');
  const chatScroll = document.getElementById('chat-stream-scroll');

  // ===================================================
  // 1. THREE.JS 3D TRANSLUCENT PEARL SPHERE & RINGS
  // ===================================================
  const pearlCanvas = document.getElementById('pearl-3d-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, pearlCanvas.clientWidth / pearlCanvas.clientHeight, 0.1, 100);
  camera.position.z = 10;

  const renderer = new THREE.WebGLRenderer({ canvas: pearlCanvas, alpha: true, antialias: true });
  renderer.setSize(pearlCanvas.clientWidth, pearlCanvas.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Soft Studio Lighting for White Neumorphic Refraction
  const topLight = new THREE.DirectionalLight(0xFFFFFF, 3);
  topLight.position.set(5, 10, 7);
  scene.add(topLight);

  const blueLight = new THREE.PointLight(0x3B82F6, 2, 30);
  blueLight.position.set(-8, -5, 5);
  scene.add(blueLight);

  const purpleLight = new THREE.PointLight(0x8B5CF6, 2, 30);
  purpleLight.position.set(8, -5, 5);
  scene.add(purpleLight);

  const pearlGroup = new THREE.Group();
  scene.add(pearlGroup);

  // Pearl Center Sphere (Refractive Mesh)
  const sphereGeo = new THREE.SphereGeometry(2.4, 32, 32);
  const sphereMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.85,
    ior: 1.5,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });
  const pearlSphere = new THREE.Mesh(sphereGeo, sphereMat);
  pearlGroup.add(pearlSphere);

  // Inner Iridescent Crystal
  const innerGeo = new THREE.IcosahedronGeometry(1.4, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x3B82F6,
    wireframe: true,
    emissive: 0x8B5CF6,
    emissiveIntensity: 0.4
  });
  const innerCrystal = new THREE.Mesh(innerGeo, innerMat);
  pearlGroup.add(innerCrystal);

  // Soft Floating Orbital Rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.06, 16, 100),
    new THREE.MeshStandardMaterial({ color: 0x3B82F6, roughness: 0.2, metalness: 0.8 })
  );
  ring1.rotation.x = Math.PI / 2.5;
  pearlGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(4.1, 0.05, 16, 100),
    new THREE.MeshStandardMaterial({ color: 0x8B5CF6, roughness: 0.2, metalness: 0.8 })
  );
  ring2.rotation.y = Math.PI / 2.2;
  pearlGroup.add(ring2);

  function animatePearl() {
    requestAnimationFrame(animatePearl);
    pearlSphere.rotation.y += 0.008;
    innerCrystal.rotation.x -= 0.01;
    innerCrystal.rotation.y += 0.012;
    ring1.rotation.z += 0.01;
    ring2.rotation.x -= 0.008;
    renderer.render(scene, camera);
  }
  animatePearl();


  // ===================================================
  // 2. SOFT PASTEL AUDIO FREQUENCY RIBBON
  // ===================================================
  const waveCanvas = document.getElementById('pastel-wave-canvas');
  const waveCtx = waveCanvas.getContext('2d');
  let wavePhase = 0;

  function drawPastelRibbon() {
    requestAnimationFrame(drawPastelRibbon);
    wavePhase += 0.05;

    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);

    const width = waveCanvas.width;
    const height = waveCanvas.height;
    const centerY = height / 2;

    // Gradient Line 1 (Blue)
    waveCtx.beginPath();
    waveCtx.lineWidth = 2.5;
    waveCtx.strokeStyle = '#3B82F6';
    for (let x = 0; x < width; x += 4) {
      const y = centerY + Math.sin((x * 0.02) + wavePhase) * 8 * Math.sin((x / width) * Math.PI);
      if (x === 0) waveCtx.moveTo(x, y);
      else waveCtx.lineTo(x, y);
    }
    waveCtx.stroke();

    // Gradient Line 2 (Purple)
    waveCtx.beginPath();
    waveCtx.lineWidth = 2;
    waveCtx.strokeStyle = '#8B5CF6';
    for (let x = 0; x < width; x += 4) {
      const y = centerY + Math.cos((x * 0.025) - wavePhase * 0.8) * 6 * Math.sin((x / width) * Math.PI);
      if (x === 0) waveCtx.moveTo(x, y);
      else waveCtx.lineTo(x, y);
    }
    waveCtx.stroke();
  }
  drawPastelRibbon();


  // ===================================================
  // 3. TACTILE ROTARY KNOB CONTROLS
  // ===================================================
  document.querySelectorAll('.neu-knob').forEach(knob => {
    let angle = 0;
    knob.addEventListener('click', () => {
      angle = (angle + 45) % 360;
      const indicator = knob.querySelector('.knob-indicator');
      if (indicator) indicator.style.transform = `rotate(${angle}deg)`;
    });
  });


  // ===================================================
  // 4. LIVE GEMINI 3.6 FLASH CHAT INTEGRATION
  // ===================================================
  const chatHistory = [];

  async function handleSend() {
    const text = promptInput.value.trim();
    if (!text) return;

    // Render User Message
    const userRow = document.createElement('div');
    userRow.className = 'chat-msg-row user-side';
    userRow.innerHTML = `
      <div class="msg-card-neu" style="background: linear-gradient(135deg, #FFFFFF 0%, #F1F5F9 100%);">
        <div class="msg-card-header">
          <span class="msg-author" style="color: var(--accent-blue);">You</span>
          <span class="msg-time">Just now</span>
        </div>
        <div class="msg-body-prose"><p>${escapeHtml(text)}</p></div>
      </div>
      <div class="avatar-user">U</div>
    `;
    chatScroll.appendChild(userRow);
    chatHistory.push({ role: 'user', text });
    promptInput.value = '';
    chatScroll.scrollTop = chatScroll.scrollHeight;

    // Loading State
    const loadRow = document.createElement('div');
    loadRow.className = 'chat-msg-row assistant-side';
    loadRow.innerHTML = `
      <div class="avatar-pearl">✦</div>
      <div class="msg-card-neu">
        <div class="msg-body-prose">
          <p><em>Lumina Neumorphic Engine fikrlamoqda...</em></p>
        </div>
      </div>
    `;
    chatScroll.appendChild(loadRow);
    chatScroll.scrollTop = chatScroll.scrollHeight;

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: chatHistory })
      });
      const data = await resp.json();
      chatScroll.removeChild(loadRow);

      if (data.success) {
        chatHistory.push({ role: 'model', text: data.response });

        const agentRow = document.createElement('div');
        agentRow.className = 'chat-msg-row assistant-side';

        let formattedHtml = '';
        if (window.marked) {
          formattedHtml = marked.parse(data.response);
        } else {
          formattedHtml = escapeHtml(data.response).replace(/\n/g, '<br/>');
        }

        agentRow.innerHTML = `
          <div class="avatar-pearl">✦</div>
          <div class="msg-card-neu">
            <div class="msg-card-header">
              <span class="msg-author">${escapeHtml(data.model || 'Lumina AI')}</span>
              <span class="msg-time">${data.latency || '0.3s'}</span>
            </div>
            <div class="msg-body-prose">
              ${formattedHtml}
            </div>
          </div>
        `;
        chatScroll.appendChild(agentRow);
        chatScroll.scrollTop = chatScroll.scrollHeight;

        // Copy buttons
        agentRow.querySelectorAll('.neu-copy-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const code = btn.closest('.neu-code-block').querySelector('pre').innerText;
            navigator.clipboard.writeText(code);
            btn.innerText = 'COPIED! ✓';
            setTimeout(() => (btn.innerText = 'COPY'), 2000);
          });
        });

      } else {
        const errRow = document.createElement('div');
        errRow.className = 'chat-msg-row assistant-side';
        errRow.innerHTML = `
          <div class="avatar-pearl" style="color:#EF4444;">!</div>
          <div class="msg-card-neu" style="border-color:#EF4444; color:#EF4444;">
            <p>Error: ${escapeHtml(data.error)}</p>
          </div>
        `;
        chatScroll.appendChild(errRow);
      }
    } catch (e) {
      chatScroll.removeChild(loadRow);
      const errRow = document.createElement('div');
      errRow.className = 'chat-msg-row assistant-side';
      errRow.innerHTML = `
        <div class="avatar-pearl" style="color:#EF4444;">!</div>
        <div class="msg-card-neu" style="border-color:#EF4444; color:#EF4444;">
          <p>Network Error: ${escapeHtml(e.message)}</p>
        </div>
      `;
      chatScroll.appendChild(errRow);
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
