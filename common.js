/* =========================================================================
   Saku Mahasiswa — utilitas bersama antar halaman
   ========================================================================= */

window.Saku = (() => {
  'use strict';

  const idr = new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  });
  const idrNo = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
  const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function uid() {
    return (crypto.randomUUID && crypto.randomUUID())
      || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  const pad = n => String(n).padStart(2, '0');

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function formatDate(iso) {
    const d = new Date(String(iso) + 'T00:00:00');
    return isNaN(d) ? String(iso || '') : dateFmt.format(d);
  }

  // selisih hari dari hari ini ke tanggal target (bisa negatif)
  function daysUntil(iso) {
    if (!iso) return null;
    const target = new Date(String(iso) + 'T00:00:00');
    if (isNaN(target)) return null;
    const now = new Date(); now.setHours(0, 0, 0, 0);
    return Math.round((target - now) / 86400000);
  }

  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      console.warn('Gagal membaca data tersimpan:', err);
      return fallback;
    }
  }

  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (err) { console.warn('Gagal menyimpan:', err); toast('Gagal menyimpan data'); return false; }
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  return { idr, idrNo, dateFmt, esc, uid, todayISO, formatDate, daysUntil, readStore, writeStore, toast };
})();
