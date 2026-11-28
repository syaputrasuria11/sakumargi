/* Saku Mahasiswa — pagar login (jalan hanya kalau AUTH_ENABLED=true) */
(async function () {
  try {
    const A = window.SakuAuth;
    if (!A || !A.ready()) return;                 // demo tanpa Supabase → tidak paksa login

    // jangan pagari halaman login itu sendiri
    if (/login\.html$/.test(location.pathname)) return;

    const session = await A.getSession();
    if (!session) { location.replace('login.html'); return; }

    try { await A.saveProfile(session.user); } catch (e) { /* abaikan */ }
  } catch (e) { /* jangan matikan app karena gate */ }
})();
