/* Saku Mahasiswa — konfigurasi Supabase (PUBLIC anon key saja; JANGAN service_role key) */
window.SUPABASE_CONFIG = {
  // dari Supabase: Project Settings → API
  url: 'https://vvibifhrqbmualsfamti.supabase.co',
  anonKey: 'YOUR-SUPABASE-ANON-KEY',          // "anon public" key; aman di frontend KALAU RLS ketat; JANGAN service_role

  // jadikan true SETELAH project + schema + provider disiapkan; selama false app jalan tanpa login
  authEnabled: false,

  // URL redirect OAuth (login.html di folder app); daftarkan juga di Supabase Auth → URL Configuration
  redirectTo: (function () {
    try { return new URL('login.html', window.location.href).href; } catch (e) { return window.location.href; }
  })(),

  // admin: daftar email admin (UX saja). Keamanan SEBENARNYA di RLS `is_admin` di DB.
  adminEmails: ['you@example.com'],
};
