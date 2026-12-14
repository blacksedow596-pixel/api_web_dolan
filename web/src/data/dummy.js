// Data contoh untuk mode PAKAI_DUMMY = true di services/api.js.
// Bentuknya sama persis dengan respons API, sehingga halaman tidak perlu tahu sumber datanya.

export const guru = { id: 1, nama: 'Guru Demo', email: 'guru@dolan.test', mapel: 'Matematika', sekolah: 'SMA Nusantara' };

const soalBarisan = [
  { id: 1, kuisId: 1, tipe: 'pilihan_ganda', teks: 'Suku ke-7 dari barisan 3, 7, 11, … adalah?', bloom: 'C3', kesulitan: 'sedang', durasiDetik: 30, pembahasan: 'U7 = 3 + 6 × 4 = 27',
    opsi: [{ id: 1, huruf: 'A', teks: '23', kunci: false }, { id: 2, huruf: 'B', teks: '27', kunci: true }, { id: 3, huruf: 'C', teks: '31', kunci: false }, { id: 4, huruf: 'D', teks: '28', kunci: false }] },
  { id: 2, kuisId: 1, tipe: 'benar_salah', teks: 'Barisan 2, 6, 18, 54, … adalah barisan geometri dengan rasio 3.', bloom: 'C2', kesulitan: 'mudah', durasiDetik: 20, pembahasan: '6/2 = 18/6 = 3',
    opsi: [{ id: 5, huruf: 'A', teks: 'Benar', kunci: true }, { id: 6, huruf: 'B', teks: 'Salah', kunci: false }] },
  { id: 3, kuisId: 1, tipe: 'pilihan_ganda', teks: 'Tabungan Sari bertambah Rp5.000 setiap minggu mulai dari Rp20.000. Pada minggu ke berapa tabungannya pertama kali melebihi Rp100.000?', bloom: 'C4', kesulitan: 'sulit', durasiDetik: 60, pembahasan: 'n = 18',
    opsi: [{ id: 7, huruf: 'A', teks: '16', kunci: false }, { id: 8, huruf: 'B', teks: '17', kunci: false }, { id: 9, huruf: 'C', teks: '18', kunci: true }, { id: 10, huruf: 'D', teks: '20', kunci: false }] },
];

export const daftarKuis = [
  { id: 1, judul: 'Bab 3 · Barisan dan deret', mapel: 'Matematika', bab: 'Bab 3', kelasSasaran: 'XI', status: 'siap', jumlahSoal: 3, sebaranBloom: { rendah: 33, sedang: 33, hots: 33 } },
  { id: 2, judul: 'Bab 2 · Fungsi', mapel: 'Matematika', bab: 'Bab 2', kelasSasaran: 'X', status: 'siap', jumlahSoal: 0, sebaranBloom: { rendah: 0, sedang: 0, hots: 0 } },
];

export function detailKuis(id) {
  const kuis = daftarKuis.find((k) => k.id === Number(id)) || daftarKuis[0];
  return { ...kuis, soal: kuis.id === 1 ? soalBarisan : [] };
}

export function soal(id) {
  return soalBarisan.find((s) => s.id === Number(id)) || soalBarisan[0];
}

export const dashboard = {
  totalSoal: 3, soalSiap: 3, persenHots: 33,
  soalTerbaru: soalBarisan.map((s) => ({ id: s.id, teks: s.teks, tipe: s.tipe, bloom: s.bloom, kuisId: 1, kuisJudul: 'Bab 3 · Barisan dan deret' })),
  sesiPerStatus: { draf: 0, terjadwal: 1, berlangsung: 0, selesai: 1 },
  sesiAktif: [{ id: 1, nama: 'Pemanasan Bab 3', status: 'terjadwal', jadwal: '2026-12-15 07:30:00', kodeRoom: '482913', template: 'speed_clash', kelasNama: 'XI IPA 2' }],
};

export const daftarKelas = [
  { id: 1, nama: 'XI IPA 2', tahunAjaran: '2026/2027', kodeGabung: 'KLS-7Q2', jumlahSiswa: 4 },
];

export function daftarSiswa() {
  return [
    { id: 1, kelasId: 1, nama: 'Rara Anggraini', nis: '20261040', timDefault: 'A', loginTerakhir: '2026-12-13 19:30:00', statusAkun: 'aktif' },
    { id: 2, kelasId: 1, nama: 'Bima Saputra', nis: '20261041', timDefault: 'B', loginTerakhir: null, statusAkun: 'belum_masuk' },
    { id: 3, kelasId: 1, nama: 'Citra Lestari', nis: '20261042', timDefault: 'C', loginTerakhir: null, statusAkun: 'belum_masuk' },
    { id: 4, kelasId: 1, nama: 'Dimas Pratama', nis: '20261043', timDefault: 'D', loginTerakhir: null, statusAkun: 'belum_masuk' },
  ];
}

export const daftarSesi = [
  { id: 1, nama: 'Pemanasan Bab 3', kuisId: 1, kuisJudul: 'Bab 3 · Barisan dan deret', kelasId: 1, kelasNama: 'XI IPA 2', template: 'speed_clash', mode: 'latihan', jumlahSoal: 3, kodeRoom: '482913', status: 'terjadwal', jadwal: '2026-12-15 07:30:00', jumlahPeserta: 0 },
  { id: 2, nama: 'Kuis harian Barisan', kuisId: 1, kuisJudul: 'Bab 3 · Barisan dan deret', kelasId: 1, kelasNama: 'XI IPA 2', template: 'speed_clash', mode: 'arena', jumlahSoal: 3, kodeRoom: '731406', status: 'selesai', jadwal: '2026-12-11 08:00:00', jumlahPeserta: 4 },
];

export const petak = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1, baris: Math.floor(i / 5) + 1, kolom: (i % 5) + 1, nilai: [10, 20, 30, 50][i % 4], timPemilik: null,
}));

export const laporan = {
  kelas: { id: 1, nama: 'XI IPA 2', jumlahSiswa: 4 },
  ringkasan: { jumlahSesi: 1, rataRataSkor: 64, partisipasi: 100, akurasiHots: 45, jumlahJawaban: 12 },
  akurasiBloom: [
    { bloom: 'C1', jumlahJawaban: 2, benar: 2, akurasi: 100 }, { bloom: 'C2', jumlahJawaban: 2, benar: 1, akurasi: 50 },
    { bloom: 'C3', jumlahJawaban: 4, benar: 3, akurasi: 75 }, { bloom: 'C4', jumlahJawaban: 2, benar: 1, akurasi: 50 },
    { bloom: 'C5', jumlahJawaban: 2, benar: 1, akurasi: 50 }, { bloom: 'C6', jumlahJawaban: 0, benar: 0, akurasi: 0 },
  ],
  siswaPerluPerhatian: [{ id: 4, nama: 'Dimas Pratama', nis: '20261043', jumlahJawaban: 3, akurasi: 33 }],
  soalTersulit: [{ id: 3, teks: soalBarisan[2].teks, bloom: 'C4', jumlahJawaban: 4, akurasi: 25 }],
};

// Belum ada endpoint smartboard di versi 1; halaman Pengaturan memakai data ini.
export const smartboard = [
  { id: 1, nama: 'Smartboard Ruang XI IPA 2', kodePairing: 'SB-4821', terakhirAktif: '2026-12-13 09:15:00' },
];
