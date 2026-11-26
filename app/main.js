// KasRumah — main.js: hash router + event wiring.
// Routes: #/ (dashboard), #/transaksi, #/anggaran, #/tabungan, #/tagihan, #/laporan.
import { MONTHS, CATEGORIES } from './data.js';
import { loadState, saveState, resetState, getMonth, setMonth, newId, monthLabel } from './store.js';
import { drawMonthlyBars, drawCategoryDonut } from './charts.js';
import { viewDashboard, viewTransactions, viewBudgets, viewGoals, viewBills, viewReports } from './views.js';

let state = loadState();
let txFilter = { q: '', category: '', type: 'expense' };
let notice = '';

const app = document.getElementById('app');
const monthSelect = document.getElementById('monthSelect');
monthSelect.innerHTML = MONTHS.map((m) => `<option value="${m.value}">${m.label}</option>`).join('');
monthSelect.value = getMonth();
monthSelect.addEventListener('change', () => {
  setMonth(monthSelect.value);
  render();
});

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || 'dashboard';
}

function drawCharts() {
  const trend = document.getElementById('chartTrend');
  if (trend) drawMonthlyBars(trend, JSON.parse(trend.dataset.history));
  const donut = document.getElementById('chartDonut');
  if (donut) drawCategoryDonut(donut, JSON.parse(donut.dataset.entries));
}

function render() {
  const r = route();
  const month = getMonth();
  let html = '';
  if (r === 'transaksi') html = viewTransactions(state, month, txFilter);
  else if (r === 'anggaran') html = viewBudgets(state, month);
  else if (r === 'tabungan') html = viewGoals(state);
  else if (r === 'tagihan') html = viewBills(state);
  else if (r === 'laporan') html = viewReports(state, month);
  else html = viewDashboard(state, month);
  app.innerHTML = (notice ? `<div class="notice" role="status">${notice}</div>` : '') + html;
  notice = '';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === (r === '' ? 'dashboard' : r));
  });
  document.title = 'KasRumah — ' + (r === 'dashboard' ? 'Beranda' : r[0].toUpperCase() + r.slice(1)) + ' · ' + monthLabel(month);
  drawCharts();
  wireView(r);
}

function rerender(msg) {
  if (msg) notice = msg;
  render();
}

/* ---------- wiring per view ---------- */
function wireView(r) {
  // Add transaction
  const addForm = document.getElementById('addTxForm');
  if (addForm) {
    const typeSel = addForm.querySelector('#txType');
    const catSel = addForm.querySelector('#txCat');
    const syncCat = () => { catSel.disabled = typeSel.value === 'income'; };
    typeSel.addEventListener('change', syncCat);
    syncCat();
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(addForm);
      const amount = Math.round(Number(fd.get('amount')));
      if (!amount || amount <= 0) return;
      if (fd.get('type') === 'income') {
        state.incomes.push({ id: newId('inc'), date: String(fd.get('date')), desc: String(fd.get('desc')).trim(), amount });
        saveState(state);
        rerender('Pemasukan ' + fd.get('desc') + ' tersimpan.');
      } else {
        state.transactions.push({ id: newId('t'), date: String(fd.get('date')), desc: String(fd.get('desc')).trim(), category: String(fd.get('category')), amount });
        saveState(state);
        rerender('Pengeluaran tersimpan. Total dan grafik ikut berubah.');
      }
    });
  }

  // Transaction filters
  const q = document.getElementById('fltQ');
  if (q) {
    q.addEventListener('input', () => { txFilter.q = q.value; refreshTxList(); });
    document.getElementById('fltCat').addEventListener('change', (e) => { txFilter.category = e.target.value; refreshTxList(); });
    document.getElementById('fltType').addEventListener('change', (e) => { txFilter.type = e.target.value; txFilter.category = ''; refreshTxList(); });
  }

  // Edit transaction dialog
  const editForm = document.getElementById('editTxForm');
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(editForm);
      const id = String(fd.get('id'));
      const kind = String(fd.get('kind'));
      const list = kind === 'income' ? state.incomes : state.transactions;
      const item = list.find((x) => x.id === id);
      if (!item) return;
      item.date = String(fd.get('date'));
      item.desc = String(fd.get('desc')).trim();
      item.amount = Math.round(Number(fd.get('amount')));
      if (kind === 'expense') item.category = String(fd.get('category'));
      saveState(state);
      document.getElementById('editDialog').close();
      rerender('Transaksi diperbarui.');
    });
  }

  // Budget forms
  document.querySelectorAll('.budget-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const limit = Math.round(Number(new FormData(form).get('limit')));
      if (limit < 0 || Number.isNaN(limit)) return;
      const b = state.budgets.find((x) => x.category === form.dataset.category);
      if (b) { b.limit = limit; saveState(state); rerender('Batas anggaran ' + b.category + ' diubah menjadi Rp' + limit.toLocaleString('id-ID') + '.'); }
    });
  });

  // Goal contribution forms
  document.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Math.round(Number(new FormData(form).get('amount')));
      if (!amount || amount <= 0) return;
      const g = state.goals.find((x) => x.id === form.dataset.id);
      if (g) {
        g.saved += amount;
        saveState(state);
        rerender('Rp' + amount.toLocaleString('id-ID') + ' ditambahkan ke ' + g.name + '. Total terkumpul sekarang Rp' + g.saved.toLocaleString('id-ID') + '.');
      }
    });
  });

  // Add goal form
  const goalForm = document.getElementById('addGoalForm');
  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(goalForm);
      state.goals.push({
        id: newId('g'),
        name: String(fd.get('name')).trim(),
        target: Math.round(Number(fd.get('target'))),
        saved: Math.round(Number(fd.get('saved')) || 0),
        deadline: String(fd.get('deadline')),
        note: 'Tujuan baru keluarga Hartono.',
      });
      saveState(state);
      rerender('Tujuan tabungan baru dibuat.');
    });
  }

  // Add bill form
  const billForm = document.getElementById('addBillForm');
  if (billForm) {
    billForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(billForm);
      state.bills.push({
        id: newId('b'),
        name: String(fd.get('name')).trim(),
        amount: Math.round(Number(fd.get('amount'))),
        due: String(fd.get('due')),
        paid: false,
        recurring: String(fd.get('recurring')),
      });
      saveState(state);
      rerender('Tagihan baru ditambahkan.');
    });
  }
}

