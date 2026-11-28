/* Saku Mahasiswa — Login admin private (nama + sandi + perkuat sandi; tanpa email; tanpa Google/Facebook) */

(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const form = $('#adminForm');
  const nameInput = $('#name');
  const passInput = $('#password');
  const confirmInput = $('#confirm');
  const confirmField = $('#confirmField');
  const submitBtn = $('#submitBtn');
  const toggleMode = $('#toggleMode');
  const modeText = $('#modeText');
  const notice = $('#notice');

  let mode = 'login';

  function say(msg, isError) {
    notice.hidden = !msg; notice.textContent = msg || '';
    notice.style.borderColor = isError ? 'var(--expense)' : 'var(--line)';
    notice.style.color = isError ? 'var(--expense)' : 'var(--muted)';
  }

  function setMode(m) {
    mode = m; const registering = m === 'register';
    confirmField.hidden = !registering; confirmInput.required = registering;
    submitBtn.textContent = registering ? 'Daftar admin' : 'Masuk admin';
    modeText.textContent = registering ? 'Sudah punya akun admin?' : 'Belum punya akun admin?';
    toggleMode.textContent = registering ? 'Masuk admin' : 'Daftar admin';
    say('');
  }

  toggleMode.addEventListener('click', () => setMode(mode === 'login' ? 'register' : 'login'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const A = window.SakuAuth;
    if (!A || !A.ready()) { say('Supabase belum dikonfigurasi.', true); return; }

    const name = nameInput.value.trim();
    const password = passInput.value;
    const confirm = confirmInput.value;
    if (!name) { say('Isi nama admin.', true); return; }
    if (password.length < 6) { say('Sandi minimal 6 karakter.', true); return; }
    if (mode === 'register' && password !== confirm) { say('Sandi & perkuat sandi tidak sama.', true); return; }

    submitBtn.disabled = true;
    try {
      let user;
      if (mode === 'register') {
        const data = await A.signUpUsername(name, password);
        if (data.user && !data.session) { say('Akun admin dibuat; matikan "Confirm email" + set is_admin=true, lalu Masuk admin.'); return; }
        user = data.user;
      } else {
        const data = await A.signInUsername(name, password);
        user = data.user;
      }
      await A.saveProfile(user);

      // verifikasi admin: RLS + is_admin; hanya kamu
      const isAdmin = await A.isAdmin(user);
      if (!isAdmin) { await A.signOut(); say('Bukan admin / akses ditolak.', true); return; }

      location.replace('admin.html'); return;
    } catch (err) { say(String(err.message || err), true); }
    finally { submitBtn.disabled = false; }
  });
})();
