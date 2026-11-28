/* Saku Mahasiswa — lapisan auth Supabase */

window.SakuAuth = (() => {
  const cfg = window.SUPABASE_CONFIG || {};
  let sb = null;

  function ready() {
    return !!(cfg.authEnabled && cfg.url && cfg.anonKey
      && !String(cfg.anonKey).startsWith('YOUR')
      && !String(cfg.url).includes('YOUR-PROJECT'));
  }

  function client() {
    if (!ready()) return null;
    if (sb) return sb;
    if (!window.supabase || !window.supabase.createClient) throw new Error('supabase-js belum dimuat');
    sb = window.supabase.createClient(cfg.url, cfg.anonKey);
    return sb;
  }

  async function getSession() {
    const c = client(); if (!c) return null;
    const { data } = await c.auth.getSession();
    return data ? data.session : null;
  }

  async function getUser() {
    const c = client(); if (!c) return null;
    const { data } = await c.auth.getUser();
    return data ? data.user : null;
  }

  function onAuthStateChange(cb) {
    const c = client(); if (!c) return { data: { subscription: { unsubscribe() {} } } };
    return c.auth.onAuthStateChange(cb);
  }

  async function signUpEmail(email, password, name) {
    const c = client(); if (!c) throw new Error('Supabase belum dikonfigurasi');
    const { data, error } = await c.auth.signUp({
      email, password,
      options: { emailRedirectTo: cfg.redirectTo, data: { name } },
    });
    if (error) throw error;
    return data;
  }

  async function signInEmail(email, password) {
    const c = client(); if (!c) throw new Error('Supabase belum dikonfigurasi');
    const { data, error } = await c.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  // ---- Tanpa email: username + sandi (email SINTETIS untuk Supabase; provider Email aktif + Confirm email MATI) ----
  function usernameToEmail(name) {
    const slug = String(name || '').trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'user';
    return slug + '@sakumahasiswa.local';
  }

  async function signUpUsername(name, password) {
    const c = client(); if (!c) throw new Error('Supabase belum dikonfigurasi');
    const { data, error } = await c.auth.signUp({
      email: usernameToEmail(name), password,
      options: { data: { name, username: name }, emailRedirectTo: cfg.redirectTo },
    });
    if (error) throw error;
    return data;
  }

  async function signInUsername(name, password) {
    const c = client(); if (!c) throw new Error('Supabase belum dikonfigurasi');
    const { data, error } = await c.auth.signInWithPassword({ email: usernameToEmail(name), password });
    if (error) throw error;
    return data;
  }

  // ADMIN check: is_admin di DB (RLS jadi penjaga sebenarnya) atau adminUsers/email allowlist
  async function isAdmin(user) {
    const c = client(); if (!c || !user) return false;
    try {
      const { data } = await c.from('users').select('is_admin').eq('id', user.id).single();
      if (data && data.is_admin) return true;
    } catch (e) { /* abaikan */ }
    const meta = user.user_metadata || {};
    const candidates = [meta.name, meta.username, meta.full_name, user.email].filter(Boolean).map(s => String(s).toLowerCase());
    const admins = (cfg.adminUsers || cfg.adminEmails || []).map(s => String(s).toLowerCase());
    return candidates.some(x => admins.includes(x)) || isAdminEmail(user.email);
  }

  async function signInOAuth(provider) {           // (tidak dipakai lagi di UI; butuh provider di Supabase)
    const c = client(); if (!c) throw new Error('Supabase belum dikonfigurasi');
    const { data, error } = await c.auth.signInWithOAuth({
      provider,
      options: { redirectTo: cfg.redirectTo },
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const c = client(); if (!c) return;
    await c.auth.signOut();
  }

  // simpan/refresh profil di public.users (tabel dibuat di supabase-schema.sql)
  async function saveProfile(user) {
    const c = client(); if (!c || !user) return;
    const meta = user.user_metadata || {};
    const appMeta = user.app_metadata || {};
    const row = {
      id: user.id,
      email: user.email || null,
      username: meta.username || meta.name || null,
      name: meta.name || meta.full_name || meta.user_name || null,
      avatar_url: meta.avatar_url || meta.picture || null,
      provider: appMeta.provider || (appMeta.providers && appMeta.providers[0]) || 'email',
      last_login_at: new Date().toISOString(),
    };
    await c.from('users').upsert(row, { onConflict: 'id' });
  }

  function isAdminEmail(email) {
    if (!email) return false;
    return (cfg.adminEmails || []).map(e => e.toLowerCase()).includes(String(email).toLowerCase());
  }

  return { ready, client, getSession, getUser, onAuthStateChange, signUpEmail, signInEmail, signUpUsername, signInUsername, signInOAuth, signOut, saveProfile, isAdmin, isAdminEmail, usernameToEmail, cfg };
})();
