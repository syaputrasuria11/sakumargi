/* Saku Mahasiswa — login / daftar + Google + Facebook */

(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const form = $('#authForm');
  const emailInput = $('#email');
  const passInput = $('#password');
  const nameInput = $('#name');
  const nameField = $('#nameField');
  const submitBtn = $('#submitBtn');
  const toggleMode = $('#toggleMode');
  const modeText = $('#modeText');
  const notice = $('#notice');

  let mode = 'login'; // 'login' | 'register'

  function say(msg, isError) {
    notice.hidden = !msg;
    notice.textContent = msg || '';
    notice.style.borderColor = isError ? 'var(--expense)' : 'var(--line)';
    notice.style.color = isError ? 'var(--expense)' : 'var(--muted)';
  }

  function setMode(m) {
    mode = m;
    const registering = m === 'register';
    nameField.hidden = !registering;
    submitBtn.textContent = registering ? 'Daftar' : 'Masuk';
    modeText.textContent = registering ? 'Sudah punya akun?' : 'Belum punya akun?';
    toggleMode.textContent = registering ? 'Masuk' : 'Daftar';
    passInput.setAttribute('autocomplete', registering ? 'new-password' : 'current-password');
    say('');
  }

  toggleMode.addEventListener('click', () => setMode(mode === 'login' ? 'register' : 'login'));

  // OAuth
  document.querySelectorAll('[data-oauth]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const A = window.SakuAuth;
      if (!A || !A.ready()) { say('Supabase belum dikonfigurasi (isi supabase-config.js + AUTH_ENABLED).', true); return; }
      try { say('Mengalihkan ke ' + btn.dataset.oauth + '…'); await A.signInOAuth(btn.dataset.oauth); }
      catch (e) { say(String(e.message || e), true); }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const A = window.SakuAuth;
    if (!A || !A.ready()) { say('Supabase belum dikonfigurasi (isi supabase-config.js + AUTH_ENABLED).', true); return; }

    const email = emailInput.value.trim();
    const password = passInput.value;
    const name = nameInput.value.trim();
    if (!email || !password) { say('Isi email & password.', true); return; }

    submitBtn.disabled = true;
    try {
      if (mode === 'register') {
        const data = await A.signUpEmail(email, password, name);
        if (data.user && !data.session) say('Cek email kamu untuk konfirmasi pendaftaran.');
        else { await A.saveProfile(data.user); location.replace('index.html'); return; }
      } else {
        const data = await A.signInEmail(email, password);
        await A.saveProfile(data.user);
        location.replace('index.html'); return;
      }
    } catch (err) {
      say(String(err.message || err), true);
    } finally { submitBtn.disabled = false; }
  });
})();
