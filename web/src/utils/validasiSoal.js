// Validasi form soal di klien. Aturan yang sama juga dicek ulang oleh API.
// Hasil: objek { namaField: pesan }. Kosong berarti valid.
export function validasiSoal(soal) {
  const error = {};
  if (!soal.kuisId) error.kuisId = 'Pilih kuis';
  if (!soal.teks.trim()) error.teks = 'Teks soal wajib diisi';

  const durasi = Number(soal.durasiDetik);
  if (!Number.isInteger(durasi) || durasi < 5 || durasi > 300) {
    error.durasiDetik = 'Durasi harus bilangan bulat 5–300 detik';
  }

  if (soal.opsi.some((o) => !o.teks.trim())) {
    error.opsi = soal.tipe === 'isian' ? 'Jawaban yang diterima tidak boleh kosong' : 'Semua opsi wajib diisi';
  }
  if (soal.tipe !== 'isian' && soal.opsi.filter((o) => o.kunci).length !== 1) {
    error.kunci = 'Pilih tepat satu kunci jawaban';
  }
  return error;
}

// Opsi awal ketika tipe soal dipilih.
export function opsiAwal(tipe) {
  if (tipe === 'benar_salah') {
    return [{ teks: 'Benar', kunci: true }, { teks: 'Salah', kunci: false }];
  }
  if (tipe === 'isian') return [{ teks: '', kunci: true }];
  return ['A', 'B', 'C', 'D'].map((_, i) => ({ teks: '', kunci: i === 0 }));
}
