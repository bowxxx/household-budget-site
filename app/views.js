// KasRumah — views.js: every page of the site as HTML strings.
// Each view is a pure function of (state, month); main.js renders the
// result into #app and wires the controls afterwards.
import { CATEGORIES, CATEGORY_COLORS, MONTHLY_HISTORY } from './data.js';
import { formatIDR, formatDate, monthLabel, monthSummary, spentByCategory, sum } from './store.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function statCard(cls, label, value, sub) {
  return `<div class="card stat-card ${cls}"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function budgetBar(spent, limit) {
  const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  const cls = spent > limit ? 'over' : pct >= 80 ? 'warn' : '';
  return `<div class="bar" role="img" aria-label="${pct}% dari anggaran terpakai"><span class="${cls}" style="width:${pct}%"></span></div>`;
}

/* ---------------- Dashboard ---------------- */
export function viewDashboard(state, month) {
  const s = monthSummary(state, month);
  const spent = spentByCategory(state, month);
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const today = 26; // data runs to 26 November 2026
  const dailyAvg = s.spending / today;
  const projected = Math.round(dailyAvg * daysInMonth);
  const topCat = Object.entries(spent).sort((a, b) => b[1] - a[1])[0];
  const topBudgets = state.budgets
    .map((b) => ({ ...b, spent: spent[b.category] || 0 }))
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit)
    .slice(0, 5);
  const upcoming = state.bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due));
  const recent = [...state.transactions]
    .filter((t) => t.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const history = MONTHLY_HISTORY.map((h) => (h.month === month ? { ...h, spending: s.spending } : h));

  return `
  <div class="page-head">
    <h1>Beranda — ${esc(monthLabel(month))}</h1>
    <p>${esc(state.household)} · ${esc(state.members)}. Ringkasan uang masuk, uang keluar, dan sisa yang bisa ditabung bulan ini.</p>
  </div>
  <div class="grid cols-4">
    ${statCard('income', 'Pemasukan', formatIDR(s.income), state.incomes.filter((i) => i.date.startsWith(month)).length + ' sumber pemasukan')}
    ${statCard('spend', 'Pengeluaran', formatIDR(s.spending), 'Rata-rata ' + formatIDR(dailyAvg) + ' / hari')}
    ${statCard('save', 'Sisa untuk ditabung', formatIDR(s.saved), s.saved >= 0 ? 'Uang yang belum terpakai' : 'Pengeluaran melebihi pemasukan!')}
    ${statCard('rate', 'Tingkat menabung', s.rate + '%', s.rate >= 20 ? 'Di atas target 20% — bagus!' : 'Target keluarga: 20% dari pemasukan')}
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Pemasukan vs pengeluaran</h2><a href="#/laporan">Lihat laporan →</a></div>
      <canvas id="chartTrend" class="chart" data-history='${JSON.stringify(history)}' aria-label="Grafik batang pemasukan dan pengeluaran Juni sampai November 2026"></canvas>
      <div class="legend"><span><i style="background:#0e7a4d"></i>Pemasukan</span><span><i style="background:#b45309"></i>Pengeluaran</span></div>
    </section>
    <section class="card">
      <h2>Yang perlu diperhatikan</h2>
      ${topCat ? `<div class="insight">Kategori terbesar bulan ini: <strong>${esc(topCat[0])}</strong> — ${formatIDR(topCat[1])} (${Math.round((topCat[1] / Math.max(1, s.spending)) * 100)}% dari total belanja).</div>` : ''}
      <div class="insight ${projected > s.income ? 'bad' : 'warn'}">Dengan laju ${formatIDR(dailyAvg)} per hari, proyeksi belanja akhir bulan ${formatIDR(projected)} — ${projected > s.income ? 'melebihi pemasukan bulan ini.' : 'masih di bawah pemasukan.'}</div>
      ${upcoming.length ? `<div class="insight">Tagihan belum lunas: <strong>${upcoming.length}</strong> tagihan, total ${formatIDR(sum(upcoming))}. Paling dekat: <strong>${esc(upcoming[0].name)}</strong> jatuh tempo ${formatDate(upcoming[0].due)}.</div>` : '<div class="insight">Semua tagihan bulan ini sudah lunas. 🎉</div>'}
      <p class="small muted">Tips: sisihkan tabungan di awal gajian, sebelum belanja — bukan dari sisa. Keluarga Hartono menargetkan menabung 20% dari pemasukan.</p>
    </section>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Anggaran per kategori</h2><a href="#/anggaran">Kelola anggaran →</a></div>
      ${topBudgets.map((b) => `
        <div style="margin-bottom:12px">
          <div class="bar-row"><span>${esc(b.category)}</span><span><b>${formatIDR(b.spent)}</b> / ${formatIDR(b.limit)}</span></div>
          ${budgetBar(b.spent, b.limit)}
        </div>`).join('')}
    </section>
    <section class="card">
      <div class="card-head"><h2>Tagihan jatuh tempo</h2><a href="#/tagihan">Semua tagihan →</a></div>
      ${upcoming.length ? `<ul class="list">${upcoming.map((b) => `
        <li><div class="li-main"><b>${esc(b.name)}</b><span>Jatuh tempo ${formatDate(b.due)} · ${esc(b.recurring)}</span></div>
        <div class="li-amount">${formatIDR(b.amount)}<br><button class="btn small secondary" data-action="pay-bill" data-id="${b.id}">Tandai lunas</button></div></li>`).join('')}</ul>`
        : '<p class="empty">Tidak ada tagihan yang menunggu.</p>'}
    </section>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Transaksi terakhir</h2><a href="#/transaksi">Semua transaksi →</a></div>
      <ul class="list">${recent.map((t) => `
        <li><div class="li-main"><b>${esc(t.desc)}</b><span>${formatDate(t.date)} · ${esc(t.category)}</span></div>
        <div class="li-amount neg">−${formatIDR(t.amount)}</div></li>`).join('')}</ul>
    </section>
    <section class="card">
      <h2>Tabungan keluarga</h2>
      ${state.goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `<div style="margin-bottom:12px"><div class="bar-row"><span><b>${esc(g.name)}</b></span><span>${pct}% · ${formatIDR(g.saved)} / ${formatIDR(g.target)}</span></div>${budgetBar(g.saved, g.target)}</div>`;
      }).join('')}
      <p><a class="btn secondary" href="#/tabungan">Kelola tabungan →</a></p>
      <p class="small muted" style="margin-top:14px">Data tersimpan di peramban ini saja. <button class="btn small danger" data-action="reset-data">Muat ulang data contoh</button></p>
    </section>
  </div>`;
}

/* ---------------- Transactions ---------------- */
export function viewTransactions(state, month, filter) {
  const f = filter || { q: '', category: '', type: 'expense' };
  const all = f.type === 'income'
    ? state.incomes.filter((i) => i.date.startsWith(month)).map((i) => ({ ...i, category: 'Pemasukan', kind: 'income' }))
    : state.transactions.filter((t) => t.date.startsWith(month)).map((t) => ({ ...t, kind: 'expense' }));
  const shown = all
    .filter((t) => (!f.category || t.category === f.category) && (!f.q || (t.desc + ' ' + t.category).toLowerCase().includes(f.q.toLowerCase())))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const total = sum(shown);

  return `
  <div class="page-head">
    <h1>Transaksi — ${esc(monthLabel(month))}</h1>
    <p>Semua uang keluar dan uang masuk keluarga. Cari, saring per kategori, tambah, ubah, atau hapus — total di bawah ikut berubah.</p>
  </div>
  <section class="card" style="margin-bottom:16px">
    <h2>Catat transaksi baru</h2>
    <form id="addTxForm">
      <div class="form-row">
        <div class="field"><label for="txDate">Tanggal</label><input id="txDate" name="date" type="date" value="2026-11-26" required></div>
        <div class="field"><label for="txType">Jenis</label><select id="txType" name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>
      </div>
      <div class="field"><label for="txDesc">Keterangan</label><input id="txDesc" name="desc" type="text" maxlength="120" placeholder="Contoh: Belanja mingguan — Pasar Minggu" required></div>
      <div class="form-row">
        <div class="field"><label for="txCat">Kategori</label><select id="txCat" name="category">${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>
        <div class="field"><label for="txAmount">Jumlah (Rp)</label><input id="txAmount" name="amount" type="number" min="1000" step="1000" placeholder="150000" required></div>
      </div>
      <p class="small muted" id="txCatNote">Kategori hanya dipakai untuk pengeluaran; pemasukan dicatat sebagai “Pemasukan”.</p>
      <button class="btn" type="submit">Simpan transaksi</button>
    </form>
  </section>
  <section class="card">
    <h2>Daftar transaksi</h2>
    <div class="toolbar">
      <div class="field search"><label for="fltQ">Cari</label><input id="fltQ" type="search" placeholder="Cari keterangan atau kategori…" value="${esc(f.q)}"></div>
      <div class="field"><label for="fltCat">Kategori</label><select id="fltCat"><option value="">Semua kategori</option>${CATEGORIES.map((c) => `<option ${f.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label for="fltType">Jenis</label><select id="fltType"><option value="expense" ${f.type === 'expense' ? 'selected' : ''}>Pengeluaran</option><option value="income" ${f.type === 'income' ? 'selected' : ''}>Pemasukan</option></select></div>
    </div>
    ${shown.length ? `
    <table>
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th class="hide-phone">Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
      <tbody>${shown.map((t) => `
        <tr>
          <td>${formatDate(t.date)}</td>
          <td><b>${esc(t.desc)}</b></td>
          <td class="hide-phone"><span class="tag ${t.kind}">${esc(t.category)}</span></td>
          <td class="num ${t.kind === 'income' ? 'pos' : 'neg'}">${t.kind === 'income' ? '+' : '−'}${formatIDR(t.amount)}</td>
          <td class="num"><button class="btn small secondary" data-action="edit-tx" data-id="${t.id}" data-kind="${t.kind}">Ubah</button>
          <button class="btn small danger" data-action="delete-tx" data-id="${t.id}" data-kind="${t.kind}">Hapus</button></td>
        </tr>`).join('')}</tbody>
    </table>
    <p style="margin:12px 0 0"><strong>Total ${f.type === 'income' ? 'pemasukan' : 'pengeluaran'} yang ditampilkan: ${formatIDR(total)}</strong> · ${shown.length} transaksi</p>`
    : '<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>'}
  </section>
  <dialog id="editDialog">
    <h2>Ubah transaksi</h2>
    <form id="editTxForm" method="dialog">
      <input type="hidden" id="editId" name="id">
      <input type="hidden" id="editKind" name="kind">
      <div class="field"><label for="editDate">Tanggal</label><input id="editDate" name="date" type="date" required></div>
      <div class="field"><label for="editDesc">Keterangan</label><input id="editDesc" name="desc" type="text" maxlength="120" required></div>
      <div class="form-row">
        <div class="field"><label for="editCat">Kategori</label><select id="editCat" name="category">${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>
        <div class="field"><label for="editAmount">Jumlah (Rp)</label><input id="editAmount" name="amount" type="number" min="1000" step="1000" required></div>
      </div>
      <div class="btn-row"><button class="btn" type="submit">Simpan perubahan</button><button class="btn secondary" type="button" data-action="close-dialog">Batal</button></div>
    </form>
  </dialog>`;
}

/* ---------------- Budgets ---------------- */
export function viewBudgets(state, month) {
  const spent = spentByCategory(state, month);
  const totalLimit = sum(state.budgets.map((b) => ({ amount: b.limit })));
  const totalSpent = sum(state.budgets.map((b) => ({ amount: spent[b.category] || 0 })));
  const over = state.budgets.filter((b) => (spent[b.category] || 0) > b.limit);
  return `
  <div class="page-head">
    <h1>Anggaran — ${esc(monthLabel(month))}</h1>
    <p>Batas belanja tiap kategori. Ubah batasnya kapan saja — bilah dan sisa anggaran langsung mengikuti.</p>
  </div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${statCard('spend', 'Total anggaran', formatIDR(totalLimit), state.budgets.length + ' kategori')}
    ${statCard('income', 'Terpakai', formatIDR(totalSpent), Math.round((totalSpent / Math.max(1, totalLimit)) * 100) + '% dari total anggaran')}
    ${statCard('save', 'Sisa anggaran', formatIDR(Math.max(0, totalLimit - totalSpent)), over.length ? over.length + ' kategori melewati batas' : 'Semua kategori masih dalam batas')}
  </div>
  ${over.length ? `<div class="insight bad"><strong>Melewati batas:</strong> ${over.map((b) => esc(b.category) + ' (' + formatIDR((spent[b.category] || 0) - b.limit) + ' lebih)').join(', ')}. Pertimbangkan menaikkan batasnya atau menahan belanja sampai gajian berikutnya.</div>` : ''}
  <div class="grid cols-2">
    ${state.budgets.map((b) => {
      const s = spent[b.category] || 0;
      const left = b.limit - s;
      const pct = Math.min(100, Math.round((s / b.limit) * 100));
      return `<section class="card">
        <div class="card-head"><h2>${esc(b.category)}</h2><span class="pill ${s > b.limit ? 'warn' : ''}">${pct}% terpakai</span></div>
        <div class="bar-row"><span>Terpakai <b>${formatIDR(s)}</b></span><span>Batas <b>${formatIDR(b.limit)}</b></span></div>
        ${budgetBar(s, b.limit)}
        <p class="${left < 0 ? 'neg' : 'pos'}" style="margin:10px 0">${left < 0 ? 'Melebihi ' + formatIDR(-left) : 'Sisa ' + formatIDR(left)}</p>
        <form class="budget-form" data-category="${esc(b.category)}">
          <div class="form-row">
            <div class="field"><label for="limit-${esc(b.category)}">Ubah batas bulanan (Rp)</label><input id="limit-${esc(b.category)}" name="limit" type="number" min="0" step="50000" value="${b.limit}" required></div>
            <div class="field" style="align-self:end"><button class="btn secondary" type="submit">Simpan batas</button></div>
          </div>
        </form>
      </section>`;
    }).join('')}
  </div>`;
}

/* ---------------- Goals ---------------- */
export function viewGoals(state) {
  const totalSaved = sum(state.goals.map((g) => ({ amount: g.saved })));
  const totalTarget = sum(state.goals.map((g) => ({ amount: g.target })));
  return `
  <div class="page-head">
    <h1>Tabungan &amp; Tujuan</h1>
    <p>Setiap rupiah yang disisihkan punya tujuan. Tambah dana ke tujuan mana pun, atau buat tujuan baru.</p>
  </div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${statCard('save', 'Total terkumpul', formatIDR(totalSaved), state.goals.length + ' tujuan aktif')}
    ${statCard('income', 'Total target', formatIDR(totalTarget), Math.round((totalSaved / Math.max(1, totalTarget)) * 100) + '% tercapai')}
    ${statCard('rate', 'Masih dibutuhkan', formatIDR(Math.max(0, totalTarget - totalSaved)), 'Untuk semua tujuan')}
  </div>
  <div class="grid cols-2">
    ${state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const done = g.saved >= g.target;
      return `<section class="card goal-card">
        <div class="goal-top"><b>${esc(g.name)}</b><span class="pill ${done ? 'done' : ''}">${done ? 'Tercapai!' : pct + '% tercapai'}</span></div>
        <p class="muted small" style="margin:0">${esc(g.note)} Target selesai ${formatDate(g.deadline)}.</p>
        <div class="bar-row"><span>Terkumpul <b>${formatIDR(g.saved)}</b></span><span>Target <b>${formatIDR(g.target)}</b></span></div>
        ${budgetBar(g.saved, g.target)}
        <p style="margin:0">Kekurangan <b>${formatIDR(Math.max(0, g.target - g.saved))}</b></p>
        <form class="goal-form" data-id="${g.id}">
          <div class="form-row">
            <div class="field"><label for="add-${g.id}">Tambah dana (Rp)</label><input id="add-${g.id}" name="amount" type="number" min="1000" step="1000" placeholder="100000" required></div>
            <div class="field" style="align-self:end"><button class="btn" type="submit">Tambah ke tabungan</button></div>
          </div>
        </form>
      </section>`;
    }).join('')}
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Buat tujuan tabungan baru</h2>
    <form id="addGoalForm">
      <div class="form-row">
        <div class="field"><label for="goalName">Nama tujuan</label><input id="goalName" name="name" type="text" maxlength="80" placeholder="Contoh: DP rumah" required></div>
        <div class="field"><label for="goalTarget">Target (Rp)</label><input id="goalTarget" name="target" type="number" min="100000" step="50000" placeholder="10000000" required></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="goalSaved">Sudah terkumpul (Rp)</label><input id="goalSaved" name="saved" type="number" min="0" step="50000" value="0" required></div>
        <div class="field"><label for="goalDeadline">Target selesai</label><input id="goalDeadline" name="deadline" type="date" value="2027-12-31" required></div>
      </div>
      <button class="btn" type="submit">Buat tujuan</button>
    </form>
  </section>`;
}

/* ---------------- Bills ---------------- */
export function viewBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const row = (b) => {
    const status = b.paid ? '<span class="tag paid">Lunas</span>' : (b.due < '2026-11-26' ? '<span class="tag due">Terlambat</span>' : '<span class="tag soon">Belum lunas</span>');
    return `<tr>
      <td><b>${esc(b.name)}</b><br><span class="small muted">${esc(b.recurring)}</span></td>
      <td class="hide-phone">${formatDate(b.due)}</td>
      <td class="num">${formatIDR(b.amount)}</td>
      <td>${status}</td>
      <td class="num">${b.paid ? `<button class="btn small secondary" data-action="unpay-bill" data-id="${b.id}">Batalkan lunas</button>` : `<button class="btn small" data-action="pay-bill" data-id="${b.id}">Tandai lunas</button>`}</td>
    </tr>`;
  };
  return `
  <div class="page-head">
    <h1>Tagihan &amp; Pembayaran Rutin</h1>
    <p>Semua tagihan bulanan keluarga dalam satu daftar. Tandai lunas begitu dibayar, dan tambahkan tagihan baru bila ada.</p>
  </div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${statCard('spend', 'Belum lunas', formatIDR(sum(unpaid)), unpaid.length + ' tagihan menunggu')}
    ${statCard('income', 'Sudah lunas', formatIDR(sum(paid)), paid.length + ' tagihan bulan ini')}
    ${statCard('save', 'Total tagihan', formatIDR(sum(state.bills)), 'Semua tagihan November 2026')}
  </div>
  <section class="card" style="margin-bottom:16px">
    <h2>Daftar tagihan November 2026</h2>
    <table>
      <thead><tr><th>Tagihan</th><th class="hide-phone">Jatuh tempo</th><th class="num">Jumlah</th><th>Status</th><th></th></tr></thead>
      <tbody>${[...unpaid, ...paid].map(row).join('')}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>Tambah tagihan</h2>
    <form id="addBillForm">
      <div class="form-row">
        <div class="field"><label for="billName">Nama tagihan</label><input id="billName" name="name" type="text" maxlength="80" placeholder="Contoh: Iuran sampah" required></div>
        <div class="field"><label for="billAmount">Jumlah (Rp)</label><input id="billAmount" name="amount" type="number" min="1000" step="1000" placeholder="75000" required></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="billDue">Jatuh tempo</label><input id="billDue" name="due" type="date" value="2026-11-30" required></div>
        <div class="field"><label for="billRecurring">Frekuensi</label><select id="billRecurring" name="recurring"><option>Bulanan</option><option>3 bulanan</option><option>Tahunan</option><option>Sekali saja</option></select></div>
      </div>
      <button class="btn" type="submit">Tambah tagihan</button>
    </form>
  </section>`;
}

/* ---------------- Reports ---------------- */
export function viewReports(state, month) {
  const s = monthSummary(state, month);
  const spent = spentByCategory(state, month);
  const entries = Object.entries(spent)
    .map(([label, value]) => ({ label, value, color: CATEGORY_COLORS[label] || '#94a3b8' }))
    .sort((a, b) => b.value - a.value);
  const history = MONTHLY_HISTORY.map((h) => (h.month === month ? { ...h, spending: s.spending } : h));
  const biggest = [...state.transactions].filter((t) => t.date.startsWith(month)).sort((a, b) => b.amount - a.amount)[0];
  const daysInMonth = 30;
  const dailyAvg = s.spending / 26;
  const projected = Math.round(dailyAvg * daysInMonth);
  const topCat = entries[0];
  return `
  <div class="page-head">
    <h1>Laporan — ${esc(monthLabel(month))}</h1>
    <p>Ke mana perginya uang keluarga bulan ini, bagaimana tren enam bulan terakhir, dan apa yang bisa diperbaiki bulan depan.</p>
  </div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${statCard('income', 'Pemasukan', formatIDR(s.income), 'Gaji + penghasilan tambahan')}
    ${statCard('spend', 'Pengeluaran', formatIDR(s.spending), state.transactions.filter((t) => t.date.startsWith(month)).length + ' transaksi')}
    ${statCard('rate', 'Tingkat menabung', s.rate + '%', s.rate >= 20 ? 'Target 20% tercapai' : 'Target keluarga 20% — belum tercapai')}
  </div>
  <div class="grid cols-2">
    <section class="card">
      <h2>Tren 6 bulan — pemasukan vs pengeluaran</h2>
      <canvas id="chartTrend" class="chart" data-history='${JSON.stringify(history)}' aria-label="Grafik batang pemasukan dan pengeluaran Juni sampai November 2026"></canvas>
      <div class="legend"><span><i style="background:#0e7a4d"></i>Pemasukan</span><span><i style="background:#b45309"></i>Pengeluaran</span></div>
      <p class="small muted">Pengeluaran tertinggi terjadi pada Agustus 2026 (${formatIDR(11080000)}) karena biaya masuk sekolah anak.</p>
    </section>
    <section class="card">
      <h2>Belanja per kategori</h2>
      <canvas id="chartDonut" class="chart" data-entries='${JSON.stringify(entries)}' aria-label="Diagram donat belanja per kategori"></canvas>
      <p class="small muted">Total belanja ${formatIDR(s.spending)} pada ${entries.length} kategori.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Apa yang bisa kita simpulkan?</h2>
    ${topCat ? `<div class="insight"><strong>${esc(topCat.label)}</strong> adalah kategori terbesar: ${formatIDR(topCat.value)} (${Math.round((topCat.value / Math.max(1, s.spending)) * 100)}% dari belanja). Belanja harian yang direncanakan seminggu sekali di pasar terbukti lebih hemat daripada belanja harian di minimarket.</div>` : ''}
    <div class="insight ${s.rate >= 20 ? '' : 'warn'}">Tingkat menabung bulan ini <strong>${s.rate}%</strong>. ${s.rate >= 20 ? 'Keluarga berhasil menyisihkan di atas target 20%. Pertahankan dengan memindahkan tabungan di awal gajian.' : 'Masih di bawah target 20%. Menahan satu kali makan di luar per minggu saja sudah menambah sekitar ' + formatIDR(400000) + ' ke tabungan.'}</div>
    ${biggest ? `<div class="insight warn">Pengeluaran tunggal terbesar: <strong>${esc(biggest.desc)}</strong> — ${formatIDR(biggest.amount)} pada ${formatDate(biggest.date)}. Cek apakah ada yang bisa dinegosiasikan atau dibayar mencicil.</div>` : ''}
    <div class="insight">Proyeksi akhir bulan: belanja sekitar ${formatIDR(projected)} dengan laju ${formatIDR(dailyAvg)} per hari. Sisa yang bisa ditabung diperkirakan ${formatIDR(Math.max(0, s.income - projected))}.</div>
    <h3 style="margin-top:16px">Ringkasan per kategori</h3>
    <table>
      <thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Anggaran</th><th class="num">Sisa</th></tr></thead>
      <tbody>${state.budgets.map((b) => {
        const sp = spent[b.category] || 0;
        return `<tr><td>${esc(b.category)}</td><td class="num">${formatIDR(sp)}</td><td class="num">${formatIDR(b.limit)}</td><td class="num ${b.limit - sp < 0 ? 'neg' : 'pos'}">${formatIDR(b.limit - sp)}</td></tr>`;
      }).join('')}</tbody>
    </table>
  </section>`;
}
