/* Saku Mahasiswa — konfigurasi Supabase (PUBLIC anon key saja; JANGAN service_role key) */
window.SUPABASE_CONFIG = {
  // dari Supabase: Project Settings → API
  url: 'https://vvibifhrqbmualsfamti.supabase.co',
  anonKey: 'sb_publishable_wbr63y0m8eVvR7RKOHtWIw_xrQlZYD9',   // publishable key; aman di frontend KALAU RLS ketat; JANGAN sb_secret

  // jadikan true SETELAH project + schema + provider disiapkan; selama false app jalan tanpa login
  authEnabled: true,

  // URL redirect OAuth (login.html di folder app); daftarkan juga di Supabase Auth → URL Configuration
  redirectTo: (function () {
    try { return new URL('login.html', window.location.href).href; } catch (e) { return window.location.href; }
  })(),

  // admin: daftar email admin (UX saja). Keamanan SEBENARNYA di RLS `is_admin` di DB.
  adminEmails: ['you@example.com'],
};
