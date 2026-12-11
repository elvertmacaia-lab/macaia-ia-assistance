'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const safeRead = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { alert('Não foi possível guardar os dados neste dispositivo.'); return false; } };
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DEFAULT_PROFILE = { name: 'Utilizador', avatar: '', memory: '' };
  let currentUser = safeRead('macaia_user', null);
  let profile = safeRead('macaia_profile', DEFAULT_PROFILE);
  if (!profile || typeof profile !== 'object') profile = { ...DEFAULT_PROFILE };

  const authModal = $('auth-modal'), app = $('app'), authForm = $('auth-form');
  const profileModal = $('profile-modal'), profileForm = $('profile-form');
  const messages = $('messages-list'), chatForm = $('chat-form'), chatInput = $('chat-input');
  const ownerEmail = 'master@macaia.ai';

  function syncProfile() {
    $('sidebar-username').textContent = profile.name || 'Utilizador';
    $('profile-name-input').value = profile.name || '';
    $('profile-memory-textarea').value = profile.memory || '';
    const avatarMarkup = profile.avatar ? `<img alt="Fotografia do perfil" src="${profile.avatar}">` : escapeHTML((profile.name || 'U').charAt(0).toUpperCase());
    $('sidebar-avatar').innerHTML = avatarMarkup;
    $('profile-avatar-preview').innerHTML = profile.avatar ? `<img alt="Pré-visualização da fotografia" src="${profile.avatar}">` : '👤';
    $('user-info').textContent = currentUser ? `${currentUser.name} · ${currentUser.email}` : '';
  }
  function setAuthState() {
    const logged = Boolean(currentUser);
    authModal.classList.toggle('hidden', logged);
    app.classList.toggle('hidden', !logged);
    if (logged) {
      // Isto é apenas um painel demonstrativo local, nunca uma fronteira de segurança.
      $('master-nav-btn').classList.toggle('hidden', currentUser.email.toLowerCase() !== ownerEmail);
      syncProfile();
    }
  }
  authForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('auth-name').value.trim();
    const email = $('auth-email').value.trim().toLowerCase();
    const password = $('auth-password').value;
    if (!name || !email || password.length < 4) return alert('Preenche o nome, um e-mail válido e uma palavra-passe com pelo menos 4 caracteres.');
    // A palavra-passe não é enviada nem validada por servidor. Não usar para contas reais.
    currentUser = { name, email };
    profile.name = name;
    safeWrite('macaia_user', currentUser); safeWrite('macaia_profile', profile);
    setAuthState();
  });
  $('logout-btn').addEventListener('click', () => { currentUser = null; localStorage.removeItem('macaia_user'); setAuthState(); });

  $('sidebar-profile-btn').addEventListener('click', () => { syncProfile(); profileModal.classList.remove('hidden'); });
  $('close-profile-btn').addEventListener('click', () => profileModal.classList.add('hidden'));
  profileForm.addEventListener('submit', (event) => {
    event.preventDefault();
    profile.name = $('profile-name-input').value.trim() || 'Utilizador';
    profile.memory = $('profile-memory-textarea').value.trim();
    if (currentUser) { currentUser.name = profile.name; safeWrite('macaia_user', currentUser); }
    safeWrite('macaia_profile', profile); syncProfile(); profileModal.classList.add('hidden');
  });
  $('profile-avatar-input').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return alert('Escolhe um ficheiro de imagem.');
    if (file.size > 5 * 1024 * 1024) return alert('A imagem deve ter menos de 5 MB.');
    const reader = new FileReader();
    reader.onerror = () => alert('Não foi possível ler a imagem.');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => alert('Imagem inválida.');
      img.onload = () => {
        const scale = Math.min(1, 256 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(img.width * scale)); canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        profile.avatar = canvas.toDataURL('image/jpeg', .78); syncProfile();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  document.querySelectorAll('.nav-btn[data-target]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn[data-target]').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    button.classList.add('active'); $(button.dataset.target).classList.add('active');
    $('panel-title').textContent = button.textContent.trim();
    if (button.dataset.target === 'updates-panel') loadUpdates();
  }));

  function networkStatus() {
    const online = navigator.onLine;
    $('connection-status').textContent = online ? 'Ligação disponível' : 'Offline';
    $('connection-status').classList.toggle('offline', !online);
  }
  window.addEventListener('online', networkStatus); window.addEventListener('offline', networkStatus); networkStatus();

  function addMessage(text, sender) {
    const node = document.createElement('div'); node.className = `message ${sender}`; node.textContent = text;
    messages.appendChild(node); messages.scrollTop = messages.scrollHeight; return node;
  }
  async function searchWikipedia(query) {
    if (!navigator.onLine) return '';
    const url = `https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Pesquisa indisponível');
    const data = await response.json();
    const first = data?.query?.search?.[0];
    return first ? `${first.snippet.replace(/<[^>]*>/g, '')} (Fonte: https://pt.wikipedia.org/wiki/${encodeURIComponent(first.title.replace(/ /g, '_'))})` : '';
  }
  function localAnswer(question, context) {
    const q = question.toLowerCase();
    if (/^(olá|ola|bom dia|boa tarde|boa noite)\b/.test(q)) return `Olá, ${profile.name}! Como posso ajudar?`;
    if (/(quem és|quem e|o que és|o que e)/.test(q)) return 'Sou a MACAIA IA ASSISTANCE, uma demonstração de assistente digital. Nesta versão, as respostas são simples e a pesquisa pode consultar a Wikipédia.';
    if (/(matemática|matematica|calcular|equação|equacao)/.test(q)) return 'Posso ajudar a resolver o exercício. Envia o enunciado completo e os valores; explicarei o método passo a passo. Esta versão ainda não tem um modelo de linguagem avançado integrado.';
    if (context) return `Encontrei este resumo introdutório: ${context}\n\nNota: a pesquisa foi feita na Wikipédia e pode não cobrir toda a pergunta.`;
    return `Recebi a tua pergunta: “${question}”. Esta versão ainda não tem um modelo de IA generativa ligado. Posso ajudar com pesquisa introdutória quando houver internet; para respostas avançadas será necessário integrar um serviço de IA compatível.`;
  }
  chatForm.addEventListener('submit', async (event) => {
    event.preventDefault(); const question = chatInput.value.trim(); if (!question) return;
    addMessage(question, 'user'); chatInput.value = '';
    const pending = addMessage('A pesquisar…', 'ai');
    try { let context = ''; try { context = await searchWikipedia(question); } catch { /* serviço externo indisponível */ }
      pending.textContent = localAnswer(question, context);
    } catch { pending.textContent = 'Não foi possível processar a pergunta. Tenta novamente.'; }
    messages.scrollTop = messages.scrollHeight;
  });

  $('generate-image-btn').addEventListener('click', () => {
    const prompt = $('media-prompt').value.trim(); const output = $('media-output');
    if (!prompt) return alert('Escreve uma descrição para a imagem.');
    if (!navigator.onLine) { output.textContent = 'A geração de imagens requer ligação à internet.'; return; }
    output.textContent = 'A pedir a imagem ao serviço externo…';
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;
    const image = new Image(); image.alt = 'Imagem gerada a partir da descrição'; image.onload = () => { output.replaceChildren(document.createTextNode('Imagem recebida. '), image); };
    image.onerror = () => { output.textContent = 'O serviço de imagens não respondeu. Tenta novamente mais tarde.'; };
    image.src = url;
  });
  $('generate-video-btn').addEventListener('click', () => {
    const prompt = $('media-prompt').value.trim(); if (!prompt) return alert('Escreve um tema para a narração.');
    if (!('speechSynthesis' in window)) return alert('A narração por voz não é suportada neste navegador.');
    window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(`Explicação introdutória sobre ${prompt}. Esta é uma narração de texto, não um vídeo.`);
    utterance.lang = 'pt-PT'; window.speechSynthesis.speak(utterance);
    $('media-output').textContent = 'Narração iniciada. Esta função não cria um ficheiro de vídeo.';
  });

  async function loadUpdates() {
    const list = $('updates-list'); list.textContent = 'A carregar atualizações…';
    try { const response = await fetch('./updates.json', { cache: 'no-store' }); if (!response.ok) throw new Error('Falha');
      const updates = await response.json(); list.replaceChildren();
      updates.forEach(update => { const item = document.createElement('article'); item.className = 'update-item';
        const title = document.createElement('strong'); title.textContent = `Versão ${update.version} — ${update.title}`;
        const date = document.createElement('p'); date.className = 'muted small'; date.textContent = update.date;
        const description = document.createElement('p'); description.textContent = update.description;
        item.append(title, date, description); list.appendChild(item);
      });
    } catch { list.textContent = 'Não foi possível carregar as atualizações. Abre a aplicação através de um alojamento web.'; }
  }

  setAuthState();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Service Worker:', error)));
  }
})();
