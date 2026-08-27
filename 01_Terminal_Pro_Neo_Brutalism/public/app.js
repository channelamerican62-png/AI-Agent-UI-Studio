/* ===================================================
   OPENCLAW // TERMINAL-PRO ENGINE
   Attachments Vault, Multimodal Uploads & Clean UX
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const terminalBody = document.getElementById('terminal-body');
  const chatStream = document.getElementById('chat-stream');
  const promptInput = document.getElementById('prompt-input');
  const btnExecute = document.getElementById('btn-execute');
  const telemetryLat = document.getElementById('telemetry-lat');
  const tagLayout = document.getElementById('tag-layout-status');

  const btnToggleLeft = document.getElementById('btn-toggle-left');
  const btnToggleRight = document.getElementById('btn-toggle-right');
  const btnFocusChat = document.getElementById('btn-focus-chat');

  const btnAttach = document.getElementById('btn-attach');
  const fileInputHidden = document.getElementById('file-input-hidden');
  const stagedTray = document.getElementById('staged-tray');
  const vaultFileList = document.getElementById('vault-file-list');
  const btnVaultUpload = document.getElementById('btn-vault-upload');

  let isLeftOpen = true;
  let isRightOpen = true;

  // Staged files waiting to be sent with next message
  let stagedAttachments = [];

  // 1. LAYOUT TOGGLES
  function updateLayoutClasses() {
    terminalBody.classList.remove('collapse-left', 'collapse-right', 'collapse-both');
    
    if (!isLeftOpen && !isRightOpen) {
      terminalBody.classList.add('collapse-both');
      tagLayout.innerText = 'LAYOUT: ⛶ FULL CHAT CINEMA MODE (100% WIDTH)';
      btnFocusChat.innerText = '◫ [RESTORE PANELS]';
    } else if (!isLeftOpen) {
      terminalBody.classList.add('collapse-left');
      tagLayout.innerText = 'LAYOUT: WIDE CHAT + DIFF MODE';
      btnFocusChat.innerText = '⛶ [MAX CHAT]';
    } else if (!isRightOpen) {
      terminalBody.classList.add('collapse-right');
      tagLayout.innerText = 'LAYOUT: WIDE CHAT + VAULT MODE';
      btnFocusChat.innerText = '⛶ [MAX CHAT]';
    } else {
      tagLayout.innerText = 'LAYOUT: 3-PANEL DEV MODE';
      btnFocusChat.innerText = '⛶ [MAX CHAT]';
    }

    btnToggleLeft.classList.toggle('active', isLeftOpen);
    btnToggleLeft.innerHTML = isLeftOpen ? '<span class="toggle-icon">◀</span> [📂 VAULT & SUBAGENTS]' : '<span class="toggle-icon">▶</span> [📂 VAULT & SUBAGENTS]';

    btnToggleRight.classList.toggle('active', isRightOpen);
    btnToggleRight.innerHTML = isRightOpen ? '[DIFF & TELEMETRY] <span class="toggle-icon">▶</span>' : '[DIFF & TELEMETRY] <span class="toggle-icon">◀</span>';
  }

  btnToggleLeft.addEventListener('click', () => { isLeftOpen = !isLeftOpen; updateLayoutClasses(); });
  btnToggleRight.addEventListener('click', () => { isRightOpen = !isRightOpen; updateLayoutClasses(); });
  btnFocusChat.addEventListener('click', () => {
    if (!isLeftOpen && !isRightOpen) {
      isLeftOpen = true; isRightOpen = true;
    } else {
      isLeftOpen = false; isRightOpen = false;
    }
    updateLayoutClasses();
  });

  // 2. LOAD ATTACHMENTS VAULT
  async function loadVault() {
    try {
      const res = await fetch('/api/files');
      const data = await res.json();
      if (data.success && data.files.length > 0) {
        renderVaultList(data.files);
      }
    } catch (e) {
      console.log('Vault load err:', e.message);
    }
  }

  function renderVaultList(files) {
    vaultFileList.innerHTML = '';
    files.forEach(file => {
      const item = document.createElement('div');
      item.className = 'vault-item';
      
      const isImg = file.mimeType.startsWith('image/');
      const iconOrImg = isImg 
        ? `<img src="${file.url}" class="vault-thumb" />`
        : `<div class="vault-thumb">📄</div>`;

      item.innerHTML = `
        ${iconOrImg}
        <div class="vault-info">
          <div class="vault-name" title="${file.originalName}">${file.originalName}</div>
          <div class="vault-meta">${formatFileSize(file.size)}</div>
        </div>
        <button class="vault-add-btn" title="Add to current chat message">➕ ADD</button>
      `;

      item.querySelector('.vault-add-btn').addEventListener('click', () => {
        addFileToStaged({
          fileName: file.originalName,
          mimeType: file.mimeType,
          url: file.url,
          base64: null // will be fetched or referenced
        });
      });

      vaultFileList.appendChild(item);
    });
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  // 3. FILE UPLOAD HANDLER
  btnAttach.addEventListener('click', () => fileInputHidden.click());
  btnVaultUpload.addEventListener('click', () => fileInputHidden.click());

  fileInputHidden.addEventListener('change', (e) => {
    handleFiles(e.target.files);
    fileInputHidden.value = '';
  });

  // Drag and drop onto chat
  chatStream.addEventListener('dragover', (e) => {
    e.preventDefault();
    chatStream.style.border = '2px dashed var(--accent-green)';
  });
  chatStream.addEventListener('dragleave', () => {
    chatStream.style.border = 'none';
  });
  chatStream.addEventListener('drop', (e) => {
    e.preventDefault();
    chatStream.style.border = 'none';
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  });

  async function handleFiles(files) {
    for (const file of Array.from(files)) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target.result;
        
        // Add to staged tray immediately
        addFileToStaged({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64,
          url: URL.createObjectURL(file)
        });

        // Upload to server vault
        try {
          const upRes = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: file.name,
              mimeType: file.type,
              size: file.size,
              base64
            })
          });
          const upData = await upRes.json();
          if (upData.success) {
            loadVault(); // refresh vault sidebar
          }
        } catch (err) {
          console.log('Upload error:', err.message);
        }
      };
      reader.readAsDataURL(file);
    }
  }

  function addFileToStaged(fileObj) {
    stagedAttachments.push(fileObj);
    renderStagedTray();
    promptInput.focus();
  }

  function renderStagedTray() {
    if (stagedAttachments.length === 0) {
      stagedTray.classList.add('hidden');
      stagedTray.innerHTML = '';
      return;
    }

    stagedTray.classList.remove('hidden');
    stagedTray.innerHTML = '';

    stagedAttachments.forEach((att, idx) => {
      const chip = document.createElement('div');
      chip.className = 'staged-chip';
      const isImg = att.mimeType.startsWith('image/');
      chip.innerHTML = `
        <span>${isImg ? '🖼️' : '📄'}</span>
        <span>${att.fileName}</span>
        <button class="staged-remove-btn" title="Remove">×</button>
      `;
      chip.querySelector('.staged-remove-btn').addEventListener('click', () => {
        stagedAttachments.splice(idx, 1);
        renderStagedTray();
      });
      stagedTray.appendChild(chip);
    });
  }

  // 4. FLAGS & PALETTES
  const flags = { fix: true, search: false };
  const chatHistory = [];

  document.getElementById('flag-fix').addEventListener('click', function() {
    flags.fix = !flags.fix; this.classList.toggle('active', flags.fix);
  });
  document.getElementById('flag-search').addEventListener('click', function() {
    flags.search = !flags.search; this.classList.toggle('active', flags.search);
  });

  const swatches = document.querySelectorAll('.swatch-btn');
  swatches.forEach(btn => {
    btn.addEventListener('click', () => {
      swatches.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const color = btn.getAttribute('data-color');
      const map = { green: '#00FF66', yellow: '#FFE600', white: '#FFFFFF', red: '#FF4D4D' };
      document.documentElement.style.setProperty('--accent-primary', map[color] || '#00FF66');
      document.documentElement.style.setProperty('--accent-green', map[color] || '#00FF66');
    });
  });

  // 5. SEND MESSAGE & MULTIMODAL PROMPT
  async function sendMessage() {
    const text = promptInput.value.trim();
    if (!text && stagedAttachments.length === 0) return;

    // Attachments copy
    const sentAttachments = [...stagedAttachments];
    stagedAttachments = [];
    renderStagedTray();

    // Render User Message
    const userBlock = document.createElement('div');
    userBlock.className = 'chat-msg-block user-msg';

    let attHtml = '';
    if (sentAttachments.length > 0) {
      attHtml = '<div class="chat-attachment-preview">';
      sentAttachments.forEach(att => {
        if (att.mimeType.startsWith('image/')) {
          attHtml += `<img src="${att.base64 || att.url}" class="chat-attachment-img" title="${att.fileName}" />`;
        } else {
          attHtml += `<div class="staged-chip" style="margin-bottom:4px;">📄 ${att.fileName}</div>`;
        }
      });
      attHtml += '</div>';
    }

    userBlock.innerHTML = `
      <div class="msg-avatar-tag" style="background: var(--accent-yellow); color: #000;">U</div>
      <div class="msg-content-area">
        <div class="raw-text-box" style="border-color: var(--accent-yellow);">
          ${attHtml}
          <p>${escapeHtml(text || 'Ushbu rasm/faylni tahlil qilib ber.')}</p>
        </div>
      </div>
    `;
    chatStream.appendChild(userBlock);
    chatHistory.push({ role: 'user', text: text || 'Fayl yuborildi' });
    promptInput.value = '';
    chatStream.scrollTop = chatStream.scrollHeight;

    // Loading State
    const loadingBlock = document.createElement('div');
    loadingBlock.className = 'chat-msg-block agent-msg';
    loadingBlock.innerHTML = `
      <div class="msg-avatar-tag">A</div>
      <div class="msg-content-area">
        <div class="tool-exec-row">
          <span class="tool-tag">[STREAM]</span>
          <span class="tool-cmd">&gt;&gt; OpenClaw Multimodal Engine Processing...</span>
          <span class="tool-exit">[WAIT]</span>
        </div>
      </div>
    `;
    chatStream.appendChild(loadingBlock);
    chatStream.scrollTop = chatStream.scrollHeight;

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatHistory,
          flags,
          attachments: sentAttachments
        })
      });
      const data = await resp.json();
      chatStream.removeChild(loadingBlock);

      if (data.success) {
        telemetryLat.innerText = data.latency || '0.4s';
        chatHistory.push({ role: 'model', text: data.response });

        const agentBlock = document.createElement('div');
        agentBlock.className = 'chat-msg-block agent-msg';

        let toolHtml = '';
        if (data.tool) {
          toolHtml = `
            <div class="tool-exec-row">
              <span class="tool-tag">[TOOL_EXEC]</span>
              <span class="tool-cmd">&gt;&gt; ${escapeHtml(data.tool.name)}(&quot;${escapeHtml(data.tool.target)}&quot;) -&gt; ${escapeHtml(data.tool.result)}</span>
              <span class="tool-exit">[EXIT ${data.tool.exitCode}]</span>
            </div>
          `;
        }

        const treeLines = (data.reasoning || [])
          .map((line, idx) => {
            const prefix = idx === 0 ? '' : idx === (data.reasoning.length - 1) ? '└── ' : '├── ';
            return `<div class="tree-line">${prefix}${escapeHtml(line)}</div>`;
          })
          .join('');

        agentBlock.innerHTML = `
          <div class="msg-avatar-tag">A</div>
          <div class="msg-content-area">
            <div class="raw-text-box">
              <p>${formatMarkdown(data.response)}</p>
            </div>

            <!-- COMPACT INLINE CHIP -->
            <div class="inline-smart-chip" onclick="this.classList.toggle('expanded')">
              <div class="chip-header">
                <span class="chip-icon">🧠</span>
                <span class="chip-summary">[ REASONING // STEP 1..${data.reasoning.length} (${data.latency}) · OpenClaw 🦞 ]</span>
                <span class="chip-arrow">▼</span>
              </div>
              <div class="chip-details">
                ${treeLines}
              </div>
            </div>

            ${toolHtml}
          </div>
        `;

        chatStream.appendChild(agentBlock);
        chatStream.scrollTop = chatStream.scrollHeight;

        // Attach copy listeners to generated code
        agentBlock.querySelectorAll('.copy-code-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const code = btn.nextElementSibling.innerText;
            navigator.clipboard.writeText(code);
            btn.innerText = 'COPIED! ✓';
            setTimeout(() => (btn.innerText = 'COPY'), 2000);
          });
        });

      } else {
        const errBlock = document.createElement('div');
        errBlock.className = 'chat-msg-block agent-msg';
        errBlock.innerHTML = `
          <div class="msg-avatar-tag" style="background: var(--accent-red); color: #000;">!</div>
          <div class="msg-content-area">
            <div class="raw-text-box" style="border-color: var(--accent-red); color: var(--accent-red);">
              <p><strong>[ERROR]:</strong> ${escapeHtml(data.error || 'Xatolik yuz berdi.')}</p>
            </div>
          </div>
        `;
        chatStream.appendChild(errBlock);
      }
    } catch (err) {
      chatStream.removeChild(loadingBlock);
      const errBlock = document.createElement('div');
      errBlock.className = 'chat-msg-block agent-msg';
      errBlock.innerHTML = `
        <div class="msg-avatar-tag" style="background: var(--accent-red); color: #000;">!</div>
        <div class="msg-content-area">
          <div class="raw-text-box" style="border-color: var(--accent-red); color: var(--accent-red);">
            <p><strong>[NETWORK ERROR]:</strong> ${escapeHtml(err.message)}</p>
          </div>
        </div>
      `;
      chatStream.appendChild(errBlock);
    }
  }

  btnExecute.addEventListener('click', sendMessage);
  promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  // Hotkeys
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault(); isLeftOpen = !isLeftOpen; updateLayoutClasses();
    } else if (e.ctrlKey && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault(); isRightOpen = !isRightOpen; updateLayoutClasses();
    } else if (e.ctrlKey && (e.key === 'm' || e.key === 'M')) {
      e.preventDefault(); btnFocusChat.click();
    } else if (e.ctrlKey && e.key === 'k') {
      e.preventDefault(); promptInput.focus(); promptInput.value = '/search ';
    }
  });

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatMarkdown(text) {
    let t = escapeHtml(text);
    // Replace code blocks with Copy button wrapper
    t = t.replace(/```([a-zA-Z]*)\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<div class="code-block-wrapper">
        <button class="copy-code-btn">COPY</button>
        <pre><code style="background:#141414; display:block; padding:12px; border:1px solid #000; overflow-x:auto;">${code}</code></pre>
      </div>`;
    });
    t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\*(.*?)\*/g, '<em>$1</em>');
    t = t.replace(/`([^`]+)`/g, '<code style="background:#2a2a2a; padding:2px 4px; border:1px solid #000;">$1</code>');
    t = t.replace(/\n/g, '<br/>');
    return t;
  }

  // Initial Vault Load
  loadVault();

});
