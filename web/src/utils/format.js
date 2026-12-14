// Fungsi kecil untuk menampilkan data apa adanya ke pengguna.

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// API mengirim "2026-12-15 07:30:00" (waktu lokal sekolah).
export function keDate(teks) {
  if (!teks) return null;
  return new Date(teks.replace(' ', 'T'));
}

export function formatTanggalWaktu(teks) {
  const d = keDate(teks);
  if (!d) return '—';
  const jam = `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()} · ${jam}`;
}

export function formatTanggal(teks) {
  const d = keDate(teks);
  if (!d) return '—';
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

// Untuk mengisi <input type="datetime-local">: "2026-12-15T07:30".
export function keInputWaktu(teks) {
  return teks ? teks.replace(' ', 'T').slice(0, 16) : '';
}

export const labelStatus = {
  draf: 'Draf',
  terjadwal: 'Terjadwal',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  siap: 'Siap',
};

export const labelTemplate = { speed_clash: 'Speed Clash', rebut_sawah: 'Rebut Sawah' };
export const labelMode = { latihan: 'Latihan', arena: 'Arena' };
export const labelTipe = { pilihan_ganda: 'Pilihan ganda', benar_salah: 'Benar/salah', isian: 'Isian' };
export const labelKesulitan = { mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit' };

// Alamat arena smartboard untuk sebuah sesi.
export function alamatArena(sesi) {
  const jenis = sesi.template === 'rebut_sawah' ? 'sawah' : 'speed';
  return `/arena/${jenis}/${sesi.kodeRoom}`;
}
