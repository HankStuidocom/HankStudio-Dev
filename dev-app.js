/**
 * HankStudio Developer Console — Auth, CRUD, File Upload & GitHub Pages Publisher
 */
(() => {
  const AUTH_HASH = 'eefcf4e1f23e23a31d4a097353ad312223c964b8505a859d6c441ba26cd74413';
  const SESSION_KEY = 'hs_dev_session';
  const DRAFT_KEY = 'hs_dev_draft_data';
  const GH_CONFIG_KEY = 'hs_dev_gh_config';

  const DEFAULT_GH = {
    owner: 'HankStuidocom',
    repo: 'HankStudio',
    branch: 'main',
    token: ''
  };

  const LIVE_DATA_URL = 'https://hankstuidocom.github.io/HankStudio/data/studio-data.json';

  const FALLBACK_DATA = {
    studio: {
      name: 'HankStudio',
      tagline: 'Independent Software Studio',
      heroTitle: 'Software built for speed, clarity, and everyday utility.',
      heroSubtitle: 'Practical desktop apps, mobile companions, and privacy-first browser tools crafted by Hank.',
      email: 'contact@hankstudio.dev',
      githubUrl: 'https://github.com/HankStuidocom',
      youtubeUrl: '',
      discordUrl: ''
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
      bio2: 'Every HankStudio release—from GroceryMom and AttendEase to Velxora PDF Editor and our browser utilities—is held to strict software quality standards: lightweight installers, clean architecture, responsive performance, and dependable offline-first privacy.'
    },
    products: [
      { id: 'grocerymom', name: 'GroceryMom', version: 'v2.5', description: 'Smart grocery and budget management app.', platforms: ['android', 'web'], icon: 'shopping-cart', downloadUrl: 'https://github.com/HankStuidocom/GroceryMom', launchUrl: 'downloads.html', status: 'Active' },
      { id: 'attendease', name: 'AttendEase', version: 'v8.5', description: 'Student attendance tracker and safe bunk calculator with cloud sync.', platforms: ['android', 'web'], icon: 'calendar-check', downloadUrl: 'https://github.com/HankStuidocom/AttendEase-v8.5', launchUrl: 'downloads.html', status: 'Active' },
      { id: 'velxora', name: 'Velxora PDF Editor', version: 'v1.2', description: 'Fast, open-source PDF editor built for local document workflows.', platforms: ['desktop', 'web'], icon: 'file-text', downloadUrl: 'https://github.com/HankStuidocom/VELXORA-Open-PDF-Editor', launchUrl: 'downloads.html', status: 'Active' },
      { id: 'form-review', name: 'Form Review Tool', version: 'v1.0', description: 'Clean form inspection and validation utility for web builders.', platforms: ['web'], icon: 'clipboard-check', downloadUrl: 'downloads.html', launchUrl: 'downloads.html', status: 'Active' }
    ],
    downloads: [
      { id: 'velxora', name: 'Velxora PDF Editor', version: 'v1.2', state: 'update', icon: 'file-text', fileUrl: 'https://github.com/HankStuidocom/VELXORA-Open-PDF-Editor', launchUrl: 'https://github.com/HankStuidocom/VELXORA-Open-PDF-Editor', notes: 'Open-source PDF editing & local export' },
      { id: 'grocerymom', name: 'GroceryMom', version: 'v2.5', state: 'installed', icon: 'shopping-cart', fileUrl: 'https://github.com/HankStuidocom/GroceryMom', launchUrl: 'https://github.com/HankStuidocom/GroceryMom', notes: 'Household grocery & budget tracker' },
      { id: 'attendease', name: 'AttendEase', version: 'v8.5', state: 'installed', icon: 'calendar-check', fileUrl: 'https://github.com/HankStuidocom/AttendEase-v8.5', launchUrl: 'https://github.com/HankStuidocom/AttendEase-v8.5', notes: 'React + Capacitor attendance app' },
      { id: 'form-review', name: 'Form Review Tool', version: 'v1.0', state: 'idle', icon: 'clipboard-check', fileUrl: 'downloads.html', launchUrl: 'downloads.html', notes: 'Form inspection & validation utility' }
    ],
    freeTools: [
      { id: 'pdf-merge', name: 'PDF Merge', description: 'Combine multiple PDFs locally.', category: 'PDF', icon: 'files' },
      { id: 'image-compressor', name: 'Image Compressor', description: 'Shrink PNG, JPEG & WebP files in browser.', category: 'Image', icon: 'minimize-2' },
      { id: 'text-counter', name: 'Text Counter', description: 'Count characters, lines, and words.', category: 'Text', icon: 'type' },
      { id: 'calculator', name: 'Calculator', description: 'Fast expression evaluator.', category: 'Utility', icon: 'calculator' },
      { id: 'image-converter', name: 'Image Converter', description: 'Convert between WebP, JPEG, and PNG.', category: 'Image', icon: 'image' },
      { id: 'json-formatter', name: 'JSON Formatter', description: 'Format, minify, and validate JSON.', category: 'Developer', icon: 'braces' },
      { id: 'pdf-to-jpg', name: 'PDF to JPG', description: 'Export PDF pages to images.', category: 'PDF', icon: 'file-image' },
      { id: 'word-counter', name: 'Word Counter', description: 'Live word & reading-time estimator.', category: 'Text', icon: 'align-left' }
    ]
  };

  let state = {
    tab: 'dashboard',
    data: loadDraft(),
    gh: loadGhConfig(),
    uploadedFiles: []
  };

  /* -------------------- Helpers -------------------- */
  async function sha256Hex(str) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
        if (!parsed.about) parsed.about = structuredClone(FALLBACK_DATA.about);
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
    const res = await fetch(url, { ...options, headers });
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
      toast('Add your GitHub Token in Studio & GitHub settings to publish live', 'error');
      setTab('settings');
      return;
    }
    try {
      const path = 'data/studio-data.json';
      let sha;
      try {
        const existing = await ghRequest(`contents/${path}?ref=${state.gh.branch}`);
        sha = existing.sha;
      } catch {}

      await ghRequest(`contents/${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Update HankStudio catalog via Developer Console`,
          content: toBase64Utf8(JSON.stringify(state.data, null, 2)),
          branch: state.gh.branch,
          ...(sha ? { sha } : {})
        })
      });
      toast('Published live! GitHub Pages will update in ~30 seconds.', 'success');
    } catch (err) {
      toast(`Publish failed: ${err.message}`, 'error');
    }
  }

  async function uploadFileToGitHub(file, folder = 'uploads') {
    if (!state.gh.token) {
      toast('Connect your GitHub Token in Settings to upload files to HankStudio', 'error');
      setTab('settings');
      return null;
    }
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
        message: `Upload ${safeName} via HankStudio Developer Console`,
        content: arrayBufferToBase64(buf),
        branch: state.gh.branch,
        ...(sha ? { sha } : {})
      })
    });
    toast(`Uploaded ${safeName} to ${path}`, 'success');
    await loadUploadedFiles();
    return path;
  }

  async function loadUploadedFiles() {
    if (!state.gh.token) return;
    try {
      const items = await ghRequest(`contents/uploads?ref=${state.gh.branch}`);
      state.uploadedFiles = Array.isArray(items) ? items : [];
      if (state.tab === 'uploads') render();
    } catch {
      state.uploadedFiles = [];
    }
  }

  async function deleteUploadedFile(path, sha) {
    if (!state.gh.token) return;
    try {
      await ghRequest(`contents/${path}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Delete ${path} via HankStudio Developer Console`,
          sha,
          branch: state.gh.branch
        })
      });
      toast(`Deleted ${path}`, 'success');
      await loadUploadedFiles();
    } catch (err) {
      toast(`Delete failed: ${err.message}`, 'error');
    }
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

  /* -------------------- CRUD Modal -------------------- */
  function openModal(title, fieldsHtml, onSubmit) {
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

    form.querySelector('#crud-cancel').onclick = () => modal.classList.add('hidden');
    form.onsubmit = (e) => {
      e.preventDefault();
      onSubmit(new FormData(form));
      modal.classList.add('hidden');
      saveDraft();
      render();
    };
  }

  function openProductModal(index = -1) {
    const isNew = index < 0;
    const p = isNew
      ? { id: '', name: '', version: 'v1.0', description: '', platforms: ['web'], icon: 'box', downloadUrl: 'downloads.html', status: 'Active' }
      : state.data.products[index];
    const plats = Array.isArray(p.platforms) ? p.platforms : [];

    openModal(
      isNew ? 'Add New Product' : `Edit ${p.name}`,
      `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label class="text-xs text-on-surface-secondary">App Name
          <input name="name" required value="${esc(p.name)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Version
          <input name="version" required value="${esc(p.version)}" placeholder="v1.0" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      <label class="text-xs text-on-surface-secondary">Description
        <textarea name="description" rows="2" required class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface">${esc(p.description)}</textarea>
      </label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label class="text-xs text-on-surface-secondary">Lucide Icon Name
          <input name="icon" value="${esc(p.icon || 'box')}" placeholder="shopping-cart, file-text, box" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Download / Repo URL
          <input name="downloadUrl" value="${esc(p.downloadUrl)}" placeholder="https://... or uploads/app.zip" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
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
          description: String(fd.get('description')).trim(),
          platforms: platforms.length ? platforms : ['web'],
          icon: String(fd.get('icon')).trim() || 'box',
          downloadUrl: String(fd.get('downloadUrl')).trim() || 'downloads.html',
          launchUrl: 'downloads.html',
          status: 'Active'
        };
        if (isNew) state.data.products.push(item);
        else state.data.products[index] = item;
        toast(isNew ? `Added ${item.name}` : `Updated ${item.name}`, 'success');
      }
    );
  }

  function openDownloadModal(index = -1) {
    const isNew = index < 0;
    const d = isNew
      ? { id: '', name: '', version: 'v1.0', state: 'idle', icon: 'package', fileUrl: '', launchUrl: '', notes: '' }
      : state.data.downloads[index];

    openModal(
      isNew ? 'Add New Release / Download' : `Edit Release: ${d.name}`,
      `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label class="text-xs text-on-surface-secondary">App Name
          <input name="name" required value="${esc(d.name)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
        <label class="text-xs text-on-surface-secondary">Version
          <input name="version" required value="${esc(d.version)}" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
        </label>
      </div>
      <label class="text-xs text-on-surface-secondary">Release Notes
        <input name="notes" value="${esc(d.notes)}" placeholder="What's new in this version..." class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      <label class="text-xs text-on-surface-secondary">Download File URL (or path like uploads/app.apk)
        <input name="fileUrl" required value="${esc(d.fileUrl)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      <label class="text-xs text-on-surface-secondary">Launch App URL
        <input name="launchUrl" value="${esc(d.launchUrl)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      `,
      (fd) => {
        const name = String(fd.get('name')).trim();
        const item = {
          id: isNew ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : d.id,
          name,
          version: String(fd.get('version')).trim(),
          state: d.state || 'idle',
          icon: d.icon || 'package',
          fileUrl: String(fd.get('fileUrl')).trim(),
          launchUrl: String(fd.get('launchUrl')).trim() || String(fd.get('fileUrl')).trim(),
          notes: String(fd.get('notes')).trim()
        };
        if (isNew) state.data.downloads.push(item);
        else state.data.downloads[index] = item;
        toast(isNew ? `Added release ${item.name}` : `Updated ${item.name}`, 'success');
      }
    );
  }

  function openToolModal(index = -1) {
    const isNew = index < 0;
    const t = isNew
      ? { id: '', name: '', description: '', category: 'Web', icon: 'wrench', url: '' }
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
      <label class="text-xs text-on-surface-secondary">Website URL (clicking this tool card opens this link automatically)
        <input name="url" type="url" value="${esc(t.url || '')}" placeholder="https://example.com (leave blank for built-in tool)" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      <label class="text-xs text-on-surface-secondary">Description
        <input name="description" required value="${esc(t.description)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      <label class="text-xs text-on-surface-secondary">Lucide Icon Name
        <input name="icon" value="${esc(t.icon || 'wrench')}" placeholder="wrench, globe, calculator, code" class="mt-1 w-full font-mono bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
      </label>
      `,
      (fd) => {
        const name = String(fd.get('name')).trim();
        const item = {
          id: isNew ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : t.id,
          name,
          category: String(fd.get('category')).trim(),
          url: String(fd.get('url')).trim(),
          description: String(fd.get('description')).trim(),
          icon: String(fd.get('icon')).trim() || 'wrench'
        };
        if (isNew) state.data.freeTools.push(item);
        else state.data.freeTools[index] = item;
        toast(isNew ? `Added ${item.name}` : `Updated ${item.name}`, 'success');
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
    if (tab === 'uploads' && state.gh.token) loadUploadedFiles();
    render();
  }

  function render() {
    const main = document.getElementById('dev-main');
    const titleEl = document.getElementById('page-title');
    const subEl = document.getElementById('page-subtitle');
    if (!main) return;

    const { products, downloads, freeTools, studio } = state.data;

    if (state.tab === 'dashboard') {
      titleEl.textContent = 'Dashboard';
      subEl.textContent = 'Overview of your HankStudio apps, releases, and live status';
      main.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-surface border border-border rounded-xl p-5">
            <div class="text-xs text-on-surface-secondary">Products</div>
            <div class="text-3xl font-bold text-on-surface mt-1">${products.length}</div>
          </div>
          <div class="bg-surface border border-border rounded-xl p-5">
            <div class="text-xs text-on-surface-secondary">Releases &amp; Downloads</div>
            <div class="text-3xl font-bold text-on-surface mt-1">${downloads.length}</div>
          </div>
          <div class="bg-surface border border-border rounded-xl p-5">
            <div class="text-xs text-on-surface-secondary">Web Tools</div>
            <div class="text-3xl font-bold text-accent-hover mt-1">${freeTools.length}</div>
          </div>
        </div>
        <div class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-3">
          <h3 class="text-sm font-semibold text-on-surface">How Live Publishing Works</h3>
          <p class="text-xs text-on-surface-secondary leading-relaxed">
            Edit any app name, version, description, release, or upload project files right here. Click <strong>Publish to HankStudio</strong> in the top bar to push your changes live to <code class="font-mono text-accent-hover">HankStuidocom/HankStudio</code>.
          </p>
          <div class="flex flex-wrap gap-2 mt-1">
            <button type="button" id="dash-add-prod" class="px-3.5 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Product</button>
            <button type="button" id="dash-add-rel" class="px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-on-surface text-xs font-medium">+ Add Release</button>
            <button type="button" id="dash-go-upload" class="px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-on-surface text-xs font-medium">Upload Project File</button>
          </div>
        </div>
      `;
      main.querySelector('#dash-add-prod').onclick = () => openProductModal(-1);
      main.querySelector('#dash-add-rel').onclick = () => openDownloadModal(-1);
      main.querySelector('#dash-go-upload').onclick = () => setTab('uploads');
    } else if (state.tab === 'products') {
      titleEl.textContent = 'Products';
      subEl.textContent = 'Add, edit, or delete apps shown on HankStudio';
      main.innerHTML = `
        <div class="flex justify-between items-center">
          <span class="text-xs text-on-surface-secondary">${products.length} products configured</span>
          <button id="add-prod-btn" type="button" class="px-3.5 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Product</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${products.map((p, i) => `
            <div class="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <h3 class="text-sm font-semibold text-on-surface">${esc(p.name)}</h3>
                    <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-badge-surface text-badge-text border border-badge-border">${esc(p.version)}</span>
                  </div>
                  <span class="text-[11px] text-on-surface-muted">${esc((p.platforms || []).join(', '))}</span>
                </div>
                <p class="text-xs text-on-surface-secondary mt-2">${esc(p.description)}</p>
              </div>
              <div class="flex items-center justify-end gap-2 pt-3 border-t border-border-subtle">
                <button type="button" data-edit-prod="${i}" class="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-on-surface hover:border-accent">Edit</button>
                <button type="button" data-del-prod="${i}" class="px-3 py-1.5 rounded-lg bg-canvas border border-border text-xs text-red-400 hover:bg-red-950/30">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      main.querySelector('#add-prod-btn').onclick = () => openProductModal(-1);
      main.querySelectorAll('[data-edit-prod]').forEach(b => b.onclick = () => openProductModal(Number(b.dataset.editProd)));
      main.querySelectorAll('[data-del-prod]').forEach(b => b.onclick = () => {
        const idx = Number(b.dataset.delProd);
        const removed = state.data.products.splice(idx, 1)[0];
        saveDraft(); render();
        toast(`Deleted ${removed.name}`, 'info');
      });
    } else if (state.tab === 'downloads') {
      titleEl.textContent = 'Releases & Versions';
      subEl.textContent = 'Manage download links, versions, and release notes';
      main.innerHTML = `
        <div class="flex justify-between items-center">
          <span class="text-xs text-on-surface-secondary">${downloads.length} releases</span>
          <button id="add-dl-btn" type="button" class="px-3.5 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Release</button>
        </div>
        <div class="flex flex-col gap-3">
          ${downloads.map((d, i) => `
            <div class="bg-surface border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-sm font-semibold text-on-surface">${esc(d.name)}</span>
                  <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-badge-surface text-badge-text border border-badge-border">${esc(d.version)}</span>
                </div>
                <p class="text-xs text-on-surface-secondary mt-1">${esc(d.notes || d.fileUrl)}</p>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button type="button" data-edit-dl="${i}" class="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-on-surface hover:border-accent">Edit</button>
                <button type="button" data-del-dl="${i}" class="px-3 py-1.5 rounded-lg bg-canvas border border-border text-xs text-red-400 hover:bg-red-950/30">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      main.querySelector('#add-dl-btn').onclick = () => openDownloadModal(-1);
      main.querySelectorAll('[data-edit-dl]').forEach(b => b.onclick = () => openDownloadModal(Number(b.dataset.editDl)));
      main.querySelectorAll('[data-del-dl]').forEach(b => b.onclick = () => {
        const idx = Number(b.dataset.delDl);
        const removed = state.data.downloads.splice(idx, 1)[0];
        saveDraft(); render();
        toast(`Deleted release ${removed.name}`, 'info');
      });
    } else if (state.tab === 'uploads') {
      titleEl.textContent = 'File Uploads';
      subEl.textContent = 'Upload installers, APKs, ZIPs, PDFs, or images directly to HankStudio';
      main.innerHTML = `
        <div class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-semibold text-on-surface">Upload Project File</h3>
              <p class="text-xs text-on-surface-secondary">Files are uploaded to <code class="font-mono text-accent-hover">uploads/</code> in your HankStudio repository.</p>
            </div>
            <input id="dev-file-input" type="file" class="text-xs text-on-surface-secondary file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border file:border-border file:bg-canvas file:text-on-surface hover:file:bg-surface-elevated" />
          </div>
          <div id="upload-status" class="text-xs text-on-surface-muted hidden">Uploading...</div>
        </div>
        <div class="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-on-surface">Uploaded Files in Repository</h3>
            <button id="refresh-uploads-btn" type="button" class="text-xs text-accent-hover hover:underline">Refresh</button>
          </div>
          ${!state.gh.token ? `<p class="text-xs text-on-surface-secondary">Connect your GitHub Token in <strong>Studio &amp; GitHub</strong> to upload and manage repository files.</p>` :
            state.uploadedFiles.length === 0 ? `<p class="text-xs text-on-surface-muted">No files in uploads/ yet.</p>` :
            state.uploadedFiles.map(f => `
              <div class="flex items-center justify-between gap-3 bg-canvas border border-border rounded-lg px-3.5 py-2.5 text-xs">
                <div class="truncate">
                  <span class="font-mono text-on-surface">${esc(f.path)}</span>
                  <span class="text-on-surface-muted ml-2">(${(f.size / 1024).toFixed(1)} KB)</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button type="button" data-copy-path="${esc(f.path)}" class="px-2.5 py-1 rounded bg-surface border border-border text-on-surface-secondary hover:text-on-surface">Copy Path</button>
                  <button type="button" data-del-file="${esc(f.path)}" data-sha="${esc(f.sha)}" class="px-2.5 py-1 rounded bg-surface border border-border text-red-400">Delete</button>
                </div>
              </div>
            `).join('')
          }
        </div>
      `;
      main.querySelector('#dev-file-input').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const status = main.querySelector('#upload-status');
        status.classList.remove('hidden');
        try {
          await uploadFileToGitHub(file, 'uploads');
        } catch (err) {
          toast(`Upload error: ${err.message}`, 'error');
        } finally {
          status.classList.add('hidden');
          e.target.value = '';
        }
      });
      main.querySelector('#refresh-uploads-btn').onclick = loadUploadedFiles;
      main.querySelectorAll('[data-copy-path]').forEach(b => b.onclick = () => {
        navigator.clipboard?.writeText(b.dataset.copyPath);
        toast(`Copied ${b.dataset.copyPath}`, 'success');
      });
      main.querySelectorAll('[data-del-file]').forEach(b => b.onclick = () => deleteUploadedFile(b.dataset.delFile, b.dataset.sha));
    } else if (state.tab === 'tools') {
      titleEl.textContent = 'Web Tools';
      subEl.textContent = 'Manage Web Tools on the main page & Web Tools directory (clicking opens their Website URL)';
      main.innerHTML = `
        <div class="flex justify-between items-center">
          <span class="text-xs text-on-surface-secondary">${freeTools.length} web tools</span>
          <button id="add-tool-btn" type="button" class="px-3.5 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">+ Add Web Tool</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${freeTools.map((t, i) => `
            <div class="bg-surface border border-border rounded-xl p-4 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-medium text-on-surface truncate">${esc(t.name)}</span>
                  <span class="text-[11px] px-2 py-0.5 rounded bg-canvas border border-border text-on-surface-secondary">${esc(t.category)}</span>
                </div>
                <p class="text-xs text-on-surface-secondary mt-1 truncate">${esc(t.description)}</p>
                ${t.url ? `<p class="text-[11px] font-mono text-accent-hover mt-1 truncate">↗ ${esc(t.url)}</p>` : ''}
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
        const idx = Number(b.dataset.delTool);
        const removed = state.data.freeTools.splice(idx, 1)[0];
        saveDraft(); render();
        toast(`Deleted ${removed.name}`, 'info');
      });
    } else if (state.tab === 'about') {
      const a = state.data.about || FALLBACK_DATA.about;
      titleEl.textContent = 'About Page';
      subEl.textContent = 'Edit the founder profile, mission, and bio shown on HankStudio About page';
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
          founderInitials: String(fd.get('founderInitials')).trim() || 'HK',
          founderRole: String(fd.get('founderRole')).trim(),
          badge1: String(fd.get('badge1')).trim(),
          badge2: String(fd.get('badge2')).trim(),
          missionTitle: String(fd.get('missionTitle')).trim(),
          bio1: String(fd.get('bio1')).trim(),
          bio2: String(fd.get('bio2')).trim()
        };
        saveDraft();
        toast('About Page saved to draft', 'success');
      };
    } else if (state.tab === 'settings') {
      titleEl.textContent = 'Studio & GitHub Settings';
      subEl.textContent = 'Configure studio details and connect GitHub for live publishing';
      main.innerHTML = `
        <form id="studio-settings-form" class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
          <h3 class="text-sm font-semibold text-on-surface">Studio Information</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="text-xs text-on-surface-secondary">Studio Name
              <input name="name" value="${esc(studio.name)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
            <label class="text-xs text-on-surface-secondary">Tagline
              <input name="tagline" value="${esc(studio.tagline)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
            </label>
          </div>
          <label class="text-xs text-on-surface-secondary">Contact Email
            <input name="email" value="${esc(studio.email)}" class="mt-1 w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-on-surface" />
          </label>
          <div class="flex justify-end">
            <button type="submit" class="px-4 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">Save Studio Info</button>
          </div>
        </form>

        <form id="gh-settings-form" class="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
          <div>
            <h3 class="text-sm font-semibold text-on-surface">GitHub Live Publishing Connection</h3>
            <p class="text-xs text-on-surface-secondary mt-1">Stored only in your browser's localStorage. Required to push edits and upload files directly to <code class="font-mono text-accent-hover">HankStuidocom/HankStudio</code>.</p>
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
          <div class="flex justify-end gap-2">
            <button type="submit" class="px-4 py-2 rounded-lg bg-primary hover:bg-accent text-on-primary text-xs font-medium">Save GitHub Connection</button>
          </div>
        </form>
      `;

      main.querySelector('#studio-settings-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.data.studio.name = String(fd.get('name')).trim();
        state.data.studio.tagline = String(fd.get('tagline')).trim();
        state.data.studio.email = String(fd.get('email')).trim();
        saveDraft();
        toast('Studio info saved to draft', 'success');
      };

      main.querySelector('#gh-settings-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        saveGhConfig({
          owner: String(fd.get('owner')).trim(),
          repo: String(fd.get('repo')).trim(),
          branch: String(fd.get('branch')).trim(),
          token: String(fd.get('token')).trim()
        });
        toast('GitHub connection saved locally', 'success');
      };
    }

    if (window.lucide) lucide.createIcons();
  }

  /* -------------------- Boot -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.dev-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.tab));
    });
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
