// KasRumah — store.js: state in localStorage + money/date helpers.
// Everything the household records lives in one key and is read/written
// only by the functions in this file.
import { seedState, SEED_MONTH } from './data.js';

export const STORAGE_KEY = 'kasrumah-v1';
export const MONTH_KEY = 'kasrumah-month';

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export function formatIDR(n) {
  return idr.format(Math.round(n));
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function monthLabel(value) {
  const [y, m] = value.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (e) { /* corrupted storage: fall through to seed */ }
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function getMonth() {
  return localStorage.getItem(MONTH_KEY) || SEED_MONTH;
}

export function setMonth(value) {
  localStorage.setItem(MONTH_KEY, value);
}

export function newId(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

export function monthTransactions(state, month) {
  return state.transactions.filter((t) => t.date.startsWith(month));
}

export function monthIncomes(state, month) {
  return state.incomes.filter((i) => i.date.startsWith(month));
}

export function sum(arr) {
  return arr.reduce((acc, x) => acc + x.amount, 0);
}

export function spentByCategory(state, month) {
  const out = {};
  for (const t of monthTransactions(state, month)) {
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function monthSummary(state, month) {
  const income = sum(monthIncomes(state, month));
  const spending = sum(monthTransactions(state, month));
  const saved = income - spending;
  const rate = income > 0 ? Math.max(0, Math.round((saved / income) * 100)) : 0;
  return { income, spending, saved, rate };
}
