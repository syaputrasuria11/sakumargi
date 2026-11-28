/* Saku Mahasiswa — halaman admin: daftar pengguna dari public.users */

(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const fmt = iso => { try { return new Date(iso).toLocaleString('id-ID'); } catch { return iso || '—'; } };

  async function load() {
    const A = window.SakuAuth;
    const notice = $('#notice');
    const tbody = $('#userTable tbody');

    if (!A || !A.ready()) {
      notice.hidden = false; notice.textContent = 'Supabase belum dikonfigurasi (supabase-config.js + AUTH_ENABLED).';
      return;
    }

    const session = await A.getSession();
    if (!session) { location.replace('login.html'); return; }

    const me = session.user;
    $('#me').textContent = (me.user_metadata && (me.user_metadata.name || me.user_metadata.username)) || me.email || '—';

    // ADMIN CHECK (RLS jadi penjaga sebenarnya): is_admin di DB atau adminUsers allowlist; TANPA email
    const isAdmin = await A.isAdmin(me);
    if (!isAdmin) {
      notice.hidden = false; notice.textContent = 'Kamu bukan admin. (Akses ditolak.)';
      $('#userTable').hidden = true; return;
    }

    const { data, error } = await A.client()
      .from('users')
      .select('id, email, name, provider, avatar_url, created_at, last_login_at, is_admin')
      .order('created_at', { ascending: false });

    if (error) { notice.hidden = false; notice.textContent = String(error.message || error); return; }

    const users = data || [];
    $('#totalUsers').textContent = users.length;
    const today = new Date().toISOString().slice(0, 10);
    $('#todayUsers').textContent = users.filter(u => (u.created_at || '').slice(0, 10) === today).length;

    const empty = users.length === 0;
    $('#emptyUsers').hidden = !empty; $('#userTable').hidden = empty;

    tbody.innerHTML = users.map(u => `
      <tr>
        <td>${esc(u.username || u.name || '—')}</td>
        <td>${esc(u.provider || '—')}</td>
        <td>${esc(fmt(u.created_at))}</td>
        <td>${esc(fmt(u.last_login_at))}</td>
        <td>${u.is_admin ? '✓' : ''}</td>
      </tr>
    `).join('');
  }

  $('#refresh').addEventListener('click', load);
  load();
})();
