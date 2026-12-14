// Token warna DOLAN. Nilai yang sama juga dipakai di src/index.css sebagai variabel CSS.

// JANGAN DIUBAH: aplikasi mobile memakai warna tim yang sama.
export const warnaTim = {
  A: '#E5484D', // merah
  B: '#3E63DD', // biru
  C: '#30A46C', // hijau
  D: '#F5A524', // kuning
};

// Sebaran Bloom: tiga slot pertama palet kategorikal yang sudah divalidasi
// aman untuk buta warna (urutan tetap, jangan ditukar).
export const warnaBloom = {
  rendah: '#257DE0', // C1–C2
  sedang: '#F47230', // C3
  hots: '#00B894', // C4–C6
};

// Grafik satu seri (akurasi per level Bloom).
export const warnaSeri = '#257DE0';

export const warnaStatus = {
  draf: { latar: '#EEF0F3', teks: '#4B5563' },
  terjadwal: { latar: '#E6EEFF', teks: '#2A4BB8' },
  berlangsung: { latar: '#E3F6EC', teks: '#1D7A4C' },
  selesai: { latar: '#F1ECFB', teks: '#5B3FA8' },
  siap: { latar: '#E3F6EC', teks: '#1D7A4C' },
};
