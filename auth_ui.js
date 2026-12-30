/* ==========================================================================
   Authentication Gate & Session Manager — Find Your Startup
   - Asks visitors to Sign In or Create Account before entering the app
   - Verifies & persists accounts + login history via /api/auth (private Blob)
   - HttpOnly HMAC-signed session cookie (30-day persistence, zero client passwords)
   ========================================================================== */
(function () {
  const auth = {
    mode: 'signin', // 'signin' | 'signup'
    user: null,
    onAuthenticated: null,
    showToast: (m) => console.log(m),
  };

  function el(id) { return document.getElementById(id); }

  function setStatus(msg, kind = 'err') {
    const box = el('authStatusMsg');
    if (!box) return;
    if (!msg) {
      box.className = 'al-status hidden';
      box.textContent = '';
      return;
    }
    box.className = `al-status ${kind === 'ok' ? 'ok' : 'err'}`;
    box.textContent = msg;
  }

  function applyMode(mode) {
    auth.mode = mode === 'signup' ? 'signup' : 'signin';
    const isSignup = auth.mode === 'signup';
    el('authTabSignIn')?.classList.toggle('active', !isSignup);
    el('authTabSignUp')?.classList.toggle('active', isSignup);
    el('authSignupFields')?.classList.toggle('hidden', !isSignup);
    const nameInput = el('authName');
    if (nameInput) nameInput.required = isSignup;
    const submitBtn = el('authSubmitBtn');
    if (submitBtn) submitBtn.textContent = isSignup ? 'Create Account & Enter' : 'Sign In & Enter';
    const pwInput = el('authPassword');
    if (pwInput) pwInput.autocomplete = isSignup ? 'new-password' : 'current-password';
    const sub = el('authSub');
    if (sub) {
      sub.textContent = isSignup
        ? 'Create your free account to explore 224 deep-tech startups + 113 companies across South India.'
        : 'Sign in to access 224 deep-tech startups + 113 companies, live hiring hub, direct careers pages & verified HR emails.';
    }
    setStatus('');
  }

  function showGate(hintMsg = '') {
    const gate = el('authGate');
    if (gate) gate.classList.remove('hidden');
    document.body.classList.add('auth-locked');
    setStatus(hintMsg || '', 'err');
  }

  function hideGate() {
    const gate = el('authGate');
    if (gate) gate.classList.add('hidden');
    document.body.classList.remove('auth-locked');
  }

  function updateUserBadge() {
    const chip = el('userAccountChip');
    const signInBtn = el('signInBtn');
    const nameEl = el('userChipName');
    const avatarEl = el('userChipAvatar');
    if (signInBtn) {
      signInBtn.classList.toggle('hidden', Boolean(auth.user));
    }
    if (!chip) return;
    if (auth.user) {
      const display = (auth.user.name || auth.user.email || 'U').trim();
      if (nameEl) nameEl.textContent = display.split(/\s+/)[0].slice(0, 14);
      if (avatarEl) avatarEl.textContent = display[0].toUpperCase();
      chip.title = `${auth.user.name || 'User'} (${auth.user.email}) — Click to Sign Out`;
      chip.classList.remove('hidden');
    } else {
      chip.classList.add('hidden');
    }
  }

  async function checkSession() {
    try {
      const res = await fetch('/api/auth', { method: 'GET', credentials: 'same-origin' });
      if (!res.ok) {
        auth.user = null;
        updateUserBadge();
        return null;
      }
      const data = await res.json();
      if (data?.authenticated && data.user) {
        auth.user = data.user;
        updateUserBadge();
        hideGate();
        if (typeof auth.onAuthenticated === 'function') auth.onAuthenticated(data.user);
        return data.user;
      }
      auth.user = null;
      updateUserBadge();
      return null;
    } catch {
      auth.user = null;
      updateUserBadge();
      return null;
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const isSignup = auth.mode === 'signup';
    const email = (el('authEmail')?.value || '').trim();
    const password = el('authPassword')?.value || '';
    const name = (el('authName')?.value || '').trim();
    const role = el('authRole')?.value || '';
    const statePref = el('authState')?.value || 'All South India';

    if (isSignup && name.length < 2) {
      setStatus('Please enter your full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setStatus('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setStatus('Password must be at least 6 characters.');
      return;
    }

    const btn = el('authSubmitBtn');
    const prevLabel = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = isSignup ? 'Creating account...' : 'Signing in...'; }
    setStatus('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isSignup
          ? { action: 'signup', name, email, password, role, state: statePref }
          : { action: 'login', email, password }
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data.error || 'Authentication failed. Please check your details.');
        return;
      }
      auth.user = data.user;
      updateUserBadge();
      const pw = el('authPassword');
      if (pw) pw.value = '';
      setStatus(`Welcome, ${auth.user?.name || auth.user?.email}!`, 'ok');
      setTimeout(() => {
        hideGate();
        auth.showToast(`Signed in as ${auth.user?.name || auth.user?.email}`);
        if (typeof auth.onAuthenticated === 'function') auth.onAuthenticated(auth.user);
      }, 280);
    } catch {
      setStatus('Could not reach sign-in server. Please check your internet connection and retry.');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = prevLabel; }
    }
  }

  function setAcctStatus(msg, kind = 'err') {
    const box = el('acctStatusMsg');
    if (!box) return;
    if (!msg) {
      box.className = 'al-status hidden';
      box.textContent = '';
      return;
    }
    box.className = `al-status ${kind === 'ok' ? 'ok' : 'err'}`;
    box.textContent = msg;
  }

  function openAccountModal() {
    if (!auth.user) return;
    const modal = el('accountBackdrop');
    if (!modal) return;
    if (el('acctNameVal')) el('acctNameVal').textContent = auth.user.name || '—';
    if (el('acctEmailVal')) el('acctEmailVal').textContent = auth.user.email || '—';
    if (el('acctRoleVal')) el('acctRoleVal').textContent = auth.user.role || '—';
    if (el('acctStateVal')) el('acctStateVal').textContent = auth.user.state || 'All South India';
    el('acctDeleteConfirm')?.classList.add('hidden');
    setAcctStatus('');
    modal.classList.remove('hidden');
  }

  function closeAccountModal() {
    el('accountBackdrop')?.classList.add('hidden');
    el('acctDeleteConfirm')?.classList.add('hidden');
    setAcctStatus('');
  }

  async function deleteAccount() {
    const yesBtn = el('acctDeleteYesBtn');
    const prev = yesBtn ? yesBtn.textContent : '';
    if (yesBtn) { yesBtn.disabled = true; yesBtn.textContent = 'Deleting...'; }
    setAcctStatus('');
    try {
      const res = await fetch('/api/auth', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAcctStatus(data.error || 'Could not delete account right now.');
        return;
      }
      auth.user = null;
      updateUserBadge();
      applyMode('signin');
      closeAccountModal();
      auth.showToast('Your account, subscription, and login history were deleted.');
    } catch {
      setAcctStatus('Could not reach server. Please try again.');
    } finally {
      if (yesBtn) { yesBtn.disabled = false; yesBtn.textContent = prev; }
    }
  }

  async function logout() {
    try {
      await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
    } catch { /* clear locally regardless */ }
    auth.user = null;
    updateUserBadge();
    applyMode('signin');
    closeAccountModal();
    auth.showToast('Signed out');
  }

  function init(opts = {}) {
    if (typeof opts.onAuthenticated === 'function') auth.onAuthenticated = opts.onAuthenticated;
    if (typeof opts.showToast === 'function') auth.showToast = opts.showToast;

    // Leave the site open while checking session; never block on load
    hideGate();
    applyMode('signin');
    updateUserBadge();

    el('signInBtn')?.addEventListener('click', () => showGate());
    el('closeAuthGateBtn')?.addEventListener('click', hideGate);
    el('authGate')?.addEventListener('click', (e) => {
      if (e.target === el('authGate')) hideGate();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el('authGate')?.classList.contains('hidden')) {
        hideGate();
      }
      if (e.key === 'Escape' && !el('accountBackdrop')?.classList.contains('hidden')) {
        closeAccountModal();
      }
    });
    el('authTabSignIn')?.addEventListener('click', () => applyMode('signin'));
    el('authTabSignUp')?.addEventListener('click', () => applyMode('signup'));
    el('authForm')?.addEventListener('submit', handleSubmit);
    el('userAccountChip')?.addEventListener('click', openAccountModal);
    el('closeAccountBtn')?.addEventListener('click', closeAccountModal);
    el('accountBackdrop')?.addEventListener('click', (e) => {
      if (e.target === el('accountBackdrop')) closeAccountModal();
    });
    el('acctSignOutBtn')?.addEventListener('click', logout);
    el('acctDeleteBtn')?.addEventListener('click', () => {
      el('acctDeleteConfirm')?.classList.remove('hidden');
    });
    el('acctDeleteNoBtn')?.addEventListener('click', () => {
      el('acctDeleteConfirm')?.classList.add('hidden');
    });
    el('acctDeleteYesBtn')?.addEventListener('click', deleteAccount);

    checkSession();
  }

  window.AuthGate = {
    init,
    getUser: () => auth.user,
    logout,
    checkSession,
    showGate,
    hideGate,
  };
})();
