# KasRumah — Anggaran Keluarga Hartono

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/bowxxx/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/bowxxx/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**Bounty:** [Make the best household budget site — make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457)

KasRumah adalah situs anggaran rumah tangga yang benar-benar bisa dipakai: satu keluarga
(Budi & Sari Hartono beserta dua anak) mencatat pemasukan, belanja, anggaran, tabungan, dan
tagihan bulanannya di sini — semuanya dalam rupiah, semuanya tersimpan di peramban sendiri
(localStorage), tanpa satu pun permintaan jaringan.

## Yang bisa dilakukan

- **Beranda** — ringkasan bulan: pemasukan Rp13.250.000, pengeluaran, sisa untuk ditabung,
  tingkat menabung, grafik pemasukan vs pengeluaran 6 bulan, anggaran per kategori, tagihan
  yang jatuh tempo, dan transaksi terakhir.
- **Transaksi** — tambah, ubah, dan hapus pemasukan maupun pengeluaran; saring per kategori
  dan cari berdasarkan keterangan. Total ikut berubah setiap kali ada perubahan.
- **Anggaran** — batas belanja 9 kategori (Belanja Harian, Transport, Listrik & Air,
  Internet & HP, Sekolah Anak, Hiburan, Kesehatan, Makan di Luar, Rumah Tangga) dengan bilah
  progres dan sisa anggaran; batasnya bisa diubah langsung dari halaman.
- **Tabungan** — tiga tujuan keluarga (Dana Darurat Rp20 jt, Liburan ke Yogyakarta Rp8 jt,
  Laptop untuk Kirana Rp6,5 jt) dengan progres dan form tambah dana, plus form membuat
  tujuan baru.
- **Tagihan** — 8 tagihan rutin November 2026 dengan tanggal jatuh tempo dan status lunas;
  tandai lunas (otomatis tercatat sebagai pengeluaran) atau tambahkan tagihan baru.
- **Laporan** — tren 6 bulan, diagram donat belanja per kategori, dan wawasan tertulis:
  kategori terbesar, proyeksi akhir bulan, dan pengeluaran tunggal terbesar.

Semua angka di atas adalah data contoh keluarga Hartono untuk November 2026. Pemilih bulan
di bilah atas memungkinkan melihat bulan-bulan sebelumnya.

## Menjalankan

Tidak ada build step — file statis di `app/`:

```sh
node serve.ts        # lalu buka http://localhost:8080
```

atau sajikan `app/` dengan server statis apa pun. `main.ts` (Node 22, stdlib saja) menyalin
`app/` dan `screenshots/` ke `/output` dan menulis `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur

```
app/
  index.html   kerangka halaman + navigasi
  style.css    seluruh tampilan (font sistem, tanpa aset luar)
  data.js      data contoh keluarga Hartono (November 2026)
  store.js     state di localStorage + helper rupiah/tanggal
  charts.js    grafik batang & donat di canvas, tanpa pustaka
  views.js     keenam halaman sebagai fungsi render
  main.js      router hash + semua pengendali (form, tombol, dialog)
vendor/
  makefun-frontend.ts   salinan kit, tidak diubah
screenshots/  4 render asli situs (beranda, transaksi, laporan, HP)
```

## Lisensi

MIT — lihat `LICENSE`.
