/* ===================================================
   APEX ULTRON // SPATIAL 3D ENGINE & CONTROLLER
   Three.js High-End Gyroscope Core & Robotic Ultron Head
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const appShell = document.getElementById('app-shell');
  const chatScroll = document.getElementById('chat-bubbles-scroll');
  const spatialInput = document.getElementById('spatial-prompt-input');
  const btnSpatialSend = document.getElementById('btn-spatial-send');
  const btnMaxChat = document.getElementById('btn-max-chat');
  const btnToggleFleet = document.getElementById('btn-toggle-fleet');
  const btnToggleCanvas3D = document.getElementById('btn-toggle-canvas3d');
  const btnCloseLeft = document.getElementById('btn-toggle-left-close');
  const btnCloseRight = document.getElementById('btn-toggle-right-close');

  let isFleetOpen = true;
  let isCanvas3DOpen = true;

  function updatePanels() {
    appShell.classList.remove('collapse-left', 'collapse-right', 'collapse-both');
    
    if (!isFleetOpen && !isCanvas3DOpen) {
      appShell.classList.add('collapse-both');
      btnMaxChat.innerText = '◫ [RESTORE]';
    } else if (!isFleetOpen) {
      appShell.classList.add('collapse-left');
      btnMaxChat.innerText = '⛶ [MAX CHAT]';
    } else if (!isCanvas3DOpen) {
      appShell.classList.add('collapse-right');
      btnMaxChat.innerText = '⛶ [MAX CHAT]';
    } else {
      btnMaxChat.innerText = '⛶ [MAX CHAT]';
    }

    btnToggleFleet.classList.toggle('active', isFleetOpen);
    btnToggleFleet.innerText = isFleetOpen ? '◀ [FLEET MATRIX]' : '▶ [FLEET MATRIX]';

    btnToggleCanvas3D.classList.toggle('active', isCanvas3DOpen);
    btnToggleCanvas3D.innerText = isCanvas3DOpen ? '[SPATIAL 3D] ▶' : '[SPATIAL 3D] ◀';
  }

  btnToggleFleet.addEventListener('click', () => { isFleetOpen = !isFleetOpen; updatePanels(); });
  btnToggleCanvas3D.addEventListener('click', () => { isCanvas3DOpen = !isCanvas3DOpen; updatePanels(); });
  if (btnCloseLeft) btnCloseLeft.addEventListener('click', () => { isFleetOpen = false; updatePanels(); });
  if (btnCloseRight) btnCloseRight.addEventListener('click', () => { isCanvas3DOpen = false; updatePanels(); });

  btnMaxChat.addEventListener('click', () => {
    if (!isFleetOpen && !isCanvas3DOpen) {
      isFleetOpen = true; isCanvas3DOpen = true;
    } else {
      isFleetOpen = false; isCanvas3DOpen = false;
    }
    updatePanels();
  });

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault(); isFleetOpen = !isFleetOpen; updatePanels();
    } else if (e.ctrlKey && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault(); isCanvas3DOpen = !isCanvas3DOpen; updatePanels();
    } else if (e.ctrlKey && (e.key === 'm' || e.key === 'M')) {
      e.preventDefault(); btnMaxChat.click();
    }
  });


  // ===================================================
  // 1. THREE.JS TOP-CENTER 3D HOLOGRAPHIC GYROSCOPE CORE
  // ===================================================
  const bgCanvas = document.getElementById('bg-spatial-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 28;

  const renderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lights
  const ambLight = new THREE.AmbientLight(0x0a1525, 2);
  scene.add(ambLight);

  const cyanLight = new THREE.PointLight(0x00F2FE, 4, 60);
  cyanLight.position.set(-12, 10, 10);
  scene.add(cyanLight);

  const amberLight = new THREE.PointLight(0xFFA500, 4, 60);
  amberLight.position.set(12, -8, 10);
  scene.add(amberLight);

  // Position Gyro Core at the TOP-CENTER of screen so it shines gloriously
  const gyroGroup = new THREE.Group();
  gyroGroup.position.set(0, 4.5, 0); // Raised upward above the chat stream!
  scene.add(gyroGroup);

  // A. Inner Cyan Polyhedron / Icosahedron
  const coreMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(4.2, 1),
    new THREE.MeshBasicMaterial({ color: 0x00F2FE, wireframe: true, transparent: true, opacity: 0.9 })
  );
  gyroGroup.add(coreMesh);

  // B. Glowing Core Octahedron
  const innerMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.4, 0),
    new THREE.MeshBasicMaterial({ color: 0x38BDF8, wireframe: false, transparent: true, opacity: 0.4 })
  );
  gyroGroup.add(innerMesh);

  // C. Gold & Cyan Concentric Gyroscope Rings (Thick & Glowing)
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(8.2, 0.28, 16, 120),
    new THREE.MeshBasicMaterial({ color: 0xFFA500, wireframe: true })
  );
  gyroGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(10.5, 0.32, 16, 120),
    new THREE.MeshBasicMaterial({ color: 0x00F2FE, wireframe: true })
  );
  gyroGroup.add(ring2);

  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(12.8, 0.24, 16, 120),
    new THREE.MeshBasicMaterial({ color: 0xFFA500, wireframe: true })
  );
  gyroGroup.add(ring3);

  // Particle Field
  const pCount = 200;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount * 3; i++) {
    pPos[i] = (Math.random() - 0.5) * 70;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.18, color: 0x00F2FE, transparent: true, opacity: 0.6 });
  const pSystem = new THREE.Points(pGeo, pMat);
  scene.add(pSystem);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function animateBg() {
    requestAnimationFrame(animateBg);

    coreMesh.rotation.x += 0.005;
    coreMesh.rotation.y += 0.008;

    innerMesh.rotation.x -= 0.007;
    innerMesh.rotation.y -= 0.006;

    ring1.rotation.x += 0.008;
    ring1.rotation.y += 0.005;

    ring2.rotation.y -= 0.007;
    ring2.rotation.z += 0.006;

    ring3.rotation.x -= 0.004;
    ring3.rotation.z -= 0.008;

    gyroGroup.position.x += (mouseX * 2.5 - gyroGroup.position.x) * 0.05;
    gyroGroup.position.y += ((4.5 - mouseY * 1.5) - gyroGroup.position.y) * 0.05;

    pSystem.rotation.y += 0.0006;

    renderer.render(scene, camera);
  }
  animateBg();


  // ===================================================
  // 2. HIGH-RES 3D CYBERNETIC ROBOT HEAD (RIGHT PANEL)
  // ===================================================
  const headCanvas = document.getElementById('robot-head-canvas');
  const headScene = new THREE.Scene();
  const headCam = new THREE.PerspectiveCamera(45, headCanvas.clientWidth / headCanvas.clientHeight, 0.1, 100);
  headCam.position.z = 10;

  const headRenderer = new THREE.WebGLRenderer({ canvas: headCanvas, alpha: true, antialias: true });
  headRenderer.setSize(headCanvas.clientWidth, headCanvas.clientHeight);
  headRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const hLight1 = new THREE.DirectionalLight(0x00F2FE, 3);
  hLight1.position.set(5, 5, 8);
  headScene.add(hLight1);

  const hLight2 = new THREE.DirectionalLight(0xFFA500, 2.5);
  hLight2.position.set(-5, -5, 8);
  headScene.add(hLight2);

  const headAmb = new THREE.AmbientLight(0x111827, 2);
  headScene.add(headAmb);

  const robotGroup = new THREE.Group();
  headScene.add(robotGroup);

  // Materials
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0x223344,
    metalness: 0.92,
    roughness: 0.18,
    wireframe: true
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0B132B,
    metalness: 0.85,
    roughness: 0.3
  });
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x00F2FE });

  // 1. Cranium (Upper Skull)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(2.1, 24, 18), chromeMat);
  skull.position.y = 0.5;
  robotGroup.add(skull);

  // 2. Inner Head Core
  const innerHead = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 12), darkMetalMat);
  innerHead.position.y = 0.5;
  robotGroup.add(innerHead);

  // 3. Jaw & Chin Plate
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.7, 1.6, 6), chromeMat);
  jaw.position.set(0, -1.1, 0.4);
  robotGroup.add(jaw);

  // 4. Glowing Cyan Optical Sensors (Eyes)
  const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), cyanGlowMat);
  eyeLeft.position.set(-0.65, 0.5, 1.85);
  const eyeRight = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), cyanGlowMat);
  eyeRight.position.set(0.65, 0.5, 1.85);
  robotGroup.add(eyeLeft);
  robotGroup.add(eyeRight);

  // 5. Ear / Audio Sensor Modules
  const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12), chromeMat);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-2.2, 0.5, 0);
  const earR = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12), chromeMat);
  earR.rotation.z = Math.PI / 2;
  earR.position.set(2.2, 0.5, 0);
  robotGroup.add(earL);
  robotGroup.add(earR);

  // 6. Delicate X/Y/Z Orbital Rings (Circling the Head smoothly)
  const orbitX = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.04, 8, 80),
    new THREE.MeshBasicMaterial({ color: 0xFFA500 })
  );
  orbitX.rotation.x = Math.PI / 2;
  headScene.add(orbitX);

  const orbitY = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.04, 8, 80),
    new THREE.MeshBasicMaterial({ color: 0x00F2FE })
  );
  orbitY.rotation.y = Math.PI / 2;
  headScene.add(orbitY);

  function animateRobotHead() {
    requestAnimationFrame(animateRobotHead);

    robotGroup.rotation.y = mouseX * 0.7;
    robotGroup.rotation.x = -mouseY * 0.4;

    orbitX.rotation.z += 0.012;
    orbitY.rotation.x -= 0.01;

    document.getElementById('val-axis-x').innerText = Math.round(robotGroup.rotation.x * 57.3) + '°';
    document.getElementById('val-axis-y').innerText = Math.round(robotGroup.rotation.y * 57.3) + '°';

    headRenderer.render(headScene, headCam);
  }
  animateRobotHead();


  // ===================================================
  // 3. ANIMATED DUAL-GRADIENT AUDIO WAVEFORM
  // ===================================================
  const waveCanvas = document.getElementById('waveform-canvas');
  const waveCtx = waveCanvas.getContext('2d');
  let wavePhase = 0;

  function drawWaveform() {
    requestAnimationFrame(drawWaveform);
    wavePhase += 0.05;

    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);

    const bars = 55;
    const barWidth = 4;
    const spacing = 6;
    const centerY = waveCanvas.height / 2;

    for (let i = 0; i < bars; i++) {
      const x = i * (barWidth + spacing) + 10;
      const height = Math.abs(Math.sin(wavePhase + i * 0.18)) * 16 + Math.cos(wavePhase * 0.9 + i * 0.1) * 5 + 3;

      const isAmber = i > 22 && i < 34;
      waveCtx.fillStyle = isAmber ? '#FFA500' : '#00F2FE';
      waveCtx.shadowColor = isAmber ? '#FFA500' : '#00F2FE';
      waveCtx.shadowBlur = 5;

      waveCtx.fillRect(x, centerY - height / 2, barWidth, height);
    }
  }
  drawWaveform();


  // ===================================================
  // 4. STRUCTURED MARKDOWN CHAT INTEGRATION
  // ===================================================
  const chatHistory = [];

  async function sendMessage() {
    const text = spatialInput.value.trim();
    if (!text) return;

    // Render User Row
    const userRow = document.createElement('div');
    userRow.className = 'chat-msg-row user-row';
    userRow.innerHTML = `
      <div class="msg-card-glass">
        <div class="msg-sender-title" style="color: var(--neon-amber);">You</div>
        <div class="msg-body-prose"><p>${escapeHtml(text)}</p></div>
      </div>
      <div class="msg-avatar-user">U</div>
    `;
    chatScroll.appendChild(userRow);
    chatHistory.push({ role: 'user', text });
    spatialInput.value = '';
    chatScroll.scrollTop = chatScroll.scrollHeight;

    // Loading State
    const loadRow = document.createElement('div');
    loadRow.className = 'chat-msg-row assistant-row';
    loadRow.innerHTML = `
      <div class="msg-avatar-ultron">⚡</div>
      <div class="msg-card-glass">
        <div class="msg-sender-title">Hermes // Ultron Spatial Core</div>
        <div class="msg-body-prose">
          <p><span class="pulse-dot-cyan" style="display:inline-block; margin-right:6px;"></span> <em>Ultron Deep Reasoning Matrix sintizatsiya qilmoqda...</em></p>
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
        agentRow.className = 'chat-msg-row assistant-row';

        const formattedHtml = formatStructuredMarkdown(data.response);

        agentRow.innerHTML = `
          <div class="msg-avatar-ultron">⚡</div>
          <div class="msg-card-glass">
            <div class="msg-sender-title">${escapeHtml(data.model || 'Hermes // Gemini 3.6 Flash')} <span style="color:var(--text-dim); font-size:10px; font-weight:normal;">(${data.latency || '0.3s'})</span></div>
            <div class="msg-body-prose">
              ${formattedHtml}
            </div>
          </div>
        `;
        chatScroll.appendChild(agentRow);
        chatScroll.scrollTop = chatScroll.scrollHeight;

        agentRow.querySelectorAll('.copy-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const code = btn.closest('.code-block-container').querySelector('.code-pre-box').innerText;
            navigator.clipboard.writeText(code);
            btn.innerText = 'COPIED! ✓';
            setTimeout(() => (btn.innerText = 'COPY'), 2000);
          });
        });

      } else {
        const errRow = document.createElement('div');
        errRow.className = 'chat-msg-row assistant-row';
        errRow.innerHTML = `
          <div class="msg-avatar-ultron" style="border-color:#EF4444; color:#EF4444;">!</div>
          <div class="msg-card-glass" style="border-color:#EF4444;">
            <div class="msg-sender-title" style="color:#EF4444;">Error</div>
            <div class="msg-body-prose" style="color:#FCA5A5;"><p>${escapeHtml(data.error)}</p></div>
          </div>
        `;
        chatScroll.appendChild(errRow);
      }
    } catch (e) {
      chatScroll.removeChild(loadRow);
      const errRow = document.createElement('div');
      errRow.className = 'chat-msg-row assistant-row';
      errRow.innerHTML = `
        <div class="msg-avatar-ultron" style="border-color:#EF4444; color:#EF4444;">!</div>
        <div class="msg-card-glass" style="border-color:#EF4444;">
          <div class="msg-sender-title" style="color:#EF4444;">Network Error</div>
          <div class="msg-body-prose" style="color:#FCA5A5;"><p>${escapeHtml(e.message)}</p></div>
        </div>
      `;
      chatScroll.appendChild(errRow);
    }
  }

  btnSpatialSend.addEventListener('click', sendMessage);
  spatialInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatStructuredMarkdown(rawText) {
    if (window.marked) {
      let html = marked.parse(rawText);
      html = html.replace(/<pre><code(?:\s+class="language-([^"]*)")?>([\s\S]*?)<\/code><\/pre>/gi, (match, lang, code) => {
        return `<div class="code-block-container">
          <div class="code-header-bar">
            <span>${(lang || 'CODE').toUpperCase()}</span>
            <button class="copy-btn">COPY</button>
          </div>
          <pre class="code-pre-box"><code>${code}</code></pre>
        </div>`;
      });
      return html;
    }

    let t = escapeHtml(rawText);
    t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\*(.*?)\*/g, '<em>$1</em>');
    t = t.replace(/\n/g, '<br/>');
    return t;
  }

});