function refreshTxList() {
  // Re-render only the transactions view, keeping the filter inputs' focus
  // by restoring the search value and cursor position afterwards.
  const month = getMonth();
  const activeId = document.activeElement && document.activeElement.id;
  const selStart = document.activeElement && document.activeElement.selectionStart;
  app.innerHTML = viewTransactions(state, month, txFilter);
  drawCharts();
  wireView('transaksi');
  if (activeId) {
    const el = document.getElementById(activeId);
    if (el) {
      el.focus();
      if (selStart != null && el.setSelectionRange) { try { el.setSelectionRange(selStart, selStart); } catch (e) {} }
    }
  }
}

// Global delegated clicks: pay/unpay bill, edit/delete transaction, reset, close dialog.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'pay-bill' || action === 'unpay-bill') {
    const b = state.bills.find((x) => x.id === btn.dataset.id);
    if (b) {
      b.paid = action === 'pay-bill';
      if (b.paid) {
        const lower = b.name.toLowerCase();
        const category = lower.includes('listrik') || lower.includes('air') ? 'Listrik & Air'
          : lower.includes('internet') ? 'Internet & HP'
          : lower.includes('bpjs') || lower.includes('kesehatan') ? 'Kesehatan'
          : lower.includes('spp') || lower.includes('sekolah') ? 'Sekolah Anak'
          : lower.includes('motor') ? 'Transport'
          : lower.includes('streaming') || lower.includes('film') ? 'Hiburan'
          : 'Lainnya';
        state.transactions.push({ id: newId('t'), date: b.due, desc: 'Bayar tagihan — ' + b.name, category, amount: b.amount });
      }
      saveState(state);
      rerender(b.paid ? b.name + ' ditandai lunas dan dicatat sebagai pengeluaran.' : b.name + ' dikembalikan ke belum lunas.');
    }
  } else if (action === 'delete-tx') {
    const list = btn.dataset.kind === 'income' ? state.incomes : state.transactions;
    const idx = list.findIndex((x) => x.id === btn.dataset.id);
    if (idx >= 0 && window.confirm('Hapus transaksi "' + list[idx].desc + '"?')) {
      list.splice(idx, 1);
      saveState(state);
      rerender('Transaksi dihapus.');
    }
  } else if (action === 'edit-tx') {
    const list = btn.dataset.kind === 'income' ? state.incomes : state.transactions;
    const item = list.find((x) => x.id === btn.dataset.id);
    if (!item) return;
    const dlg = document.getElementById('editDialog');
    document.getElementById('editId').value = item.id;
    document.getElementById('editKind').value = btn.dataset.kind;
    document.getElementById('editDate').value = item.date;
    document.getElementById('editDesc').value = item.desc;
    document.getElementById('editAmount').value = item.amount;
    const catSel = document.getElementById('editCat');
    if (btn.dataset.kind === 'income') {
      catSel.disabled = true;
    } else {
      catSel.disabled = false;
      catSel.value = item.category || CATEGORIES[0];
    }
    dlg.showModal();
  } else if (action === 'close-dialog') {
    document.getElementById('editDialog').close();
  } else if (action === 'reset-data') {
    if (window.confirm('Kembalikan semua data ke contoh awal keluarga Hartono? Perubahan Anda akan hilang.')) {
      state = resetState();
      rerender('Data contoh dimuat ulang.');
    }
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => { drawCharts(); });
render();
