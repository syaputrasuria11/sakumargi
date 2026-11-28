/* Saku Mahasiswa — Masuk / Daftar (hanya nama + sandi; tanpa email, tanpa Google/Facebook, tanpa perkuat sandi) */

(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const form = $('#authForm');
  const nameInput = $('#name');
  const passInput = $('#password');
  const submitBtn = $('#submitBtn');
  const toggleMode = $('#toggleMode');
  const modeText = $('#modeText');
  const notice = $('#notice');

  let mode = 'login'; // 'login' | 'register'

  function say(msg, isError) {
    notice.hidden = !msg; notice.textContent = msg || '';
    notice.style.borderColor = isError ? 'var(--expense)' : 'var(--line)';
    notice.style.color = isError ? 'var(--expense)' : 'var(--muted)';
  }

  function setMode(m) {
    mode = m; const registering = m === 'register';
    submitBtn.textContent = registering ? 'Daftar' : 'Masuk';
    modeText.textContent = registering ? 'Sudah punya akun?' : 'Belum punya akun?';
    toggleMode.textContent = registering ? 'Masuk' : 'Daftar';
    passInput.setAttribute('autocomplete', registering ? 'new-password' : 'current-password');
    say('');
  }

  toggleMode.addEventListener('click', () => setMode(mode === 'login' ? 'register' : 'login'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const A = window.SakuAuth;
    if (!A || !A.ready()) { say('Supabase belum dikonfigurasi.', true); return; }

    const name = nameInput.value.trim();
    const password = passInput.value;
    if (!name) { say('Isi nama.', true); return; }
    if (password.length < 6) { say('Sandi minimal 6 karakter.', true); return; }

    submitBtn.disabled = true;
    try {
      if (mode === 'register') {
        const data = await A.signUpUsername(name, password);     // tanpa perkuat sandi; provider Email ON + konfirmasi email MATI
        if (data.user && !data.session) say('Akun dibuat. Matikan "Confirm email", lalu Masuk.');
        else { await A.saveProfile(data.user); location.replace('index.html'); return; }
      } else {
        const data = await A.signInUsername(name, password);
        await A.saveProfile(data.user);
        location.replace('index.html'); return;
      }
    } catch (err) { say(String(err.message || err), true); }
    finally { submitBtn.disabled = false; }
  });
})();
