/* Saku Mahasiswa — logout */

(function () {
  'use strict';

  function wire() {
    var btn = document.getElementById('logoutBtn');
    if (!btn) return;

    btn.addEventListener('click', async function () {
      try { if (window.SakuAuth && window.SakuAuth.signOut) await window.SakuAuth.signOut(); } catch (e) { /* abaikan */ }
      // bersihkan jejak supabase di localStorage (kalau ada)
      try {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('sb-') === 0) localStorage.removeItem(k); });
      } catch (e) { /* abaikan */ }
      var to = btn.getAttribute('data-logout-to') || 'login.html';
      window.location.replace(to);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
