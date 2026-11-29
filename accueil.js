// Welcome page — REAL authentication via MariaDB API
// Connects to Node.js server on localhost:3000

const API_URL = 'http://localhost:3000/api';

function h(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(child => child !== null));
  return node;
}

(() => {
  const setRole = role => { try { sessionStorage.setItem('dalila-role', role); } catch (e) {} };
  setRole(''); // arriving here (or logging out) closes the session
  try { ['afi-token', 'afi-role', 'afi-name'].forEach(key => localStorage.removeItem(key)); } catch (e) {}

  const login     = document.getElementById('login');
  const signup    = document.getElementById('signup');
  const form      = document.getElementById('login-form');
  const remember  = name => { try { sessionStorage.setItem('dalila-name', name); } catch (e) {} };

  document.querySelectorAll('[data-open]').forEach(button => button.onclick = () =>
    (button.dataset.open === 'login' ? login : signup).showModal());
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclose = () => dialog.querySelector('form').reset();
  });

  // ── Add show/hide password toggle to login modal
  const pwField = form.elements.password;
  if (pwField) {
    const wrap = pwField.parentNode;
    wrap.style.position = 'relative';
    const eyeBtn = document.createElement('button');
    eyeBtn.type = 'button';
    eyeBtn.textContent = '👁️';
    eyeBtn.style.cssText = 'position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:0;cursor:pointer;font-size:16px;opacity:.7';
    eyeBtn.onclick = () => {
      const show = pwField.type === 'password';
      pwField.type = show ? 'text' : 'password';
      eyeBtn.textContent = show ? '🙈' : '👁️';
    };
    wrap.style.display = 'flex'; wrap.style.alignItems = 'center';
    pwField.style.flex = '1';
    wrap.append(eyeBtn);
  }

  // ── Show error inside the login modal
  function showLoginError(msg) {
    let err = form.querySelector('.api-error');
    if (!err) {
      err = document.createElement('p');
      err.className = 'api-error';
      err.style.cssText = 'color:#e74c3c;font-size:12px;margin-top:8px;text-align:center;font-weight:600';
      form.append(err);
    }
    err.textContent = msg;
  }
  function clearLoginError() {
    const err = form.querySelector('.api-error');
    if (err) err.textContent = '';
  }

  // ── REAL LOGIN — calls MariaDB via API
  form.onsubmit = async event => {
    event.preventDefault();
    clearLoginError();
    const email    = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const submitBtn = form.querySelector('[type=submit], button:not([type=button])');
    const origText = submitBtn?.textContent;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Logging in…'; }

    try {
      const res  = await fetch(`${API_URL}/auth/login`, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Invalid credentials');

      // ✅ Save token and role
      try {
        localStorage.setItem('afi-token', data.token);
        localStorage.setItem('afi-role',  data.role);
        localStorage.setItem('afi-name',  data.name || '');
      } catch(e) {}

      remember(data.name || '');
      setRole(data.role);
      form.reset();
      login.close();

      // Redirect based on role
      const dest = {
        admin   : 'system.html',
        agent   : 'index.html',
        promoter: 'investor.html',
      }[data.role] || 'visitor.html';

      location.href = dest;

    } catch (err) {
      showLoginError('❌ ' + err.message);
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origText; }
    }
  };

  // ── REAL REGISTER — calls MariaDB via API
  const signupForm = document.getElementById('signup-form');
  signupForm.onsubmit = async event => {
    event.preventDefault();
    const { name, email, password, confirm } = signupForm.elements;
    const errEl = signupForm.querySelector('.error');

    if (password && confirm && password.value !== confirm.value) {
      if (errEl) errEl.textContent = t('mismatch');
      return;
    }

    const submitBtn = signupForm.querySelector('[type=submit], button:not([type=button])');
    const origText  = submitBtn?.textContent;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Creating…'; }
    if (errEl) errEl.textContent = '';

    try {
      const res  = await fetch(`${API_URL}/auth/register`, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({
          email   : email?.value.trim(),
          password: password?.value,
          name    : name?.value.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      const signedIn = await fetch(`${API_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.value.trim(), password: password.value }) });
      if (signedIn.ok) { try { localStorage.setItem('afi-token', (await signedIn.json()).token); } catch (e) {} }

      remember(name?.value.trim() || '');
      setRole('promoter');
      signupForm.reset();
      signup.close();
      location.href = 'investor.html';

    } catch (err) {
      if (errEl) errEl.textContent = '❌ ' + err.message;
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origText; }
    }
  };

  signupForm.oninput = () => {
    const errEl = signupForm.querySelector('.error');
    if (errEl) errEl.textContent = '';
  };
})();

// ---- language choice and scene settings (runs once the other scripts have built their controls)
document.addEventListener('DOMContentLoaded', () => {
  const gear  = document.querySelector('.gear');
  const sky   = document.querySelector('.skybar');
  const modes = [...sky.querySelectorAll('button:not(.pause)')];
  const pause = sky.querySelector('.pause');
  const pauseText = () => pause.textContent = t(document.body.classList.contains('paused') ? 'play' : 'pause');
  pause.addEventListener('click', pauseText);

  function apply(code) {
    language = code;
    try { localStorage.setItem('dalila-lang', code); } catch (e) {}
    const dir = code === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = code;
    document.querySelectorAll('[data-t]').forEach(node => node.textContent = t(node.dataset.t));
    document.querySelectorAll('.hero, dialog, .say, .palm').forEach(node => node.dir = dir);
    document.querySelectorAll('dialog .close').forEach(button => button.setAttribute('aria-label', t('close')));
    document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === code));
    document.querySelectorAll('.error').forEach(node => node.textContent = '');
    ['auto', 'dawn', 'day', 'dusk', 'night'].forEach((key, i) => modes[i].textContent = t(key));
    gear.title = t('settings');
    gear.setAttribute('aria-label', t('settings'));
    pauseText();
    document.dispatchEvent(new Event('dalila-language'));
  }

  gear.onclick = () => gear.setAttribute('aria-expanded', document.body.classList.toggle('show-sky'));
  document.querySelectorAll('[data-lang]').forEach(button => button.onclick = () => apply(button.dataset.lang));
  apply(language);
});
