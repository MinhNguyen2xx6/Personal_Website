// Google Sign-In, Remember Me Persistence & Cloud/Per-Account Sync for /learn/

(function () {
  const SESSION_LOCAL_KEY = 'minhng_learn_auth_session_v1';
  const REMEMBER_PREF_KEY = 'minhng_learn_auth_remember_v1';

  const cfg = window.LEARN_AUTH_CONFIG || {};
  const fbCfg = cfg.firebaseConfig || {};
  const hasFirebase = Boolean(fbCfg.apiKey && fbCfg.projectId && fbCfg.authDomain);
  const hasGsi = !hasFirebase && Boolean(cfg.googleClientId && String(cfg.googleClientId).trim());
  const mode = hasFirebase ? 'firebase' : (hasGsi ? 'gsi' : 'local');

  let currentUser = null; // { uid, name, email, photoURL, provider }
  let syncStatus = 'idle'; // 'idle' | 'syncing' | 'synced' | 'local' | 'error'
  let syncMessage = '';
  let fbAuth = null;
  let fbDb = null;
  let pushTimer = null;
  let unsubStorage = null;
  const listeners = new Set();

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getRememberPref() {
    try {
      const v = localStorage.getItem(REMEMBER_PREF_KEY);
      return v === null ? true : v === '1';
    } catch {
      return true;
    }
  }

  function setRememberPref(val) {
    try {
      localStorage.setItem(REMEMBER_PREF_KEY, val ? '1' : '0');
    } catch {
      // ignore
    }
  }

  function loadStoredSession() {
    try {
      const fromLocal = localStorage.getItem(SESSION_LOCAL_KEY);
      if (fromLocal) return JSON.parse(fromLocal);
      const fromSession = sessionStorage.getItem(SESSION_LOCAL_KEY);
      if (fromSession) return JSON.parse(fromSession);
    } catch {
      // ignore
    }
    return null;
  }

  function saveStoredSession(user, remember) {
    try {
      localStorage.removeItem(SESSION_LOCAL_KEY);
      sessionStorage.removeItem(SESSION_LOCAL_KEY);
      if (!user) return;
      const serialized = JSON.stringify(user);
      if (remember) {
        localStorage.setItem(SESSION_LOCAL_KEY, serialized);
      } else {
        sessionStorage.setItem(SESSION_LOCAL_KEY, serialized);
      }
    } catch {
      // ignore
    }
  }

  function notify() {
    listeners.forEach(fn => {
      try {
        fn({ user: currentUser, mode, syncStatus, syncMessage });
      } catch (err) {
        console.warn('Auth listener error:', err);
      }
    });
    updateSidebarAuthUi();
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Không tải được script: ${src}`));
      document.head.appendChild(s);
    });
  }

  function decodeJwtPayload(token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonStr = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonStr);
    } catch {
      return null;
    }
  }

  async function initFirebaseSdk() {
    const base = 'https://www.gstatic.com/firebasejs/10.12.5';
    await loadScriptOnce(`${base}/firebase-app-compat.js`);
    await loadScriptOnce(`${base}/firebase-auth-compat.js`);
    await loadScriptOnce(`${base}/firebase-firestore-compat.js`);

    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(fbCfg);
    }
    fbAuth = window.firebase.auth();
    fbDb = window.firebase.firestore();
  }

  async function pullFromFirestore(user) {
    if (!fbDb || !user || !user.uid) return;
    syncStatus = 'syncing';
    syncMessage = 'Đang đồng bộ...';
    notify();
    try {
      const ref = fbDb.collection('users').doc(user.uid).collection('learn_progress').doc('v1');
      const snap = await ref.get();
      if (snap.exists) {
        const remote = snap.data();
        if (remote && remote.state && window.LearnStorage && window.LearnStorage.mergeRemoteState) {
          window.LearnStorage.mergeRemoteState(remote.state);
        }
      }
      // Push merged state back so both local & cloud stay aligned
      await pushToFirestore(user);
    } catch (err) {
      console.warn('Firestore pull failed:', err);
      syncStatus = 'error';
      syncMessage = 'Lỗi đồng bộ Cloud';
      notify();
    }
  }

  async function pushToFirestore(user) {
    if (!fbDb || !user || !user.uid || !window.LearnStorage) return;
    syncStatus = 'syncing';
    syncMessage = 'Đang lưu Cloud...';
    notify();
    try {
      const ref = fbDb.collection('users').doc(user.uid).collection('learn_progress').doc('v1');
      const state = window.LearnStorage.exportState();
      await ref.set(
        {
          email: user.email || '',
          name: user.name || '',
          updatedAt: Date.now(),
          state
        },
        { merge: true }
      );
      syncStatus = 'synced';
      syncMessage = 'Đã đồng bộ Cloud';
      notify();
    } catch (err) {
      console.warn('Firestore push failed:', err);
      syncStatus = 'error';
      syncMessage = 'Chưa đồng bộ được Cloud';
      notify();
    }
  }

  function bindStorageAutoSync() {
    if (unsubStorage || !window.LearnStorage || !window.LearnStorage.subscribe) return;
    unsubStorage = window.LearnStorage.subscribe(() => {
      if (!currentUser) return;
      if (mode === 'firebase' && fbDb) {
        if (pushTimer) clearTimeout(pushTimer);
        syncStatus = 'syncing';
        syncMessage = 'Chờ đồng bộ...';
        notify();
        pushTimer = setTimeout(() => {
          pushToFirestore(currentUser);
        }, 1200);
      } else {
        syncStatus = 'local';
        syncMessage = 'Đã lưu trên máy';
        updateSidebarAuthUi();
      }
    });
  }

  async function applySignedInUser(user, opts = {}) {
    currentUser = user;
    if (window.LearnStorage && window.LearnStorage.setActiveUser) {
      window.LearnStorage.setActiveUser(user);
    }
    bindStorageAutoSync();
    removeAuthGate();

    if (mode === 'firebase' && fbDb && opts.skipPull !== true) {
      await pullFromFirestore(user);
    } else {
      syncStatus = mode === 'firebase' ? 'synced' : 'local';
      syncMessage = mode === 'firebase' ? 'Đã đồng bộ Cloud' : 'Lưu theo tài khoản (Local)';
      notify();
    }
  }

  function removeAuthGate() {
    const gate = document.getElementById('learn-auth-gate');
    if (gate) gate.remove();
    document.body.classList.remove('auth-gate-open');
  }

  function showGateError(msg) {
    const el = document.getElementById('learn-auth-error');
    if (!el) return;
    el.textContent = msg || '';
    el.style.display = msg ? 'block' : 'none';
  }

  function renderAuthGate() {
    if (document.getElementById('learn-auth-gate')) return;
    const rememberChecked = getRememberPref();

    const gate = document.createElement('div');
    gate.id = 'learn-auth-gate';
    gate.className = 'auth-gate-backdrop';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-label', 'Đăng nhập Google vào Learning Hub');

    const googleLogoSvg = `
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>
    `;

    let actionAreaHtml = '';
    if (mode === 'firebase') {
      actionAreaHtml = `
        <button class="google-signin-btn" type="button" id="learn-google-firebase-btn">
          ${googleLogoSvg}
          <span>Đăng nhập bằng tài khoản Google</span>
        </button>
        <div class="auth-mode-note">
          ☁️ Tiến độ đọc lí thuyết, trắc nghiệm, bookmark &amp; điểm thi thử sẽ được <strong>lưu và đồng bộ tự động trên Cloud</strong> theo tài khoản Google của bạn.
        </div>
      `;
    } else if (mode === 'gsi') {
      actionAreaHtml = `
        <div id="learn-gsi-btn-mount" style="display:flex;justify-content:center;min-height:44px;"></div>
        <div class="auth-mode-note">
          🔐 Xác thực trực tiếp qua <strong>Google Identity Services</strong>. Tiến độ được lưu riêng theo tài khoản Google trên trình duyệt này.
        </div>
      `;
    } else {
      actionAreaHtml = `
        <div class="auth-setup-banner">
          <div style="font-weight:700;margin-bottom:4px;">⚙️ Chưa cấu hình Firebase / Google OAuth Client ID</div>
          <div>Để bật popup <strong>Google Sign-In thật &amp; đồng bộ Cloud</strong>, hãy điền <code>firebaseConfig</code> (hoặc <code>googleClientId</code>) trong file <code>learn/js/auth-config.js</code>.</div>
        </div>
        <form id="learn-local-google-form" class="auth-local-form">
          <label class="auth-field-label" for="auth-local-email">Nhập Gmail của bạn (lưu tiến độ riêng theo tài khoản trên máy)</label>
          <input type="email" id="auth-local-email" class="notion-input" placeholder="tenban@gmail.com" required autocomplete="email">
          <input type="text" id="auth-local-name" class="notion-input" placeholder="Tên hiển thị (VD: Quang Minh)" autocomplete="name">
          <button class="google-signin-btn" type="submit">
            ${googleLogoSvg}
            <span>Tiếp tục với tài khoản này</span>
          </button>
        </form>
      `;
    }

    gate.innerHTML = `
      <div class="auth-gate-card">
        <div class="auth-gate-brand">
          <span class="workspace-logo" style="width:36px;height:36px;font-size:1.05rem;">M</span>
          <div>
            <div style="font-weight:700;font-size:1.05rem;">DevOps &amp; UIT Learning Hub</div>
            <div style="font-size:0.78rem;color:var(--text-muted);">minhng.id.vn / learn</div>
          </div>
        </div>

        <h2 class="auth-gate-title">Đăng nhập để lưu tiến độ học tập</h2>
        <p class="auth-gate-sub">
          Đăng nhập bằng tài khoản Google để ghi nhớ toàn bộ chương đã đọc, câu trắc nghiệm đã làm, câu đánh dấu và lịch sử thi thử 30p / 40p.
        </p>

        <div id="learn-auth-error" class="auth-gate-error" style="display:none;"></div>

        ${actionAreaHtml}

        <label class="auth-remember-row">
          <input type="checkbox" id="learn-remember-checkbox" ${rememberChecked ? 'checked' : ''}>
          <span><strong>Ghi nhớ đăng nhập</strong> (tự động vào thẳng khi mở lại trình duyệt)</span>
        </label>

        ${mode === 'local' && cfg.allowLocalFallbackWhenUnconfigured !== false ? `
          <div class="auth-gate-footer">
            <button class="pill-btn" type="button" id="learn-guest-continue-btn" style="width:100%;justify-content:center;">
              Tiếp tục nhanh chế độ Khách (lưu tạm trình duyệt) →
            </button>
          </div>
        ` : ''}
      </div>
    `;

    document.body.appendChild(gate);
    document.body.classList.add('auth-gate-open');

    const rememberEl = document.getElementById('learn-remember-checkbox');
    if (rememberEl) {
      rememberEl.addEventListener('change', () => setRememberPref(rememberEl.checked));
    }

    if (mode === 'firebase') {
      const btn = document.getElementById('learn-google-firebase-btn');
      if (btn) {
        btn.addEventListener('click', async () => {
          showGateError('');
          btn.disabled = true;
          const remember = rememberEl ? rememberEl.checked : true;
          setRememberPref(remember);
          try {
            const persistence = remember
              ? window.firebase.auth.Auth.Persistence.LOCAL
              : window.firebase.auth.Auth.Persistence.SESSION;
            await fbAuth.setPersistence(persistence);
            const provider = new window.firebase.auth.GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            await fbAuth.signInWithPopup(provider);
          } catch (err) {
            console.error('Google Sign-In error:', err);
            showGateError(`Đăng nhập thất bại: ${err && err.message ? err.message : 'Vui lòng thử lại.'}`);
            btn.disabled = false;
          }
        });
      }
    } else if (mode === 'gsi') {
      initGsiButton(rememberEl);
    } else {
      const form = document.getElementById('learn-local-google-form');
      if (form) {
        form.addEventListener('submit', e => {
          e.preventDefault();
          const email = (document.getElementById('auth-local-email')?.value || '').trim().toLowerCase();
          const rawName = (document.getElementById('auth-local-name')?.value || '').trim();
          if (!email || !email.includes('@')) {
            showGateError('Vui lòng nhập địa chỉ email hợp lệ.');
            return;
          }
          const remember = rememberEl ? rememberEl.checked : true;
          setRememberPref(remember);
          const name = rawName || email.split('@')[0];
          const user = {
            uid: 'local_' + email.replace(/[^a-z0-9]/g, '_'),
            name,
            email,
            photoURL: '',
            provider: 'local-email'
          };
          saveStoredSession(user, remember);
          applySignedInUser(user);
        });
      }

      const guestBtn = document.getElementById('learn-guest-continue-btn');
      if (guestBtn) {
        guestBtn.addEventListener('click', () => {
          const remember = rememberEl ? rememberEl.checked : true;
          setRememberPref(remember);
          const user = {
            uid: 'guest',
            name: 'Chế độ Khách',
            email: 'Lưu cục bộ trên trình duyệt',
            photoURL: '',
            provider: 'guest'
          };
          saveStoredSession(user, remember);
          applySignedInUser(user);
        });
      }
    }
  }

  async function initGsiButton(rememberEl) {
    try {
      await loadScriptOnce('https://accounts.google.com/gsi/client');
      const mount = document.getElementById('learn-gsi-btn-mount');
      if (!mount || !window.google || !window.google.accounts) return;

      window.google.accounts.id.initialize({
        client_id: String(cfg.googleClientId).trim(),
        callback: resp => {
          const payload = decodeJwtPayload(resp && resp.credential);
          if (!payload || !payload.sub) {
            showGateError('Không đọc được thông tin tài khoản Google.');
            return;
          }
          const remember = rememberEl ? rememberEl.checked : true;
          setRememberPref(remember);
          const user = {
            uid: 'google_' + payload.sub,
            name: payload.name || payload.email,
            email: payload.email || '',
            photoURL: payload.picture || '',
            provider: 'google-gsi'
          };
          saveStoredSession(user, remember);
          applySignedInUser(user);
        }
      });

      window.google.accounts.id.renderButton(mount, {
        theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'filled_black' : 'outline',
        size: 'large',
        width: 320,
        text: 'signin_with',
        locale: 'vi'
      });
    } catch (err) {
      showGateError(`Không tải được Google Sign-In: ${err.message}`);
    }
  }

  function updateSidebarAuthUi() {
    const slot = document.getElementById('sidebar-auth-slot');
    if (!slot) return;

    if (!currentUser) {
      slot.innerHTML = `
        <button class="sidebar-auth-login-btn" type="button" id="sidebar-open-auth-btn">
          <i class="fa-brands fa-google"></i>
          <span>Đăng nhập Google</span>
        </button>
      `;
      const btn = document.getElementById('sidebar-open-auth-btn');
      if (btn) btn.onclick = () => renderAuthGate();
      return;
    }

    const initials = (currentUser.name || currentUser.email || 'U').trim().charAt(0).toUpperCase();
    const avatarHtml = currentUser.photoURL
      ? `<img class="sidebar-auth-avatar" src="${escapeHtml(currentUser.photoURL)}" alt="${escapeHtml(currentUser.name)}" referrerpolicy="no-referrer">`
      : `<span class="sidebar-auth-avatar-fallback">${escapeHtml(initials)}</span>`;

    const syncIcon =
      syncStatus === 'synced' ? '☁️' :
      syncStatus === 'syncing' ? '🔄' :
      syncStatus === 'error' ? '⚠️' : '💾';

    const syncLabel = syncMessage || (mode === 'firebase' ? 'Đã đồng bộ Cloud' : 'Lưu theo tài khoản');

    slot.innerHTML = `
      <div class="sidebar-auth-card">
        <div class="sidebar-auth-top">
          ${avatarHtml}
          <div class="sidebar-auth-info">
            <div class="sidebar-auth-name" title="${escapeHtml(currentUser.name)}">${escapeHtml(currentUser.name)}</div>
            <div class="sidebar-auth-email" title="${escapeHtml(currentUser.email)}">${escapeHtml(currentUser.email)}</div>
          </div>
        </div>
        <div class="sidebar-auth-meta">
          <span class="sidebar-sync-pill" title="${escapeHtml(syncLabel)}">${syncIcon} ${escapeHtml(syncLabel)}</span>
          <div style="display:flex;gap:4px;">
            ${mode === 'firebase' ? `<button class="icon-btn" type="button" id="sidebar-sync-now-btn" title="Đồng bộ ngay lên Cloud" style="width:24px;height:24px;font-size:0.72rem;"><i class="fa-solid fa-cloud-arrow-up"></i></button>` : ''}
            <button class="icon-btn" type="button" id="sidebar-signout-btn" title="Đăng xuất / Đổi tài khoản" style="width:24px;height:24px;font-size:0.72rem;"><i class="fa-solid fa-right-from-bracket"></i></button>
          </div>
        </div>
      </div>
    `;

    const syncBtn = document.getElementById('sidebar-sync-now-btn');
    if (syncBtn) syncBtn.onclick = () => pushToFirestore(currentUser);

    const signoutBtn = document.getElementById('sidebar-signout-btn');
    if (signoutBtn) {
      signoutBtn.onclick = () => window.LearnAuth.signOut();
    }
  }

  async function init() {
    if (mode === 'firebase') {
      try {
        await initFirebaseSdk();
        fbAuth.onAuthStateChanged(async fbUser => {
          if (fbUser) {
            const user = {
              uid: fbUser.uid,
              name: fbUser.displayName || fbUser.email || 'Google User',
              email: fbUser.email || '',
              photoURL: fbUser.photoURL || '',
              provider: 'google-firebase'
            };
            await applySignedInUser(user);
          } else {
            currentUser = null;
            syncStatus = 'idle';
            if (window.LearnStorage && window.LearnStorage.setActiveUser) {
              window.LearnStorage.setActiveUser(null);
            }
            notify();
            if (cfg.requireLogin !== false) {
              renderAuthGate();
            }
          }
        });
      } catch (err) {
        console.error('Firebase init failed:', err);
        if (cfg.requireLogin !== false) {
          renderAuthGate();
          showGateError(`Lỗi khởi tạo Firebase: ${err.message}`);
        }
      }
      return;
    }

    // GIS or Local fallback mode
    const saved = loadStoredSession();
    if (saved && saved.uid) {
      await applySignedInUser(saved);
    } else if (cfg.requireLogin !== false) {
      renderAuthGate();
    } else {
      updateSidebarAuthUi();
    }
  }

  window.LearnAuth = {
    mode,
    init,
    getUser() {
      return currentUser;
    },
    getSyncStatus() {
      return { syncStatus, syncMessage, mode };
    },
    openAuthModal() {
      renderAuthGate();
    },
    syncNow() {
      if (mode === 'firebase' && currentUser) return pushToFirestore(currentUser);
      return Promise.resolve();
    },
    async signOut() {
      saveStoredSession(null, true);
      if (mode === 'firebase' && fbAuth) {
        try {
          await fbAuth.signOut();
        } catch (err) {
          console.warn('Firebase signOut error:', err);
        }
      }
      currentUser = null;
      syncStatus = 'idle';
      syncMessage = '';
      if (window.LearnStorage && window.LearnStorage.setActiveUser) {
        window.LearnStorage.setActiveUser(null);
      }
      notify();
      if (cfg.requireLogin !== false) {
        renderAuthGate();
      }
    },
    onAuthChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    refreshSidebarSlot: updateSidebarAuthUi
  };
})();
