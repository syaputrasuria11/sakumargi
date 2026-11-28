/* =========================================================================
   Saku Mahasiswa — logika pencatatan keuangan
   Data disimpan di localStorage browser. Tidak ada server.
   ========================================================================= */

(() => {
  'use strict';

  /* ---------------- Konfigurasi ---------------- */

  const STORAGE_KEY = 'saku-margi.transactions.v1';
  const LEGACY_STORAGE_KEYS = ['saku-pink.transactions.v1']; // migrasi otomatis dari nama lama

  const CATEGORIES = {
    income: [
      { name: 'Gaji',       icon: '💼' },
      { name: 'Bonus',      icon: '🎁' },
      { name: 'Freelance',  icon: '💻' },
      { name: 'Hadiah',     icon: '🎀' },
      { name: 'Investasi',  icon: '📈' },
      { name: 'Lainnya',    icon: '✨' },
    ],
    expense: [
      { name: 'Makanan & Minuman', icon: '🍰' },
      { name: 'Transportasi',      icon: '🚌' },
      { name: 'Belanja',           icon: '🛍️' },
      { name: 'Tagihan',           icon: '🧾' },
      { name: 'Hiburan',           icon: '🎬' },
      { name: 'Kesehatan',         icon: '🌿' },
      { name: 'Pendidikan',        icon: '📚' },
      { name: 'Cicilan',           icon: '💳' },
      { name: 'Lainnya',           icon: '✨' },
    ],
  };

  const ICON_BY_CATEGORY = {};
  [...CATEGORIES.income, ...CATEGORIES.expense].forEach(c => {
    ICON_BY_CATEGORY[c.name] = c.icon;
  });

  const idr = new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  });

  const dateFmt = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  /* ---------------- State ---------------- */

  let transactions = load();
  let filter = 'all';      // 'all' | 'income' | 'expense'
  let query = '';          // teks pencarian

  /* ---------------- DOM ---------------- */

  const $ = (sel) => document.querySelector(sel);

  const form        = $('#txForm');
  const titleInput  = $('#title');
  const amountInput = $('#amount');
  const catSelect   = $('#category');
  const dateInput   = $('#date');
  const noteInput   = $('#note');
  const list        = $('#txList');
  const emptyState  = $('#emptyState');
  const searchInput = $('#search');
  const exportBtn   = $('#exportBtn');
  const clearBtn    = $('#clearBtn');
  const toastEl     = $('#toast');

  const totalBalanceEl = $('#totalBalance');
  const totalIncomeEl  = $('#totalIncome');
  const totalExpenseEl = $('#totalExpense');
  const txCountEl      = $('#txCount');

  /* ---------------- Persistence ---------------- */

  function load() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      let migrated = false;

      // pindahkan data dari kunci nama lama bila kunci baru masih kosong
      if (raw == null) {
        for (const key of LEGACY_STORAGE_KEYS) {
          const legacy = localStorage.getItem(key);
          if (legacy != null) { raw = legacy; migrated = true; break; }
        }
      }

      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];

      const valid = parsed.filter(isValidTx); // buang data rusak

      // salin ke kunci baru; kunci lama dibiarkan sebagai cadangan
      if (migrated) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(valid)); } catch { /* abaikan */ }
      }

      return valid;
    } catch (err) {
      console.warn('Gagal membaca data tersimpan:', err);
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (err) {
      console.warn('Gagal menyimpan data:', err);
      toast('⚠️ Gagal menyimpan. Penyimpanan browser penuh?');
    }
  }

  function isValidTx(t) {
    return t && typeof t.id === 'string'
      && (t.type === 'income' || t.type === 'expense')
      && typeof t.title === 'string'
      && Number.isFinite(t.amount) && t.amount > 0
      && typeof t.date === 'string'
      && typeof t.category === 'string';
  }

  /* ---------------- Helpers ---------------- */

  function uid() {
    return (crypto.randomUUID && crypto.randomUUID())
      || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function formatDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return isNaN(d) ? iso : dateFmt.format(d);
  }

  function todayISO() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function iconFor(tx) {
    return ICON_BY_CATEGORY[tx.category] || (tx.type === 'income' ? '💰' : '💸');
  }

  /* ---------------- Kategori ---------------- */

  function currentType() {
    const checked = form.querySelector('input[name="type"]:checked');
    return checked ? checked.value : 'expense';
  }

  function renderCategories() {
    const type = currentType();
    const prev = catSelect.value;
    catSelect.innerHTML = CATEGORIES[type]
      .map(c => `<option value="${esc(c.name)}">${c.icon} ${esc(c.name)}</option>`)
      .join('');
    // pertahankan pilihan jika masih ada
    if (CATEGORIES[type].some(c => c.name === prev)) catSelect.value = prev;
  }

  /* ---------------- Rendering ---------------- */

  function renderSummary() {
    let income = 0, expense = 0;
    for (const t of transactions) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    }
    const balance = income - expense;

    totalIncomeEl.textContent = idr.format(income);
    totalExpenseEl.textContent = idr.format(expense);
    totalBalanceEl.textContent = idr.format(balance);
    txCountEl.textContent = `${transactions.length} catatan`;
  }

  function visibleTransactions() {
    const q = query.trim().toLowerCase();
    return transactions
      .filter(t => filter === 'all' || t.type === filter)
      .filter(t => {
        if (!q) return true;
        return [t.title, t.category, t.note || '', formatDate(t.date)]
          .join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        // terbaru dulu
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return (a.createdAt < b.createdAt) ? 1 : -1;
      });
  }

  function renderList() {
    const items = visibleTransactions();

    list.innerHTML = items.map(t => `
      <li class="tx ${t.type}" data-id="${esc(t.id)}">
        <span class="tx-icon" aria-hidden="true">${iconFor(t)}</span>
        <div class="tx-main">
          <div class="tx-title">${esc(t.title)}</div>
          <div class="tx-meta">
            <span class="chip">${esc(t.category)}</span>
            <span>${esc(formatDate(t.date))}</span>
            ${t.note ? `<span class="tx-note">· ${esc(t.note)}</span>` : ''}
          </div>
        </div>
        <div class="tx-side">
          <span class="tx-amount">${t.type === 'income' ? '+' : '−'}${idr.format(t.amount)}</span>
          <button class="tx-del" type="button" data-action="delete" data-id="${esc(t.id)}"
                  aria-label="Hapus catatan ${esc(t.title)}" title="Hapus">🗑️</button>
        </div>
      </li>
    `).join('');

    const showEmpty = items.length === 0;
    emptyState.hidden = !showEmpty;
    list.hidden = showEmpty;

    // teks empty state berbeda saat mencari
    emptyState.querySelector('.empty-title').textContent =
      transactions.length === 0 ? 'Belum ada catatan' : 'Tidak ditemukan';
    emptyState.querySelector('.empty-sub').textContent =
      transactions.length === 0
        ? 'Tambah transaksi pertamamu di atas, yuk!'
        : 'Coba kata kunci atau filter lain 🌸';
    emptyState.querySelector('.empty-art').textContent =
      transactions.length === 0 ? '🌷' : '🔍';
  }

  function render() { renderSummary(); renderList(); }

  /* ---------------- Aksi ---------------- */

  function addTransaction(tx) {
    transactions.push(tx);
    save();
    render();
  }

  function deleteTransaction(id) {
    const tx = transactions.find(t => t.id === id);
    transactions = transactions.filter(t => t.id !== id);
    save();
    render();
    if (tx) toast(`🗑️ "${tx.title}" dihapus`);
  }

  /* ---------------- Toast ---------------- */

  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }

  /* ---------------- Ekspor CSV ---------------- */

  function exportCSV() {
    if (transactions.length === 0) { toast('🌸 Belum ada data untuk diekspor'); return; }

    const header = ['Tanggal', 'Jenis', 'Judul', 'Kategori', 'Jumlah (IDR)', 'Catatan'];
    const rows = [...transactions]
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .map(t => [
        t.date,
        t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        t.title,
        t.category,
        t.amount,
        t.note || '',
      ]);

    const csvCell = v => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');

    // BOM agar Excel membaca UTF-8 dengan benar
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saku-margi-${todayISO()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('⬇️ CSV berhasil diunduh');
  }

  /* ---------------- Events ---------------- */

  // tipe transaksi berubah → perbarui kategori
  form.querySelectorAll('input[name="type"]').forEach(radio => {
    radio.addEventListener('change', renderCategories);
  });

  // submit form
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const amountRaw = amountInput.value.trim();
    const amount = Math.round(Number(amountRaw));
    const date = dateInput.value;
    const note = noteInput.value.trim();
    const type = currentType();
    const category = catSelect.value;

    // validasi sederhana + aria-invalid
    let ok = true;
    const mark = (el, bad) => { el.setAttribute('aria-invalid', bad ? 'true' : 'false'); if (bad) ok = false; };

    mark(titleInput, title.length === 0);
    mark(amountInput, amountRaw === '' || !Number.isFinite(amount) || amount <= 0);
    mark(dateInput, !date);

    if (!ok) { toast('🌸 Lengkapi judul, jumlah, dan tanggal ya'); return; }

    addTransaction({
      id: uid(),
      type,
      title,
      category,
      amount,
      date,
      note,
      createdAt: new Date().toISOString(),
    });

    form.reset();
    dateInput.value = todayISO();
    renderCategories();
    titleInput.focus();
    toast(type === 'income' ? '✨ Pemasukan dicatat!' : '✨ Pengeluaran dicatat!');
  });

  // hapus satu
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="delete"]');
    if (btn) deleteTransaction(btn.dataset.id);
  });

  // filter
  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.filter;
      document.querySelectorAll('.seg-btn').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderList();
    });
  });

  // pencarian
  searchInput.addEventListener('input', () => { query = searchInput.value; renderList(); });

  // ekspor
  exportBtn.addEventListener('click', exportCSV);

  // kosongkan semua
  clearBtn.addEventListener('click', () => {
    if (transactions.length === 0) { toast('🌸 Sudah kosong'); return; }
    const ok = window.confirm(`Hapus semua ${transactions.length} catatan? Tindakan ini tidak bisa dibatalkan.`);
    if (!ok) return;
    transactions = [];
    save();
    render();
    toast('🧹 Semua catatan dihapus');
  });

  /* ---------------- Init ---------------- */

  dateInput.value = todayISO();
  renderCategories();
  render();
})();
