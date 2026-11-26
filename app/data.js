// KasRumah — seed data for the Hartono household (November 2026).
// All figures are in Indonesian rupiah (IDR). This is the starting dataset
// loaded into localStorage on first visit; every change the user makes is
// saved on top of it and never touches this file.
export const SEED_MONTH = '2026-11';

export const MONTHS = [
  { value: '2026-06', label: 'Juni 2026' },
  { value: '2026-07', label: 'Juli 2026' },
  { value: '2026-08', label: 'Agustus 2026' },
  { value: '2026-09', label: 'September 2026' },
  { value: '2026-10', label: 'Oktober 2026' },
  { value: '2026-11', label: 'November 2026' },
];

// Monthly totals used by the trend chart on the Reports page.
export const MONTHLY_HISTORY = [
  { month: '2026-06', label: 'Jun', income: 12500000, spending: 9840000 },
  { month: '2026-07', label: 'Jul', income: 12500000, spending: 10250000 },
  { month: '2026-08', label: 'Agu', income: 13250000, spending: 11080000 },
  { month: '2026-09', label: 'Sep', income: 12500000, spending: 9680000 },
  { month: '2026-10', label: 'Okt', income: 12500000, spending: 10420000 },
  { month: '2026-11', label: 'Nov', income: 13250000, spending: 0 }, // Nov spending is computed live
];

export const CATEGORIES = [
  'Belanja Harian',
  'Transport',
  'Listrik & Air',
  'Internet & HP',
  'Sekolah Anak',
  'Hiburan',
  'Kesehatan',
  'Makan di Luar',
  'Rumah Tangga',
  'Lainnya',
];

export const CATEGORY_COLORS = {
  'Belanja Harian': '#0e7a4d',
  'Transport': '#175cd3',
  'Listrik & Air': '#b45309',
  'Internet & HP': '#7c3aed',
  'Sekolah Anak': '#0891b2',
  'Hiburan': '#db2777',
  'Kesehatan': '#dc2626',
  'Makan di Luar': '#65a30d',
  'Rumah Tangga': '#475569',
  'Lainnya': '#94a3b8',
};

