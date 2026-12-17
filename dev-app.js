/**
 * HankStudio Developer Console — Home, Products, Web Tools, About + Custom Logo, MB Size & File Upload
 */
(() => {
  const AUTH_HASH = 'eefcf4e1f23e23a31d4a097353ad312223c964b8505a859d6c441ba26cd74413';
  const SESSION_KEY = 'hs_dev_session';
  const DRAFT_KEY = 'hs_dev_draft_data';
  const GH_CONFIG_KEY = 'hs_dev_gh_config';

  const DEFAULT_GH = { owner: 'HankStuidocom', repo: 'HankStudio', branch: 'main', token: '', workerUrl: '', uploadSecret: '' };
  const LIVE_DATA_URL = 'https://hankstuidocom.github.io/HankStudio/data/studio-data.json';

  const FALLBACK_DATA = {
    studio: {
      name: 'HankStudio',
      tagline: 'Independent Software Studio',
      email: 'contact@hankstudio.dev',
      githubUrl: 'https://github.com/HankStuidocom',
      youtubeUrl: '',
      discordUrl: ''
    },
    home: {
      badge: 'Independent Software Studio',
      titlePrefix: 'Hank',
      titleAccent: 'Studio.',
      primaryBtn: 'Explore Products',
      secondaryBtn: 'Try Web Tools',
      featuredHeading: 'Our Featured Products',
      webToolsHeading: 'Web Tools',
      toolsIllustration: 'images/image_1.png',
      promoTitle: 'Build Smarter with HankStudio',
      promoText: 'Innovative software & useful tools for everyone.',
      promoBtn: 'Explore Now',
      newsletterTitle: 'Stay Updated',
      newsletterSubtitle: 'Get updates on new releases, features and more.',
      customBlocks: []
    },
    about: {
      heading: 'About HankStudio',
      founderName: 'Santhosh Kumar K',
      founderInitials: 'SK',
      founderRole: 'Founder & Independent Developer · HankStudio',
      badge1: 'B.Com (General)',
      badge2: 'Pursuing MBA',
      missionTitle: 'Built for Reliability, Speed & Everyday Clarity',
      bio1: 'Having completed a B.Com (General) and currently pursuing an MBA, I combine structured business thinking with focused software engineering to build tools that solve real workflows without unnecessary complexity.',
      bio2: 'Every HankStudio release—from GroceryMom and AttendEase to Velxora PDF Editor and our browser utilities—is held to strict software quality standards: lightweight installers, clean architecture, responsive performance, and dependable offline-first privacy.',
      principles: [
        { title: 'Lightweight by Design', description: 'Zero bloat, fast startup times, and clean interfaces focused on what matters.' },
        { title: 'Privacy & Local Control', description: 'Your files and data stay on your device whenever possible—no forced cloud lock-in.' },
        { title: 'Consistent Craft', description: 'Thoughtful typography, keyboard-friendly workflows, and dependable releases.' }
      ],
      stats: [
        { value: '4', title: 'Core Software Products', subtitle: 'Across Android, Windows, and Web' },
        { value: '8+', title: 'Web Tools & Utilities', subtitle: 'Zero sign-up, instant browser execution' },
        { value: '2026', title: 'Active Release Cycle', subtitle: 'Regular updates driven by user feedback' }
      ]
    },
    products: [
      { id: 'grocerymom', name: 'GroceryMom', version: 'v2.5', sizeMb: '14.2 MB', logoUrl: '', description: 'Smart grocery and budget management app.', platforms: ['android', 'web'], icon: 'shopping-cart', downloadUrl: 'https://github.com/HankStuidocom/GroceryMom', launchUrl: 'downloads.html', status: 'Active' },
      { id: 'attendease', name: 'AttendEase', version: 'v8.5', sizeMb: '11.8 MB', logoUrl: '', description: 'Student attendance tracker and safe bunk calculator with cloud sync.', platforms: ['android', 'web'], icon: 'calendar-check', downloadUrl: 'https://github.com/HankStuidocom/AttendEase-v8.5', launchUrl: 'downloads.html', status: 'Active' },
      { id: 'velxora', name: 'Velxora PDF Editor', version: 'v1.2', sizeMb: '18.5 MB', logoUrl: '', description: 'Fast, open-source PDF editor built for local document workflows.', platforms: ['desktop', 'web'], icon: 'file-text', downloadUrl: 'https://github.com/HankStuidocom/VELXORA-Open-PDF-Editor', launchUrl: 'downloads.html', status: 'Active' },
      { id: 'form-review', name: 'Form Review Tool', version: 'v1.0', sizeMb: '2.4 MB', logoUrl: '', description: 'Clean form inspection and validation utility for web builders.', platforms: ['web'], icon: 'clipboard-check', downloadUrl: 'downloads.html', launchUrl: 'downloads.html', status: 'Active' }
    ],
    downloads: [],
    freeTools: [
      { id: 'pdf-merge', name: 'PDF Merge', description: 'Combine multiple PDFs locally.', category: 'PDF', icon: 'files', logoUrl: '', sizeMb: '', url: '' },
      { id: 'image-compressor', name: 'Image Compressor', description: 'Shrink PNG, JPEG & WebP files in browser.', category: 'Image', icon: 'minimize-2', logoUrl: '', sizeMb: '', url: '' },
      { id: 'text-counter', name: 'Text Counter', description: 'Count characters, lines, and words.', category: 'Text', icon: 'type', logoUrl: '', sizeMb: '', url: '' },
      { id: 'calculator', name: 'Calculator', description: 'Fast expression evaluator.', category: 'Utility', icon: 'calculator', logoUrl: '', sizeMb: '', url: '' },
      { id: 'image-converter', name: 'Image Converter', description: 'Convert between WebP, JPEG, and PNG.', category: 'Image', icon: 'image', logoUrl: '', sizeMb: '', url: '' },
      { id: 'json-formatter', name: 'JSON Formatter', description: 'Format, minify, and validate JSON.', category: 'Developer', icon: 'braces', logoUrl: '', sizeMb: '', url: '' },
      { id: 'pdf-to-jpg', name: 'PDF to JPG', description: 'Export PDF pages to images.', category: 'PDF', icon: 'file-image', logoUrl: '', sizeMb: '', url: '' },
      { id: 'word-counter', name: 'Word Counter', description: 'Live word & reading-time estimator.', category: 'Text', icon: 'align-left', logoUrl: '', sizeMb: '', url: '' }
    ]
  };

  let state = {
    tab: 'home',
    data: loadDraft(),
    gh: loadGhConfig()
  };

  /* -------------------- Helpers -------------------- */
  async function sha256Hex(str) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatMb(bytes) {
    const mb = bytes / (1024 * 1024);
    return mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function toast(msg, type = 'info') {
    const box = document.getElementById('dev-toast-container');
    if (!box) return;
    const el = document.createElement('div');
    const dotColor = type === 'success' ? 'bg-badge-text' : type === 'error' ? 'bg-red-400' : 'bg-accent';
    el.className = 'pointer-events-auto flex items-center gap-2.5 bg-surface-elevated border border-border text-on-surface px-4 py-2.5 rounded-lg text-xs shadow-xl';
    el.innerHTML = `<span class="w-2 h-2 rounded-full ${dotColor}"></span><span>${esc(msg)}</span>`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!parsed.home) parsed.home = structuredClone(FALLBACK_DATA.home);
        if (!parsed.about) parsed.about = structuredClone(FALLBACK_DATA.about);
        if (!Array.isArray(parsed.about.principles)) parsed.about.principles = structuredClone(FALLBACK_DATA.about.principles);
        if (!Array.isArray(parsed.about.stats)) parsed.about.stats = structuredClone(FALLBACK_DATA.about.stats);
        return parsed;
      }
    } catch {}
    return structuredClone(FALLBACK_DATA);
  }

  function saveDraft() {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state.data));
  }

  function loadGhConfig() {
    try {
      const raw = localStorage.getItem(GH_CONFIG_KEY);
      if (raw) return { ...DEFAULT_GH, ...JSON.parse(raw) };
    } catch {}
    return { ...DEFAULT_GH };
  }

  function saveGhConfig(cfg) {
    state.gh = { ...DEFAULT_GH, ...cfg };
    localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(state.gh));
    updateGhPill();
  }

  function updateGhPill() {
    const pill = document.getElementById('gh-status-pill');
    if (!pill) return;
    if (state.gh.token) {
      pill.textContent = 'GitHub Connected';
      pill.className = 'text-[11px] font-mono px-2 py-0.5 rounded-full bg-badge-surface border border-badge-border text-badge-text';
    } else {
      pill.textContent = 'Local Draft';
      pill.className = 'text-[11px] font-mono px-2 py-0.5 rounded-full bg-surface-elevated border border-border text-on-surface-secondary';
    }
  }

  const ICON_SVGS = {
    'shopping-cart': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    'calendar-check': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'clipboard-check': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    'box': '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    'package': '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    'wrench': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    'calculator': '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
    'code': '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    'braces': '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    'image': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    'minimize-2': '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/>',
    'type': '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
    'align-left': '<line x1="21" x2="3" y1="6" y2="6"/><line x1="15" x2="3" y1="12" y2="12"/><line x1="17" x2="3" y1="18" y2="18"/>',
    'files': '<path d="M20 7h-3a2 2 0 0 1-2-2V2"/><path d="M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z"/><path d="M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8"/>',
    'file-image': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><circle cx="10" cy="12" r="2"/><path d="m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22"/>',
    'smartphone': '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    'monitor': '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    'rocket': '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
    'sparkles': '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    'shield': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    'zap': '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    'database': '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    'cricket-bat': '<path d="M19 3l2 2-3.5 3.5-2-2L19 3z"/><path d="M15.5 6.5l2 2-8.5 8.5a2 2 0 0 1-2.83 0l-1.17-1.17a2 2 0 0 1 0-2.83L15.5 6.5z"/><circle cx="18" cy="18" r="2.5"/>',
    'attendance': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>'
  };

  function inlineSvg(iconName, cls = 'w-4 h-4') {
    const inner = ICON_SVGS[iconName] || ICON_SVGS.box;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${inner}</svg>`;
  }

  function renderItemThumb(logoUrl, iconName) {
    if (logoUrl && (logoUrl.startsWith('http') || logoUrl.startsWith('data:') || logoUrl.startsWith('uploads/') || logoUrl.startsWith('images/'))) {
      return `<img src="${esc(logoUrl)}" alt="" class="w-10 h-10 rounded-lg object-cover border border-border shrink-0 bg-canvas" />`;
    }
    return `<div class="w-10 h-10 rounded-lg bg-accent-tint border border-accent-border flex items-center justify-center text-accent-hover shrink-0">${inlineSvg(iconName || 'box', 'w-4 h-4')}</div>`;
  }

  /* -------------------- GitHub API -------------------- */
  function toBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  async function ghRequest(path, options = {}) {
    const { owner, repo, token } = state.gh;
    const url = `https://api.github.com/repos/${owner}/${repo}/${path}`;
    const headers = {
      Accept: 'application/vnd.github+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };
    const res = await fetch(url, { cache: 'no-store', ...options, headers });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.message || `GitHub API error (${res.status})`);
    return json;
  }

  async function syncFromLive() {
    try {
      const res = await fetch(`${LIVE_DATA_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
      saveDraft();
      render();
      toast('Synced latest data from live HankStudio', 'success');
    } catch (err) {
      toast(`Sync failed: ${err.message}`, 'error');
    }
  }

  async function publishToGitHub() {
    if (!state.gh.token) {
      toast('Enter your GitHub Token to publish live to HankStudio', 'info');
      openGhModal(true);
      return;
    }
    const pubBtn = document.getElementById('publish-btn');
    const origHtml = pubBtn ? pubBtn.innerHTML : '';
    if (pubBtn) {
      pubBtn.disabled = true;
      pubBtn.innerHTML = '<span>Publishing...</span>';
    }
    try {
      const path = 'data/studio-data.json';
      const getLatestSha = async () => {
        try {
          const existing = await ghRequest(`contents/${path}?ref=${state.gh.branch}&t=${Date.now()}`);
          return existing.sha;
        } catch {
          return undefined;
        }
      };

      const putFile = async (sha) => ghRequest(`contents/${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Update HankStudio via Developer Console',
          content: toBase64Utf8(JSON.stringify(state.data, null, 2)),
          branch: state.gh.branch,
          ...(sha ? { sha } : {})
        })
      });

      let sha = await getLatestSha();
      let result;
      try {
        result = await putFile(sha);
      } catch (firstErr) {
        const msg = String(firstErr.message || '');
        const shaMatch = msg.match(/does not match ([0-9a-f]{40})/i);
        if (shaMatch) {
          result = await putFile(shaMatch[1]);
        } else if (msg.includes('does not match')) {
          sha = await getLatestSha();
          result = await putFile(sha);
        } else {
          throw firstErr;
        }
      }
      state.lastPublishSha = result?.commit?.sha ? result.commit.sha.slice(0, 7) : 'pushed';
      render();
      toast(`Published live (${state.lastPublishSha})! Site updates in ~30s.`, 'success');
    } catch (err) {
      toast(`Publish failed: ${err.message}`, 'error');
    } finally {
      if (pubBtn) {
        pubBtn.disabled = false;
        pubBtn.innerHTML = origHtml;
        if (window.lucide) lucide.createIcons();
      }
    }
  }

  async function uploadFileToGitHub(file, folder = 'uploads') {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${folder}/${safeName}`;
    const buf = await file.arrayBuffer();
    let sha;
    try {
      const existing = await ghRequest(`contents/${path}?ref=${state.gh.branch}`);
      sha = existing.sha;
    } catch {}

    await ghRequest(`contents/${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Upload ${safeName} via HankStudio Developer`,
        content: arrayBufferToBase64(buf),
        branch: state.gh.branch,
        ...(sha ? { sha } : {})
      })
    });
    return path;
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* -------------------- Auth Gate -------------------- */
  function initAuth() {
    const loginScreen = document.getElementById('login-screen');
    const devApp = document.getElementById('dev-app');
    const form = document.getElementById('login-form');
    const errEl = document.getElementById('login-error');

    const unlock = () => {
      loginScreen.classList.add('hidden');
      devApp.classList.remove('hidden');
      updateGhPill();
      render();
      if (window.lucide) lucide.createIcons();
    };

    if (sessionStorage.getItem(SESSION_KEY) === '1') {
      unlock();
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = document.getElementById('login-username').value.trim();
      const pass = document.getElementById('login-password').value;
      const digest = await sha256Hex(`${user}:${pass}`);
      if (digest === AUTH_HASH) {
        sessionStorage.setItem(SESSION_KEY, '1');
        errEl.classList.add('hidden');
        unlock();
        toast('Welcome back, Hank', 'success');
      } else {
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
      sessionStorage.removeItem(SESSION_KEY);
      devApp.classList.add('hidden');
      loginScreen.classList.remove('hidden');
      form.reset();
    });
  }

  /* -------------------- Modals -------------------- */
  function openModal(title, fieldsHtml, onSubmit, afterRender) {
    const modal = document.getElementById('crud-modal');
    const titleEl = document.getElementById('crud-modal-title');
    const form = document.getElementById('crud-form');
    titleEl.textContent = title;
    form.innerHTML = fieldsHtml + `
      <div class="flex justify-end gap-2 pt-3 border-t border-border-subtle">
        <button type="button" id="crud-cancel" class="px-3.5 py-2 rounded-lg bg-canvas border border-border text-xs text-on-surface-secondary hover:text-on-surface">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">Save Changes</button>
      </div>
    `;
    modal.classList.remove('hidden');
    if (afterRender) afterRender(form);

    form.querySelector('#crud-cancel').onclick = () => modal.classList.add('hidden');
    form.onsubmit = (e) => {
      e.preventDefault();
      onSubmit(new FormData(form));
      modal.classList.add('hidden');
      saveDraft();
      render();
    };
  }

  function openGhModal(autoPublish = false) {
    openModal(
      'One-Time GitHub Setup (1-Click Publish)',
      `
      <div class="bg-canvas border border-border rounded-lg p-3 text-xs text-on-surface-secondary flex flex-col gap-2">
        <p><strong>Why is this needed once?</strong> GitHub requires permission to edit <code class="font-mono text-accent-hover">${esc(state.gh.owner)}/${esc(state.gh.repo)}</code>, and tokens cannot be stored in public code for your security.</p>
        <p><strong>Save it once:</strong> After you paste your token below and click <strong>Save Changes</strong>, it stays saved in your browser—every future click on <strong>Publish Live</strong> will connect and update HankStudio automatically in 1 click.</p>
        <a href="https://github.com/settings/tokens/new?scopes=repo&description=HankStudio-Developer" target="_blank" rel="noopener noreferrer" class="text-accent-hover hover:underline font-medium">1-Click Create GitHub Token (repo scope) ↗</a>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label class="text-xs text-on-surface-secondary">Owner
          <input name="owner" value="${esc(state.gh.owner)}" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Repository
          <input name="repo" value="${esc(state.gh.repo)}" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Branch
          <input name="branch" value="${esc(state.gh.branch)}" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      <label class="text-xs text-on-surface-secondary">GitHub Personal Access Token (repo scope)
        <input name="token" type="password" value="${esc(state.gh.token)}" placeholder="ghp_... or github_pat_..." class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      <div class="pt-3 border-t border-border-subtle flex flex-col gap-3">
        <div class="text-xs font-semibold text-on-surface">Cloudflare R2 Download Worker (Large Files &gt; 25 MB)</div>
        <label class="text-xs text-on-surface-secondary">Worker URL
          <input name="workerUrl" type="url" value="${esc(state.gh.workerUrl || '')}" placeholder="https://hankstudio-downloads.YOUR-SUBDOMAIN.workers.dev" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-xs text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Worker Admin Upload Secret
          <input name="uploadSecret" type="password" value="${esc(state.gh.uploadSecret || '')}" placeholder="Your ADMIN_UPLOAD_SECRET" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-xs text-on-surface" />
        </label>
      </div>
      `,
      (fd) => {
        const token = String(fd.get('token')).trim();
        saveGhConfig({
          owner: String(fd.get('owner')).trim(),
          repo: String(fd.get('repo')).trim(),
          branch: String(fd.get('branch')).trim(),
          token,
          workerUrl: String(fd.get('workerUrl')).trim().replace(/\/+$/, ''),
          uploadSecret: String(fd.get('uploadSecret')).trim()
        });
        toast('Connection settings saved', 'success');
        if (autoPublish && token) {
          setTimeout(() => publishToGitHub(), 50);
        }
      }
    );
  }

  const ICON_LIBRARY = [
    'shopping-cart', 'calendar-check', 'file-text', 'clipboard-check', 'box', 'package',
    'wrench', 'globe', 'calculator', 'code', 'braces', 'image', 'minimize-2', 'type',
    'align-left', 'files', 'file-image', 'smartphone', 'monitor', 'rocket', 'sparkles',
    'shield', 'zap', 'database', 'cricket-bat', 'attendance'
  ];

  function renderIconPickerHtml(selectedIcon) {
    return `
      <div>
        <span class="block text-xs text-on-surface-secondary mb-1.5">Built-in Icon Library (click to select)</span>
        <div class="grid grid-cols-8 gap-1.5">
          ${ICON_LIBRARY.map(ic => {
            const active = ic === selectedIcon;
            return `<button type="button" data-pick-icon="${ic}" title="${ic}" class="hs-icon-pick h-9 rounded-lg border flex items-center justify-center transition-colors ${active ? 'bg-accent-tint border-accent text-accent-hover' : 'bg-surface border-border text-on-surface-secondary hover:text-on-surface'}">${inlineSvg(ic, 'w-4 h-4')}</button>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  function parseSizeParts(sizeStr) {
    const s = String(sizeStr || '').trim();
    const m = s.match(/^([0-9]+(?:\.[0-9]+)?)\s*(KB|MB|GB)?$/i);
    if (m) return { num: m[1], unit: (m[2] || 'MB').toUpperCase() };
    return { num: s.replace(/\s*(KB|MB|GB)$/i, ''), unit: 'MB' };
  }

  function combineSizeParts(num, unit) {
    const n = String(num || '').trim();
    if (!n) return '';
    if (/(KB|MB|GB)$/i.test(n)) return n;
    return `${n} ${unit || 'MB'}`;
  }

  function renderSizeInputHtml(sizeStr, labelText = 'File Size') {
    const { num, unit } = parseSizeParts(sizeStr);
    return `
      <div class="text-xs text-on-surface-secondary">
        <span>${labelText}</span>
        <div class="mt-1 flex gap-1.5">
          <input name="sizeNum" type="text" inputmode="decimal" value="${esc(num)}" placeholder="e.g. 14.2" class="w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
          <select name="sizeUnit" class="bg-canvas border border-border rounded-lg px-2.5 py-2 text-sm font-mono text-on-surface shrink-0">
            <option value="KB" ${unit === 'KB' ? 'selected' : ''}>KB</option>
            <option value="MB" ${unit === 'MB' ? 'selected' : ''}>MB</option>
            <option value="GB" ${unit === 'GB' ? 'selected' : ''}>GB</option>
          </select>
        </div>
      </div>
    `;
  }

  function bindIconPicker(form) {
    const iconInp = form.querySelector('input[name="icon"]');
    const logoUrlInp = form.querySelector('input[name="logoUrl"]');
    if (!iconInp) return;
    form.querySelectorAll('.hs-icon-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.pickIcon;
        iconInp.value = chosen;
        if (logoUrlInp) logoUrlInp.value = '';
        form.querySelectorAll('.hs-icon-pick').forEach((b) => {
          const isSel = b.dataset.pickIcon === chosen;
          b.className = `hs-icon-pick h-9 rounded-lg border flex items-center justify-center transition-colors ${isSel ? 'bg-accent-tint border-accent text-accent-hover' : 'bg-surface border-border text-on-surface-secondary hover:text-on-surface'}`;
        });
      });
    });
    if (window.lucide) lucide.createIcons();
  }

  async function uploadFileToR2(file, storageKey, onProgress) {
    const base = String(state.gh.workerUrl || '').replace(/\/+$/, '');
    const secret = String(state.gh.uploadSecret || '');
    if (!base || !secret) throw new Error('Worker URL and Upload Secret are required');

    const CHUNK_SIZE = 10 * 1024 * 1024; // 10 MB per part
    if (file.size <= CHUNK_SIZE) {
      if (onProgress) onProgress(15);
      const res = await fetch(`${base}/api/upload?key=${encodeURIComponent(storageKey)}&overwrite=1`, {
        method: 'POST',
        headers: { 'X-Admin-Secret': secret },
        body: file
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
      if (onProgress) onProgress(100);
      return data;
    }

    // Multipart upload for large files (> 10 MB)
    const createRes = await fetch(`${base}/api/multipart/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': secret },
      body: JSON.stringify({ key: storageKey, overwrite: true })
    });
    const createData = await createRes.json().catch(() => ({}));
    if (!createRes.ok) throw new Error(createData.error || `Multipart init failed (${createRes.status})`);

    const { uploadId } = createData;
    const totalParts = Math.ceil(file.size / CHUNK_SIZE);
    const parts = [];

    try {
      for (let partNum = 1; partNum <= totalParts; partNum++) {
        const start = (partNum - 1) * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = file.slice(start, end);

        let uploaded = null;
        for (let attempt = 1; attempt <= 2; attempt++) {
          const partRes = await fetch(
            `${base}/api/multipart/part?key=${encodeURIComponent(storageKey)}&uploadId=${encodeURIComponent(uploadId)}&partNumber=${partNum}`,
            { method: 'PUT', headers: { 'X-Admin-Secret': secret }, body: chunk }
          );
          const partData = await partRes.json().catch(() => ({}));
          if (partRes.ok) {
            uploaded = { partNumber: partNum, etag: partData.etag };
            break;
          }
          if (attempt === 2) throw new Error(partData.error || `Part ${partNum} failed`);
        }
        parts.push(uploaded);
        if (onProgress) onProgress(Math.round((partNum / totalParts) * 95));
      }

      const compRes = await fetch(`${base}/api/multipart/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': secret },
        body: JSON.stringify({ key: storageKey, uploadId, parts })
      });
      const compData = await compRes.json().catch(() => ({}));
      if (!compRes.ok) throw new Error(compData.error || `Multipart complete failed (${compRes.status})`);
      if (onProgress) onProgress(100);
      return compData;
    } catch (err) {
      await fetch(`${base}/api/multipart/abort`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': secret },
        body: JSON.stringify({ key: storageKey, uploadId })
      }).catch(() => {});
      throw err;
    }
  }

  function bindLogoAndFileUploads(form, urlFieldName) {
    bindIconPicker(form);
    const logoFileInp = form.querySelector('#modal-logo-file');
    const logoUrlInp = form.querySelector('input[name="logoUrl"]');
    const projFileInp = form.querySelector('#modal-project-file');
    const sizeNumInp = form.querySelector('input[name="sizeNum"]');
    const sizeUnitSel = form.querySelector('select[name="sizeUnit"]');
    const targetUrlInp = form.querySelector(`input[name="${urlFieldName}"]`);
    const storageKeyInp = form.querySelector('input[name="storageKey"]');
    const fileNameInp = form.querySelector('input[name="fileName"]');
    const nameInp = form.querySelector('input[name="name"]');
    const progressWrap = form.querySelector('#modal-upload-progress');
    const progressBar = form.querySelector('#modal-upload-bar');
    const progressText = form.querySelector('#modal-upload-text');

    if (logoFileInp && logoUrlInp) {
      logoFileInp.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          if (state.gh.token) {
            toast('Uploading logo to GitHub...', 'info');
            const path = await uploadFileToGitHub(file, 'uploads/logos');
            logoUrlInp.value = path;
            toast(`Logo uploaded (${formatMb(file.size)})`, 'success');
          } else {
            logoUrlInp.value = await fileToDataUrl(file);
            toast('Logo loaded in draft mode', 'success');
          }
        } catch (err) {
          toast(`Logo upload failed: ${err.message}`, 'error');
        }
      });
    }

    if (projFileInp && sizeNumInp && sizeUnitSel && targetUrlInp) {
      projFileInp.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formatted = formatMb(file.size);
        const parts = parseSizeParts(formatted);
        sizeNumInp.value = parts.num;
        sizeUnitSel.value = parts.unit;

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const slug = String(nameInp?.value || 'app').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'app';

        // Prefer Cloudflare R2 Worker if configured (supports > 25 MB multipart)
        if (state.gh.workerUrl && state.gh.uploadSecret) {
          const r2Key = `${slug}/${safeName}`;
          if (progressWrap) progressWrap.classList.remove('hidden');
          try {
            await uploadFileToR2(file, r2Key, (pct) => {
              if (progressBar) progressBar.style.width = `${pct}%`;
              if (progressText) progressText.textContent = `Uploading to R2: ${pct}%`;
            });
            if (storageKeyInp) storageKeyInp.value = r2Key;
            if (fileNameInp) fileNameInp.value = safeName;
            targetUrlInp.value = `${state.gh.workerUrl}/download/${slug}`;
            toast(`Uploaded ${safeName} to R2 (${formatted})`, 'success');
          } catch (err) {
            toast(`R2 upload failed: ${err.message}`, 'error');
          } finally {
            setTimeout(() => { if (progressWrap) progressWrap.classList.add('hidden'); }, 1500);
          }
          return;
        }

        // Fallback: GitHub Contents API (<= 25 MB)
        if (state.gh.token) {
          if (file.size > 25 * 1024 * 1024) {
            toast('File is over 25 MB. Connect Cloudflare Worker in GitHub Token settings for large files.', 'error');
            return;
          }
          try {
            toast('Uploading file to GitHub...', 'info');
            const path = await uploadFileToGitHub(file, 'uploads');
            targetUrlInp.value = path;
            if (fileNameInp) fileNameInp.value = safeName;
            toast(`Uploaded ${file.name} (${formatted})`, 'success');
          } catch (err) {
            toast(`Upload failed: ${err.message}`, 'error');
          }
        } else {
          toast(`Set size to ${formatted}. Connect Worker or GitHub Token to upload.`, 'info');
        }
      });
    }
  }

  function openProductModal(index = -1) {
    const isNew = index < 0;
    const p = isNew
      ? { id: '', name: '', version: 'v1.0', sizeMb: '', logoUrl: '', description: '', platforms: ['web'], icon: 'box', downloadUrl: 'downloads.html', status: 'Active' }
      : state.data.products[index];
    const plats = Array.isArray(p.platforms) ? p.platforms : [];

    openModal(
      isNew ? 'Add New Product' : `Edit ${p.name}`,
      `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label class="text-xs text-on-surface-secondary sm:col-span-2">App Name
          <input name="name" required value="${esc(p.name)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Version
          <input name="version" required value="${esc(p.version)}" placeholder="v1.0" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${renderSizeInputHtml(p.sizeMb || '', 'File Size (KB / MB / GB)')}
        <label class="text-xs text-on-surface-secondary">Fallback Icon (Lucide)
          <input name="icon" value="${esc(p.icon || 'box')}" placeholder="shopping-cart, file-text, box" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      <div class="bg-canvas border border-border rounded-lg p-3 flex flex-col gap-2.5">
        ${renderIconPickerHtml(p.icon || 'box')}
        <label class="text-xs text-on-surface-secondary">Or Upload Custom Icon / Logo Image
          <input id="modal-logo-file" type="file" accept="image/*" class="mt-1 block w-full text-xs text-on-surface-secondary file:mr-3 file:py-1 file:px-3 file:rounded file:border file:border-border file:bg-surface file:text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Custom Logo URL (auto-filled on upload)
          <input name="logoUrl" value="${esc(p.logoUrl || '')}" placeholder="https://... or uploads/logos/icon.png" class="mt-1 w-full bg-surface border border-border rounded-lg px-3 py-1.5 text-xs text-on-surface" />
        </label>
      </div>
      <div class="bg-canvas border border-border rounded-lg p-3 flex flex-col gap-2">
        <label class="text-xs text-on-surface-secondary">Download / Project URL
          <input name="downloadUrl" value="${esc(p.downloadUrl)}" placeholder="https://YOUR-WORKER.workers.dev/download/... or uploads/app.apk" class="mt-1 w-full bg-surface border border-border rounded-lg px-3 py-1.5 text-xs text-on-surface" />
        </label>
        <input type="hidden" name="storageKey" value="${esc(p.storageKey || '')}" />
        <input type="hidden" name="fileName" value="${esc(p.fileName || '')}" />
        ${/mediafire\.com|mega\.nz/i.test(p.downloadUrl || '') ? `<p class="text-[11px] text-amber-400">MediaFire/Mega links are webpages. Upload your file below (R2 or GitHub) for direct in-site download.</p>` : ''}
        <label class="text-xs text-on-surface-secondary">Upload App / Project File (R2 large files or GitHub &le;25 MB)
          <input id="modal-project-file" type="file" class="mt-1 block w-full text-xs text-on-surface-secondary file:mr-3 file:py-1 file:px-3 file:rounded file:border file:border-border file:bg-surface file:text-on-surface" />
        </label>
        <div id="modal-upload-progress" class="hidden flex flex-col gap-1">
          <div class="w-full h-1.5 bg-surface rounded-full overflow-hidden"><div id="modal-upload-bar" class="h-full bg-accent transition-all" style="width:0%"></div></div>
          <span id="modal-upload-text" class="text-[11px] font-mono text-accent-hover">Uploading...</span>
        </div>
      </div>
      <label class="text-xs text-on-surface-secondary">Description
        <textarea name="description" rows="2" required class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface">${esc(p.description)}</textarea>
      </label>
      <div>
        <span class="block text-xs text-on-surface-secondary mb-1.5">Platforms</span>
        <div class="flex gap-4 text-xs text-on-surface">
          <label class="inline-flex items-center gap-1.5"><input type="checkbox" name="plat_android" ${plats.includes('android') ? 'checked' : ''} class="rounded bg-canvas border-border text-primary" /> Android</label>
          <label class="inline-flex items-center gap-1.5"><input type="checkbox" name="plat_web" ${plats.includes('web') ? 'checked' : ''} class="rounded bg-canvas border-border text-primary" /> Web</label>
          <label class="inline-flex items-center gap-1.5"><input type="checkbox" name="plat_desktop" ${plats.includes('desktop') ? 'checked' : ''} class="rounded bg-canvas border-border text-primary" /> Desktop</label>
        </div>
      </div>
      `,
      (fd) => {
        const platforms = [];
        if (fd.get('plat_android')) platforms.push('android');
        if (fd.get('plat_web')) platforms.push('web');
        if (fd.get('plat_desktop')) platforms.push('desktop');
        const name = String(fd.get('name')).trim();
        const item = {
          id: isNew ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : p.id,
          name,
          version: String(fd.get('version')).trim(),
          sizeMb: combineSizeParts(fd.get('sizeNum'), fd.get('sizeUnit')),
          logoUrl: String(fd.get('logoUrl')).trim(),
          description: String(fd.get('description')).trim(),
          platforms: platforms.length ? platforms : ['web'],
          icon: String(fd.get('icon')).trim() || 'box',
          downloadUrl: String(fd.get('downloadUrl')).trim() || 'downloads.html',
          storageKey: String(fd.get('storageKey') || '').trim(),
          fileName: String(fd.get('fileName') || '').trim(),
          launchUrl: 'downloads.html',
          status: 'Active'
        };
        if (isNew) state.data.products.push(item);
        else state.data.products[index] = item;
        toast(isNew ? `Added ${item.name}` : `Updated ${item.name}`, 'success');
      },
      (form) => bindLogoAndFileUploads(form, 'downloadUrl')
    );
  }

  function openToolModal(index = -1) {
    const isNew = index < 0;
    const t = isNew
      ? { id: '', name: '', description: '', category: 'Web', icon: 'wrench', logoUrl: '', sizeMb: '', url: '' }
      : state.data.freeTools[index];

    openModal(
      isNew ? 'Add Web Tool' : `Edit ${t.name}`,
      `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label class="text-xs text-on-surface-secondary">Web Tool Name
          <input name="name" required value="${esc(t.name)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Category
          <input name="category" required value="${esc(t.category)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${renderSizeInputHtml(t.sizeMb || '', 'File Size (KB / MB / GB, optional)')}
        <label class="text-xs text-on-surface-secondary">Fallback Icon (Lucide)
          <input name="icon" value="${esc(t.icon || 'wrench')}" placeholder="wrench, globe, calculator" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      <div class="bg-canvas border border-border rounded-lg p-3 flex flex-col gap-2.5">
        ${renderIconPickerHtml(t.icon || 'wrench')}
        <label class="text-xs text-on-surface-secondary">Or Upload Custom Icon / Logo Image
          <input id="modal-logo-file" type="file" accept="image/*" class="mt-1 block w-full text-xs text-on-surface-secondary file:mr-3 file:py-1 file:px-3 file:rounded file:border file:border-border file:bg-surface file:text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Custom Logo URL (auto-filled on upload)
          <input name="logoUrl" value="${esc(t.logoUrl || '')}" placeholder="https://... or uploads/logos/tool.png" class="mt-1 w-full bg-surface border border-border rounded-lg px-3 py-1.5 text-xs text-on-surface" />
        </label>
      </div>
      <div class="bg-canvas border border-border rounded-lg p-3 flex flex-col gap-2">
        <label class="text-xs text-on-surface-secondary">Website URL (clicking this tool card goes to this site automatically)
          <input name="url" type="url" value="${esc(t.url || '')}" placeholder="https://example.com" class="mt-1 w-full bg-surface border border-border rounded-lg px-3 py-1.5 text-xs text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Or Upload Tool File (auto-sets MB Size)
          <input id="modal-project-file" type="file" class="mt-1 block w-full text-xs text-on-surface-secondary file:mr-3 file:py-1 file:px-3 file:rounded file:border file:border-border file:bg-surface file:text-on-surface" />
        </label>
      </div>
      <label class="text-xs text-on-surface-secondary">Description
        <input name="description" required value="${esc(t.description)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      `,
      (fd) => {
        const name = String(fd.get('name')).trim();
        const item = {
          id: isNew ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : t.id,
          name,
          category: String(fd.get('category')).trim(),
          sizeMb: combineSizeParts(fd.get('sizeNum'), fd.get('sizeUnit')),
          logoUrl: String(fd.get('logoUrl')).trim(),
          url: String(fd.get('url')).trim(),
          description: String(fd.get('description')).trim(),
          icon: String(fd.get('icon')).trim() || 'wrench'
        };
        if (isNew) state.data.freeTools.push(item);
        else state.data.freeTools[index] = item;
        toast(isNew ? `Added ${item.name}` : `Updated ${item.name}`, 'success');
      },
      (form) => bindLogoAndFileUploads(form, 'url')
    );
  }

  function openHomeBlockModal(index = -1) {
    const blocks = state.data.home.customBlocks || [];
    const isNew = index < 0;
    const b = isNew ? { title: '', description: '', url: '', linkLabel: 'Open' } : blocks[index];
    openModal(
      isNew ? 'Add Home Section Card' : `Edit ${b.title}`,
      `
      <label class="text-xs text-on-surface-secondary">Card Title
        <input name="title" required value="${esc(b.title)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      <label class="text-xs text-on-surface-secondary">Description
        <textarea name="description" rows="2" required class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface">${esc(b.description)}</textarea>
      </label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label class="text-xs text-on-surface-secondary">Link URL (optional)
          <input name="url" type="url" value="${esc(b.url || '')}" placeholder="https://..." class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Link Label
          <input name="linkLabel" value="${esc(b.linkLabel || 'Open')}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      `,
      (fd) => {
        if (!Array.isArray(state.data.home.customBlocks)) state.data.home.customBlocks = [];
        const item = {
          title: String(fd.get('title')).trim(),
          description: String(fd.get('description')).trim(),
          url: String(fd.get('url')).trim(),
          linkLabel: String(fd.get('linkLabel')).trim() || 'Open'
        };
        if (isNew) state.data.home.customBlocks.push(item);
        else state.data.home.customBlocks[index] = item;
        toast(isNew ? 'Added Home card' : 'Updated Home card', 'success');
      }
    );
  }

  /* -------------------- Tab Rendering -------------------- */
  function setTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.dev-nav-btn').forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.className = active
        ? 'dev-nav-btn flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium bg-surface-elevated text-on-surface border border-border shrink-0'
        : 'dev-nav-btn flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-on-surface-secondary hover:text-on-surface hover:bg-surface-elevated shrink-0';
    });
    render();
  }

  function render() {
    const main = document.getElementById('dev-main');
    const titleEl = document.getElementById('page-title');
    const subEl = document.getElementById('page-subtitle');
    if (!main) return;

    const { products, freeTools, home, about } = state.data;

    if (state.tab === 'home') {
      const h = home || FALLBACK_DATA.home;
      const blocks = Array.isArray(h.customBlocks) ? h.customBlocks : [];
      titleEl.textContent = 'Home Page';
      subEl.textContent = 'Edit every section shown on your HankStudio Home page';
      main.innerHTML = `
        <form id="home-edit-form" class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
          <h3 class="text-sm font-semibold text-on-surface">Hero, Promo Card &amp; Newsletter</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label class="text-xs text-on-surface-secondary">Top Badge
              <input name="badge" value="${esc(h.badge)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Title Prefix
              <input name="titlePrefix" value="${esc(h.titlePrefix)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Title Accent
              <input name="titleAccent" value="${esc(h.titleAccent)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="text-xs text-on-surface-secondary">Primary Button Text
              <input name="primaryBtn" value="${esc(h.primaryBtn)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Secondary Button Text
              <input name="secondaryBtn" value="${esc(h.secondaryBtn)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label class="text-xs text-on-surface-secondary">Products Section Heading
              <input name="featuredHeading" value="${esc(h.featuredHeading)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Web Tools Section Heading
              <input name="webToolsHeading" value="${esc(h.webToolsHeading)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Web Tools Illustration URL
              <input name="toolsIllustration" value="${esc(h.toolsIllustration || 'images/image_1.png')}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border-subtle">
            <label class="text-xs text-on-surface-secondary">Sidebar Promo Title
              <input name="promoTitle" value="${esc(h.promoTitle || 'Build Smarter with HankStudio')}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Sidebar Promo Text
              <input name="promoText" value="${esc(h.promoText || 'Innovative software & useful tools for everyone.')}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Sidebar Promo Button
              <input name="promoBtn" value="${esc(h.promoBtn || 'Explore Now')}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="text-xs text-on-surface-secondary">Newsletter Heading
              <input name="newsletterTitle" value="${esc(h.newsletterTitle || 'Stay Updated')}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Newsletter Subtitle
              <input name="newsletterSubtitle" value="${esc(h.newsletterSubtitle || 'Get updates on new releases, features and more.')}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="px-4 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">Save Home Settings</button>
          </div>
        </form>

        <!-- Featured Products on Home -->
        <div class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-on-surface">Featured Products on Home (${products.length})</h3>
            <button id="home-add-prod-btn" type="button" class="px-3 py-1.5 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Product</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${products.map((p, i) => `
              <div class="bg-canvas border border-border rounded-lg p-3.5 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  ${renderItemThumb(p.logoUrl, p.icon)}
                  <div class="min-w-0">
                    <div class="flex items-center gap-2"><span class="text-xs font-semibold text-on-surface truncate">${esc(p.name)}</span><span class="font-mono text-[10px] text-badge-text">${esc(p.version)}</span></div>
                    <p class="text-[11px] text-on-surface-secondary truncate">${esc(p.description)}</p>
                  </div>
                </div>
                <div class="flex gap-1.5 shrink-0">
                  <button type="button" data-home-edit-prod="${i}" class="px-2.5 py-1 rounded bg-surface border border-border text-xs text-on-surface">Edit</button>
                  <button type="button" data-home-del-prod="${i}" class="px-2.5 py-1 rounded bg-surface border border-border text-xs text-red-400">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Web Tools on Home -->
        <div class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-on-surface">Web Tools on Home (${freeTools.length})</h3>
            <button id="home-add-tool-btn" type="button" class="px-3 py-1.5 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Web Tool</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            ${freeTools.map((t, i) => `
              <div class="bg-canvas border border-border rounded-lg p-3 flex flex-col justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderItemThumb(t.logoUrl, t.icon || 'wrench')}
                  <span class="text-xs font-medium text-on-surface truncate">${esc(t.name)}</span>
                </div>
                <div class="flex justify-end gap-1.5">
                  <button type="button" data-home-edit-tool="${i}" class="px-2 py-1 rounded bg-surface border border-border text-[11px] text-on-surface">Edit</button>
                  <button type="button" data-home-del-tool="${i}" class="px-2 py-1 rounded bg-surface border border-border text-[11px] text-red-400">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Custom Home Cards -->
        <div class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-semibold text-on-surface">Custom Home Page Cards</h3>
              <p class="text-xs text-on-surface-secondary">Add extra cards or announcements to Home, or delete them anytime.</p>
            </div>
            <button id="add-home-block-btn" type="button" class="px-3.5 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Home Card</button>
          </div>
          ${blocks.length === 0 ? `<p class="text-xs text-on-surface-muted">No custom cards added yet.</p>` : `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${blocks.map((b, i) => `
                <div class="bg-canvas border border-border rounded-lg p-4 flex items-start justify-between gap-3">
                  <div>
                    <div class="text-sm font-medium text-on-surface">${esc(b.title)}</div>
                    <p class="text-xs text-on-surface-secondary mt-1">${esc(b.description)}</p>
                  </div>
                  <div class="flex gap-2 shrink-0">
                    <button type="button" data-edit-block="${i}" class="px-2.5 py-1 rounded bg-surface border border-border text-xs text-on-surface">Edit</button>
                    <button type="button" data-del-block="${i}" class="px-2.5 py-1 rounded bg-surface border border-border text-xs text-red-400">Delete</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
      main.querySelector('#home-edit-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.data.home = {
          ...h,
          badge: String(fd.get('badge')).trim(),
          titlePrefix: String(fd.get('titlePrefix')).trim(),
          titleAccent: String(fd.get('titleAccent')).trim(),
          primaryBtn: String(fd.get('primaryBtn')).trim(),
          secondaryBtn: String(fd.get('secondaryBtn')).trim(),
          featuredHeading: String(fd.get('featuredHeading')).trim(),
          webToolsHeading: String(fd.get('webToolsHeading')).trim(),
          toolsIllustration: String(fd.get('toolsIllustration')).trim() || 'images/image_1.png',
          promoTitle: String(fd.get('promoTitle')).trim(),
          promoText: String(fd.get('promoText')).trim(),
          promoBtn: String(fd.get('promoBtn')).trim(),
          newsletterTitle: String(fd.get('newsletterTitle')).trim(),
          newsletterSubtitle: String(fd.get('newsletterSubtitle')).trim()
        };
        saveDraft();
        toast('Home Page saved to draft', 'success');
      };
      main.querySelector('#home-add-prod-btn').onclick = () => openProductModal(-1);
      main.querySelectorAll('[data-home-edit-prod]').forEach(b => b.onclick = () => openProductModal(Number(b.dataset.homeEditProd)));
      main.querySelectorAll('[data-home-del-prod]').forEach(b => b.onclick = () => {
        const removed = state.data.products.splice(Number(b.dataset.homeDelProd), 1)[0];
        saveDraft(); render();
        toast(`Deleted ${removed.name}`, 'info');
      });
      main.querySelector('#home-add-tool-btn').onclick = () => openToolModal(-1);
      main.querySelectorAll('[data-home-edit-tool]').forEach(b => b.onclick = () => openToolModal(Number(b.dataset.homeEditTool)));
      main.querySelectorAll('[data-home-del-tool]').forEach(b => b.onclick = () => {
        const removed = state.data.freeTools.splice(Number(b.dataset.homeDelTool), 1)[0];
        saveDraft(); render();
        toast(`Deleted ${removed.name}`, 'info');
      });
      main.querySelector('#add-home-block-btn').onclick = () => openHomeBlockModal(-1);
      main.querySelectorAll('[data-edit-block]').forEach(b => b.onclick = () => openHomeBlockModal(Number(b.dataset.editBlock)));
      main.querySelectorAll('[data-del-block]').forEach(b => b.onclick = () => {
        state.data.home.customBlocks.splice(Number(b.dataset.delBlock), 1);
        saveDraft(); render();
        toast('Deleted Home card', 'info');
      });
    } else if (state.tab === 'products') {
      titleEl.textContent = 'Products';
      subEl.textContent = 'Add, edit, or delete apps with custom logos, MB size, and project file uploads';
      main.innerHTML = `
        <div class="flex justify-between items-center">
          <span class="text-xs text-on-surface-secondary">${products.length} products</span>
          <button id="add-prod-btn" type="button" class="px-3.5 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Product</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${products.map((p, i) => `
            <div class="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-4">
              <div class="flex items-start gap-3">
                ${renderItemThumb(p.logoUrl, p.icon)}
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <h3 class="text-sm font-semibold text-on-surface">${esc(p.name)}</h3>
                    <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-badge-surface text-badge-text border border-badge-border">${esc(p.version)}</span>
                    ${p.sizeMb ? `<span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface-elevated text-on-surface-secondary border border-border">${esc(p.sizeMb)}</span>` : ''}
                  </div>
                  <p class="text-xs text-on-surface-secondary mt-1.5">${esc(p.description)}</p>
                </div>
              </div>
              <div class="flex items-center justify-between pt-3 border-t border-border-subtle">
                <span class="text-[11px] text-on-surface-muted">${esc((p.platforms || []).join(', '))}</span>
                <div class="flex gap-2">
                  <button type="button" data-edit-prod="${i}" class="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-on-surface hover:border-accent">Edit</button>
                  <button type="button" data-del-prod="${i}" class="px-3 py-1.5 rounded-lg bg-canvas border border-border text-xs text-red-400 hover:bg-red-950/30">Delete</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      main.querySelector('#add-prod-btn').onclick = () => openProductModal(-1);
      main.querySelectorAll('[data-edit-prod]').forEach(b => b.onclick = () => openProductModal(Number(b.dataset.editProd)));
      main.querySelectorAll('[data-del-prod]').forEach(b => b.onclick = () => {
        const removed = state.data.products.splice(Number(b.dataset.delProd), 1)[0];
        saveDraft(); render();
        toast(`Deleted ${removed.name}`, 'info');
      });
    } else if (state.tab === 'tools') {
      titleEl.textContent = 'Web Tools';
      subEl.textContent = 'Manage Web Tools with custom logos, MB size, and automatic website links';
      main.innerHTML = `
        <div class="flex justify-between items-center">
          <span class="text-xs text-on-surface-secondary">${freeTools.length} web tools</span>
          <button id="add-tool-btn" type="button" class="px-3.5 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Web Tool</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${freeTools.map((t, i) => `
            <div class="bg-surface border border-border rounded-xl p-4 flex items-center justify-between gap-3">
              <div class="flex items-start gap-3 min-w-0">
                ${renderItemThumb(t.logoUrl, t.icon || 'wrench')}
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-sm font-medium text-on-surface truncate">${esc(t.name)}</span>
                    <span class="text-[11px] px-2 py-0.5 rounded bg-canvas border border-border text-on-surface-secondary">${esc(t.category)}</span>
                    ${t.sizeMb ? `<span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-badge-surface text-badge-text border border-badge-border">${esc(t.sizeMb)}</span>` : ''}
                  </div>
                  <p class="text-xs text-on-surface-secondary mt-1 truncate">${esc(t.description)}</p>
                  ${t.url ? `<p class="text-[11px] font-mono text-accent-hover mt-0.5 truncate">↗ ${esc(t.url)}</p>` : ''}
                </div>
              </div>
              <div class="flex gap-2 shrink-0">
                <button type="button" data-edit-tool="${i}" class="px-2.5 py-1 rounded bg-surface-elevated border border-border text-xs text-on-surface">Edit</button>
                <button type="button" data-del-tool="${i}" class="px-2.5 py-1 rounded bg-canvas border border-border text-xs text-red-400">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      main.querySelector('#add-tool-btn').onclick = () => openToolModal(-1);
      main.querySelectorAll('[data-edit-tool]').forEach(b => b.onclick = () => openToolModal(Number(b.dataset.editTool)));
      main.querySelectorAll('[data-del-tool]').forEach(b => b.onclick = () => {
        const removed = state.data.freeTools.splice(Number(b.dataset.delTool), 1)[0];
        saveDraft(); render();
        toast(`Deleted ${removed.name}`, 'info');
      });
    } else if (state.tab === 'about') {
      const a = about || FALLBACK_DATA.about;
      const principles = Array.isArray(a.principles) ? a.principles : FALLBACK_DATA.about.principles;
      const stats = Array.isArray(a.stats) ? a.stats : FALLBACK_DATA.about.stats;
      titleEl.textContent = 'About Page';
      subEl.textContent = 'Edit founder profile, mission, principles, and studio metrics on the About page';
      main.innerHTML = `
        <form id="about-page-form" class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="text-xs text-on-surface-secondary">Page Heading
              <input name="heading" required value="${esc(a.heading)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Founder Name
              <input name="founderName" required value="${esc(a.founderName)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label class="text-xs text-on-surface-secondary">Initials
              <input name="founderInitials" maxlength="4" value="${esc(a.founderInitials)}" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Badge 1
              <input name="badge1" value="${esc(a.badge1)}" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Badge 2
              <input name="badge2" value="${esc(a.badge2)}" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <label class="text-xs text-on-surface-secondary">Role / Subtitle
            <input name="founderRole" value="${esc(a.founderRole)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
          </label>
          <label class="text-xs text-on-surface-secondary">Mission Title
            <input name="missionTitle" value="${esc(a.missionTitle)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
          </label>
          <label class="text-xs text-on-surface-secondary">Bio Paragraph 1
            <textarea name="bio1" rows="3" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface">${esc(a.bio1)}</textarea>
          </label>
          <label class="text-xs text-on-surface-secondary">Bio Paragraph 2
            <textarea name="bio2" rows="3" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface">${esc(a.bio2)}</textarea>
          </label>

          <h4 class="text-xs font-semibold text-on-surface pt-2 border-t border-border-subtle">3 Principle Cards</h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            ${[0, 1, 2].map(i => `
              <div class="bg-canvas border border-border rounded-lg p-3 flex flex-col gap-2">
                <input name="p_title_${i}" value="${esc(principles[i]?.title || '')}" placeholder="Principle Title" class="w-full bg-surface border border-border rounded px-2.5 py-1.5 text-xs text-on-surface" />
                <input name="p_desc_${i}" value="${esc(principles[i]?.description || '')}" placeholder="Short description" class="w-full bg-surface border border-border rounded px-2.5 py-1.5 text-xs text-on-surface-secondary" />
              </div>
            `).join('')}
          </div>

          <h4 class="text-xs font-semibold text-on-surface pt-2 border-t border-border-subtle">3 Bottom Stats Cards</h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            ${[0, 1, 2].map(i => `
              <div class="bg-canvas border border-border rounded-lg p-3 flex flex-col gap-2">
                <input name="s_val_${i}" value="${esc(stats[i]?.value || '')}" placeholder="e.g. 4 or 8+" class="w-full font-mono bg-surface border border-border rounded px-2.5 py-1.5 text-xs text-on-surface" />
                <input name="s_title_${i}" value="${esc(stats[i]?.title || '')}" placeholder="Stat Title" class="w-full bg-surface border border-border rounded px-2.5 py-1.5 text-xs text-on-surface" />
                <input name="s_sub_${i}" value="${esc(stats[i]?.subtitle || '')}" placeholder="Subtitle" class="w-full bg-surface border border-border rounded px-2.5 py-1.5 text-xs text-on-surface-secondary" />
              </div>
            `).join('')}
          </div>

          <div class="flex justify-end">
            <button type="submit" class="px-4 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">Save About Page</button>
          </div>
        </form>
      `;
      main.querySelector('#about-page-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.data.about = {
          heading: String(fd.get('heading')).trim(),
          founderName: String(fd.get('founderName')).trim(),
          founderInitials: String(fd.get('founderInitials')).trim() || 'SK',
          founderRole: String(fd.get('founderRole')).trim(),
          badge1: String(fd.get('badge1')).trim(),
          badge2: String(fd.get('badge2')).trim(),
          missionTitle: String(fd.get('missionTitle')).trim(),
          bio1: String(fd.get('bio1')).trim(),
          bio2: String(fd.get('bio2')).trim(),
          principles: [0, 1, 2].map(i => ({
            title: String(fd.get(`p_title_${i}`)).trim(),
            description: String(fd.get(`p_desc_${i}`)).trim()
          })),
          stats: [0, 1, 2].map(i => ({
            value: String(fd.get(`s_val_${i}`)).trim(),
            title: String(fd.get(`s_title_${i}`)).trim(),
            subtitle: String(fd.get(`s_sub_${i}`)).trim()
          }))
        };
        saveDraft();
        toast('About Page saved to draft', 'success');
      };
    }

    // Status banner at top of workspace
    if (!state.gh.token) {
      const banner = document.createElement('div');
      banner.className = 'bg-accent-tint/60 border border-accent-border rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs';
      banner.innerHTML = `
        <div class="text-on-surface">
          <strong>Local Draft Mode:</strong> Edits &amp; deletes are saved in your browser. Connect your <strong>GitHub Token</strong> once so <strong>Publish Live</strong> updates <code class="font-mono text-accent-hover">${esc(state.gh.owner)}/${esc(state.gh.repo)}</code>.
        </div>
        <button type="button" id="banner-gh-btn" class="px-3 py-1.5 rounded-lg bg-primary hover:bg-accent text-on-primary font-medium shrink-0">Connect GitHub Token</button>
      `;
      main.prepend(banner);
      banner.querySelector('#banner-gh-btn').onclick = () => openGhModal(false);
    } else if (state.lastPublishSha) {
      const banner = document.createElement('div');
      banner.className = 'bg-badge-surface border border-badge-border rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-badge-text';
      banner.innerHTML = `
        <span>Published live (commit <code class="font-mono">${esc(state.lastPublishSha)}</code>). GitHub Pages updates in ~30 seconds.</span>
        <a href="https://hankstuidocom.github.io/HankStudio/" target="_blank" rel="noopener noreferrer" class="underline font-medium">Open Live HankStudio ↗</a>
      `;
      main.prepend(banner);
    }

    if (window.lucide) lucide.createIcons();
  }

  /* -------------------- Boot -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.dev-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.tab));
    });
    document.getElementById('gh-connect-btn').addEventListener('click', () => openGhModal(false));
    document.getElementById('pull-btn').addEventListener('click', syncFromLive);
    document.getElementById('publish-btn').addEventListener('click', publishToGitHub);
    document.getElementById('export-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'studio-data.json';
      a.click();
      toast('Exported studio-data.json', 'success');
    });
    document.getElementById('crud-modal-close').addEventListener('click', () => {
      document.getElementById('crud-modal').classList.add('hidden');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') document.getElementById('crud-modal').classList.add('hidden');
    });

    initAuth();
    if (window.lucide) lucide.createIcons();
  });
})();
