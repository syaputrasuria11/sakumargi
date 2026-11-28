/* Saku Mahasiswa — Login admin PRIVATE (hanya login, tidak ada daftar; nama + sandi; tanpa email; tanpa Google/Facebook; tanpa perkuat sandi) */

(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const form = $('#adminForm');
  const nameInput = $('#name');
  const passInput = $('#password');
  const submitBtn = $('#submitBtn');
  const notice = $('#notice');

  function say(msg, isError) {
    notice.hidden = !msg; notice.textContent = msg || '';
    notice.style.borderColor = isError ? 'var(--expense)' : 'var(--line)';
    notice.style.color = isError ? 'var(--expense)' : 'var(--muted)';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const A = window.SakuAuth;
    if (!A || !A.ready()) { say('Supabase belum dikonfigurasi.', true); return; }

    const name = nameInput.value.trim();
    const password = passInput.value;
    if (!name) { say('Isi nama admin.', true); return; }
    if (password.length < 6) { say('Sandi minimal 6 karakter.', true); return; }

    submitBtn.disabled = true;
    try {
      const data = await A.signInUsername(name, password);       // hanya login; tidak ada pendaftaran admin
      const user = data.user;
      await A.saveProfile(user);

      // admin PRIVATE: RLS `is_admin` + allowlist; hanya kamu
      const isAdmin = await A.isAdmin(user);
      if (!isAdmin) { await A.signOut(); say('Bukan admin / akses ditolak.', true); return; }

      location.replace('admin.html'); return;
    } catch (err) { say(String(err.message || err), true); }
    finally { submitBtn.disabled = false; }
  });
})();