export function seedState() {
  return {
    version: 1,
    household: 'Keluarga Hartono',
    members: 'Budi & Sari Hartono, Kirana (9 th) dan Bima (6 th)',
    incomes: [
      { id: 'inc-1', date: '2026-11-01', desc: 'Gaji Budi — staf gudang PT Sinar Abadi', amount: 9000000 },
      { id: 'inc-2', date: '2026-11-01', desc: 'Gaji Sari — kasir toko kelontong', amount: 3500000 },
      { id: 'inc-3', date: '2026-11-14', desc: 'Jasa antar paket akhir pekan (Budi)', amount: 750000 },
    ],
    transactions: [
      { id: 't01', date: '2026-11-01', desc: 'Belanja mingguan — Pasar Minggu', category: 'Belanja Harian', amount: 486000 },
      { id: 't02', date: '2026-11-02', desc: 'Bensin motor (Pertalite)', category: 'Transport', amount: 120000 },
      { id: 't03', date: '2026-11-02', desc: 'SPP Kirana bulan November', category: 'Sekolah Anak', amount: 850000 },
      { id: 't04', date: '2026-11-03', desc: 'Sayur & lauk harian', category: 'Belanja Harian', amount: 132000 },
      { id: 't05', date: '2026-11-04', desc: 'Token listrik 200 kWh', category: 'Listrik & Air', amount: 310000 },
      { id: 't06', date: '2026-11-05', desc: 'Paket data Sari (20 GB)', category: 'Internet & HP', amount: 95000 },
      { id: 't07', date: '2026-11-06', desc: 'Makan malam keluarga — warteg langganan', category: 'Makan di Luar', amount: 98000 },
      { id: 't08', date: '2026-11-07', desc: 'Belanja mingguan — supermarket', category: 'Belanja Harian', amount: 642000 },
      { id: 't09', date: '2026-11-08', desc: 'Buku & alat tulis Bima', category: 'Sekolah Anak', amount: 175000 },
      { id: 't10', date: '2026-11-09', desc: 'Ongkos ojek online ke kantor', category: 'Transport', amount: 86000 },
      { id: 't11', date: '2026-11-10', desc: 'Tagihan internet rumah', category: 'Internet & HP', amount: 350000 },
      { id: 't12', date: '2026-11-11', desc: 'Sabun, sampo & deterjen', category: 'Rumah Tangga', amount: 214000 },
      { id: 't13', date: '2026-11-12', desc: 'Periksa gigi Kirana', category: 'Kesehatan', amount: 250000 },
      { id: 't14', date: '2026-11-13', desc: 'Sayur & lauk harian', category: 'Belanja Harian', amount: 158000 },
      { id: 't15', date: '2026-11-14', desc: 'Nonton bioskop keluarga', category: 'Hiburan', amount: 185000 },
      { id: 't16', date: '2026-11-15', desc: 'Tagihan air PDAM', category: 'Listrik & Air', amount: 210000 },
      { id: 't17', date: '2026-11-16', desc: 'Bensin motor (Pertalite)', category: 'Transport', amount: 110000 },
      { id: 't18', date: '2026-11-17', desc: 'Les renang Bima', category: 'Sekolah Anak', amount: 300000 },
      { id: 't19', date: '2026-11-18', desc: 'Belanja mingguan — Pasar Minggu', category: 'Belanja Harian', amount: 523000 },
      { id: 't20', date: '2026-11-19', desc: 'Obat flu & vitamin', category: 'Kesehatan', amount: 124000 },
      { id: 't21', date: '2026-11-20', desc: 'Tagihan listrik PLN', category: 'Listrik & Air', amount: 485000 },
      { id: 't22', date: '2026-11-21', desc: 'Makan siang keluarga — ayam geprek', category: 'Makan di Luar', amount: 142000 },
      { id: 't23', date: '2026-11-22', desc: 'Servis motor ringan', category: 'Transport', amount: 275000 },
      { id: 't24', date: '2026-11-23', desc: 'Langganan streaming film', category: 'Hiburan', amount: 149000 },
      { id: 't25', date: '2026-11-24', desc: 'Sayur & lauk harian', category: 'Belanja Harian', amount: 167000 },
      { id: 't26', date: '2026-11-25', desc: 'Ganti bohlam & keran bocor', category: 'Rumah Tangga', amount: 189000 },
      { id: 't27', date: '2026-11-26', desc: 'Bensin motor (Pertalite)', category: 'Transport', amount: 100000 },
    ],
    budgets: [
      { category: 'Belanja Harian', limit: 3000000 },
      { category: 'Transport', limit: 1200000 },
      { category: 'Listrik & Air', limit: 1100000 },
      { category: 'Internet & HP', limit: 600000 },
      { category: 'Sekolah Anak', limit: 1500000 },
      { category: 'Hiburan', limit: 500000 },
      { category: 'Kesehatan', limit: 600000 },
      { category: 'Makan di Luar', limit: 800000 },
      { category: 'Rumah Tangga', limit: 700000 },
    ],
    goals: [
      { id: 'g1', name: 'Dana Darurat', target: 20000000, saved: 12400000, deadline: '2027-06-30', note: 'Enam bulan biaya hidup, untuk jaga-jaga.' },
      { id: 'g2', name: 'Liburan ke Yogyakarta', target: 8000000, saved: 3250000, deadline: '2027-06-15', note: 'Tiket kereta, hotel 3 malam, dan jajan keluarga.' },
      { id: 'g3', name: 'Laptop untuk Kirana', target: 6500000, saved: 1800000, deadline: '2027-01-20', note: 'Untuk tugas sekolah dan belajar mengetik.' },
    ],
    bills: [
      { id: 'b1', name: 'Listrik PLN', amount: 485000, due: '2026-11-20', paid: true, recurring: 'Bulanan' },
      { id: 'b2', name: 'Air PDAM', amount: 210000, due: '2026-11-15', paid: true, recurring: 'Bulanan' },
      { id: 'b3', name: 'Internet rumah', amount: 350000, due: '2026-11-10', paid: true, recurring: 'Bulanan' },
      { id: 'b4', name: 'BPJS Kesehatan keluarga', amount: 210000, due: '2026-11-25', paid: false, recurring: 'Bulanan' },
      { id: 'b5', name: 'SPP sekolah Kirana', amount: 850000, due: '2026-11-05', paid: true, recurring: 'Bulanan' },
      { id: 'b6', name: 'Cicilan motor', amount: 1150000, due: '2026-11-28', paid: false, recurring: 'Bulanan, sisa 8x' },
      { id: 'b7', name: 'Langganan streaming film', amount: 149000, due: '2026-11-12', paid: true, recurring: 'Bulanan' },
      { id: 'b8', name: 'Iuran RT & kebersihan', amount: 50000, due: '2026-11-30', paid: false, recurring: 'Bulanan' },
    ],
  };
}
