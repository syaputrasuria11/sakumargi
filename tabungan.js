/* =========================================================================
   Saku Mahasiswa — halaman Menabung
   Tujuan tabungan + riwayat setoran/tarik. Data di localStorage.
   ========================================================================= */

(() => {
  'use strict';

  const { idr, idrNo, esc, uid, todayISO, formatDate, daysUntil, readStore, writeStore, toast } = window.Saku;

  const KEY = 'saku-margi.savings.v1';


  let goals = readStore(KEY, []).filter(isValidGoal);

  /* ---------- DOM ---------- */
  const $ = s => document.querySelector(s);
  const form = $('#goalForm');
  const nameInput = $('#goalName');
  const targetInput = $('#goalTarget');
  const dateInput = $('#goalDate');
  const noteInput = $('#goalNote');
  const grid = $('#goalGrid');
  const emptyEl = $('#emptyGoals');

  /* ---------- Model ---------- */
  function isValidGoal(g) {
    return g && typeof g.id === 'string' && typeof g.name === 'string'
      && Number.isFinite(g.target) && g.target > 0
      && Array.isArray(g.history);
  }

  function savedAmount(g) {
    return g.history.reduce((sum, h) => sum + (h.type === 'withdraw' ? -h.amount : h.amount), 0);
  }

  function save() { writeStore(KEY, goals); }


  /* ---------- Render ---------- */
  function renderSummary() {
    let saved = 0, target = 0;
    for (const g of goals) { saved += Math.max(0, savedAmount(g)); target += g.target; }
    const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    const remaining = Math.max(0, target - saved);

    $('#totalSaved').textContent = idr.format(saved);
    $('#totalTarget').textContent = idr.format(target);
    $('#totalPct').textContent = pct + '%';
    $('#totalRemaining').textContent = 'sisa ' + idr.format(remaining);
    $('#goalCount').textContent = goals.length + ' tujuan';
  }

  function goalCard(g) {
    const saved = savedAmount(g);
    const shownSaved = Math.max(0, saved);
    const pct = Math.min(100, Math.round((shownSaved / g.target) * 100));
    const remaining = Math.max(0, g.target - shownSaved);
    const done = shownSaved >= g.target;
    const days = daysUntil(g.targetDate);

    let timeInfo = '';
    if (done) timeInfo = 'Target tercapai!';
    else if (days != null) {
      if (days < 0) timeInfo = `lewat ${Math.abs(days)} hari`;
      else if (days === 0) timeInfo = 'target hari ini';
      else {
        const perDay = remaining / days;
        timeInfo = `${days} hari lagi · ~${idr.format(Math.ceil(perDay))}/hari`;
      }
    }

    const history = [...g.history].sort((a, b) => (a.date < b.date ? 1 : -1));

    return `
      <article class="goal-card ${done ? 'is-done' : ''}" data-id="${esc(g.id)}">
        <div class="goal-head">
          <div class="goal-title-wrap">
            <h3 class="goal-name">${esc(g.name)}</h3>
            ${g.targetDate ? `<span class="goal-date">${esc(formatDate(g.targetDate))}</span>` : ''}
          </div>
          <button class="tx-del tx-del-text" type="button" data-action="del-goal" data-id="${esc(g.id)}"
                  aria-label="Hapus tujuan ${esc(g.name)}" title="Hapus">Hapus</button>
        </div>

        <div class="goal-amounts">
          <strong>${idr.format(shownSaved)}</strong>
          <span class="goal-target">dari ${idr.format(g.target)}</span>
        </div>

        <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"
             aria-label="Progres ${pct}%">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>

        <div class="goal-meta">
          <span class="goal-pct">${pct}%</span>
          <span class="goal-remaining">${done ? 'lunas' : 'sisa ' + idr.format(remaining)}</span>
        </div>
        ${timeInfo ? `<p class="goal-time">${timeInfo}</p>` : ''}
        ${g.note ? `<p class="goal-note">${esc(g.note)}</p>` : ''}

        <!-- Tambah / Tarik -->
        <details class="goal-actions">
          <summary class="goal-actions-summary">Tambah / tarik dana</summary>
          <form class="form form-inline" data-action="contribute" data-id="${esc(g.id)}" novalidate>
            <div class="form-grid form-grid-3">
              <div class="field">
                <label class="field-label">Jenis</label>
                <select class="input" name="ctype" aria-label="Jenis">
                  <option value="add">Setor</option>
                  <option value="withdraw">Tarik</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Jumlah (Rp)</label>
                <input class="input" type="number" name="amount" placeholder="0" min="1" step="1" inputmode="numeric" required aria-label="Jumlah">
              </div>
              <div class="field">
                <label class="field-label">Tanggal</label>
                <input class="input" type="date" name="date" value="${todayISO()}" required aria-label="Tanggal">
              </div>
            </div>
            <div class="field" style="margin-top:10px">
              <input class="input" type="text" name="note" placeholder="Catatan (opsional)" maxlength="80" aria-label="Catatan">
            </div>
            <button class="btn btn-primary btn-sm" type="submit" style="margin-top:10px">Simpan</button>
          </form>
        </details>

        ${history.length ? `
        <details class="goal-history">
          <summary class="goal-actions-summary">Riwayat (${history.length})</summary>
          <ul class="hist-list">
            ${history.map(h => `
              <li class="hist-item ${h.type === 'withdraw' ? 'withdraw' : 'add'}">
                <span class="hist-main">
                  <span class="hist-amount">${idr.format(h.amount)}</span>
                  <span class="hist-meta">${esc(formatDate(h.date))}${h.note ? ' · ' + esc(h.note) : ''}</span>
                </span>
                <button class="tx-del tx-del-text" type="button" data-action="del-contrib" data-id="${esc(g.id)}" data-hid="${esc(h.id)}"
                        aria-label="Hapus riwayat" title="Hapus">Hapus</button>
              </li>
            `).join('')}
          </ul>
        </details>` : ''}
      </article>
    `;
  }

  function render() {
    renderSummary();
    const sorted = [...goals].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    grid.innerHTML = sorted.map(goalCard).join('');
    const showEmpty = goals.length === 0;
    emptyEl.hidden = !showEmpty;
    grid.hidden = showEmpty;
  }

  /* ---------- Actions ---------- */
  function addGoal(g) { goals.push(g); save(); render(); }

  function deleteGoal(id) {
    const g = goals.find(x => x.id === id);
    if (!g) return;
    if (!window.confirm(`Hapus tujuan "${g.name}" beserta riwayatnya?`)) return;
    goals = goals.filter(x => x.id !== id);
    save(); render(); toast('Tujuan dihapus');
  }

  function addContribution(goalId, { type, amount, date, note }) {
    const g = goals.find(x => x.id === goalId);
    if (!g) return;
    g.history.push({ id: uid(), type, amount, date, note, createdAt: new Date().toISOString() });
    save(); render();
    toast(type === 'withdraw' ? 'Dana ditarik' : 'Dana ditambahkan');
  }

  function deleteContribution(goalId, hid) {
    const g = goals.find(x => x.id === goalId);
    if (!g) return;
    g.history = g.history.filter(h => h.id !== hid);
    save(); render();
  }

  /* ---------- Events ---------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const target = Math.round(Number(targetInput.value));
    const targetDate = dateInput.value;
    const note = noteInput.value.trim();

    let ok = true;
    const mark = (el, bad) => { el.setAttribute('aria-invalid', bad ? 'true' : 'false'); if (bad) ok = false; };
    mark(nameInput, name.length === 0);
    mark(targetInput, !Number.isFinite(target) || target <= 0);

    if (!ok) { toast('Isi nama tujuan & target ya'); return; }

    addGoal({
      id: uid(), name, target,
      targetDate, note, history: [], createdAt: new Date().toISOString(),
    });

    form.reset();
    nameInput.focus();
    toast('Tujuan dibuat!');
  });

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'del-goal') deleteGoal(btn.dataset.id);
    else if (action === 'del-contrib') deleteContribution(btn.dataset.id, btn.dataset.hid);
  });

  grid.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-action="contribute"]');
    if (!f) return;
    e.preventDefault();
    const goalId = f.dataset.id;
    const type = f.querySelector('[name="ctype"]').value;
    const amount = Math.round(Number(f.querySelector('[name="amount"]').value));
    const date = f.querySelector('[name="date"]').value || todayISO();
    const note = (f.querySelector('[name="note"]').value || '').trim();

    if (!Number.isFinite(amount) || amount <= 0) { toast('Jumlah harus lebih dari 0'); return; }
    if (type === 'withdraw') {
      const g = goals.find(x => x.id === goalId);
      if (g && amount > savedAmount(g)) { toast('Tarikan melebihi dana terkumpul'); return; }
    }
    addContribution(goalId, { type, amount, date, note });
  });

  /* ---------- Init ---------- */
  render();
})();
