import jwt from 'jsonwebtoken';
import * as Mobile from '../models/mobile.model.js';
import * as Soal from '../models/soal.model.js';
import { ok, gagal } from '../utils/respon.js';
import { GalatHttp } from '../utils/GalatHttp.js';
import { ambilId, teks } from '../utils/validasi.js';
import { hitungPoin } from '../utils/poin.js';

const TINGKAT_YAKIN = ['ragu', 'cukup', 'yakin'];
const PERIODE_HARI = { minggu: 7, bulan: 30 };

// Siswa dari token. Bila siswanya sudah dihapus guru, token dianggap tidak berlaku.
async function siswaLogin(req) {
  const siswa = await Mobile.cariSiswa(req.siswa.id);
  if (!siswa) throw new GalatHttp(401, 'Akun siswa tidak ditemukan, silakan masuk ulang');
  return siswa;
}

// Percobaan latihan harus milik siswa yang sedang login.
async function latihanMilikSiswa(req) {
  const id = ambilId(req.params.id, 'ID percobaan');
  const latihan = await Mobile.cariLatihan(id);
  if (!latihan) throw new GalatHttp(404, 'Percobaan latihan tidak ditemukan');
  if (latihan.siswaId !== req.siswa.id) throw new GalatHttp(403, 'Percobaan ini bukan milik Anda');
  return latihan;
}

function hitungSkor(jawaban) {
  return jawaban.reduce((t, j) => t + hitungPoin(j.benar, j.waktuMs, j.durasiDetik), 0);
}

function bandingkanIsian(a, b) {
  const rapikan = (t) => String(t).trim().toLowerCase().replace(/\s+/g, ' ');
  return rapikan(a) === rapikan(b);
}

export async function masuk(req, res) {
  const kodeKelas = teks(req.body.kodeKelas).toUpperCase();
  const nis = teks(String(req.body.nis ?? ''));
  if (!kodeKelas || !nis) {
    return gagal(res, 'Kode kelas dan NIS wajib diisi', 400);
  }

  const siswa = await Mobile.cariUntukMasuk(kodeKelas, nis);
  if (!siswa) {
    return gagal(res, 'Kode kelas atau NIS tidak cocok', 401);
  }
  await Mobile.catatLogin(siswa.id);

  const token = jwt.sign(
    { id: siswa.id, kelasId: siswa.kelasId, peran: 'siswa' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_SISWA_EXPIRES || '30d' }
  );
  return ok(res, {
    token,
    siswa: { id: siswa.id, nama: siswa.nama, kelas: siswa.kelas, tim: siswa.tim },
  }, 'Berhasil masuk');
}

export async function beranda(req, res) {
  const siswa = await siswaLogin(req);
  const [sesiBerlangsung, statistik, latihanTerakhir] = await Promise.all([
    Mobile.sesiBerlangsung(siswa.kelasId),
    Mobile.statistik(siswa.id),
    Mobile.latihanTerakhir(siswa.id),
  ]);
  return ok(res, {
    siswa: { id: siswa.id, nama: siswa.nama, kelas: siswa.kelas, tim: siswa.tim },
    sesiBerlangsung,
    statistik,
    latihanTerakhir,
  });
}

export async function gabungSesi(req, res) {
  const siswa = await siswaLogin(req);
  const kodeRoom = teks(String(req.body.kodeRoom ?? ''));
  if (!/^\d{6}$/.test(kodeRoom)) {
    return gagal(res, 'Kode room harus 6 digit angka', 400);
  }

  const sesi = await Mobile.cariSesiByKode(kodeRoom);
  if (!sesi) return gagal(res, 'Sesi dengan kode room ini tidak ditemukan', 404);
  if (sesi.kelasId !== siswa.kelasId) return gagal(res, 'Sesi ini bukan untuk kelas Anda', 403);
  if (sesi.status === 'draf') return gagal(res, 'Sesi belum dibuka oleh guru', 409);
  if (sesi.status === 'selesai') return gagal(res, 'Sesi sudah selesai', 409);

  const peserta = await Mobile.gabungSesi(sesi.id, siswa.id, siswa.tim);
  const { kelasId, ...dataSesi } = sesi;
  return ok(res, { sesi: dataSesi, peserta }, 'Berhasil bergabung ke sesi');
}

export async function daftarLatihan(req, res) {
  const siswa = await siswaLogin(req);
  return ok(res, await Mobile.daftarKuisLatihan(siswa));
}

export async function mulaiLatihan(req, res) {
  const siswa = await siswaLogin(req);
  const kuisId = ambilId(req.params.kuisId, 'ID kuis');
  const kuis = await Mobile.kuisBolehDiakses(kuisId, siswa);
  if (!kuis) return gagal(res, 'Kuis tidak ditemukan atau belum tersedia untuk kelas Anda', 404);

  const soal = await Soal.daftarUntukSiswa(kuisId); // tanpa kunci & pembahasan
  if (soal.length === 0) return gagal(res, 'Kuis ini belum punya soal', 409);

  const percobaanId = await Mobile.buatLatihan(siswa.id, kuisId);
  return ok(res, { percobaanId, kuisId, kuisJudul: kuis.judul, soal }, 'Latihan dimulai', 201);
}

export async function jawabLatihan(req, res) {
  const latihan = await latihanMilikSiswa(req);
  if (latihan.selesaiAt) return gagal(res, 'Percobaan ini sudah selesai', 409);

  const soalId = ambilId(req.body.soalId, 'ID soal');
  const soal = await Mobile.soalUntukDiperiksa(soalId, latihan.kuisId);
  if (!soal) return gagal(res, 'Soal tidak termasuk dalam latihan ini', 400);
  if (await Mobile.sudahDijawab(latihan.id, soalId)) {
    return gagal(res, 'Soal ini sudah dijawab', 409);
  }

  const yakin = req.body.yakin ?? null;
  if (yakin !== null && !TINGKAT_YAKIN.includes(yakin)) {
    return gagal(res, 'Tingkat keyakinan harus ragu, cukup, atau yakin', 400);
  }
  const waktuMs = req.body.waktuMs === undefined ? null : Number(req.body.waktuMs);
  if (waktuMs !== null && (!Number.isInteger(waktuMs) || waktuMs < 0)) {
    return gagal(res, 'waktuMs harus bilangan bulat tidak negatif', 400);
  }

  let benar;
  let opsiId = null;
  let isian = null;
  if (soal.tipe === 'isian') {
    isian = teks(req.body.isian);
    if (!isian) return gagal(res, 'Jawaban isian wajib diisi', 400);
    benar = soal.opsi.some((o) => bandingkanIsian(o.teks, isian));
  } else {
    opsiId = ambilId(req.body.opsiId, 'Opsi');
    const dipilih = soal.opsi.find((o) => o.id === opsiId);
    if (!dipilih) return gagal(res, 'Opsi tidak termasuk dalam soal ini', 400);
    benar = dipilih.kunci;
  }

  await Mobile.simpanJawabanLatihan({
    siswaId: req.siswa.id, soalId, opsiId, latihanId: latihan.id, isian, benar, waktuMs, yakin,
  });

  // Percobaan otomatis selesai setelah soal terakhir dijawab.
  const [semuaSoal, semuaJawaban] = await Promise.all([
    Mobile.idSoalKuis(latihan.kuisId),
    Mobile.jawabanLatihan(latihan.id),
  ]);
  const selesai = semuaJawaban.length >= semuaSoal.length;
  if (selesai) await Mobile.selesaikanLatihan(latihan.id, hitungSkor(semuaJawaban));

  // Kunci dan pembahasan baru dikirim SETELAH jawaban tersimpan.
  const kunci = soal.opsi.filter((o) => o.kunci);
  return ok(res, {
    benar,
    kunciHuruf: soal.tipe === 'isian' ? null : kunci[0].huruf,
    kunciTeks: kunci.map((o) => o.teks).join(' / '),
    pembahasan: soal.pembahasan,
    poin: hitungPoin(benar, waktuMs, soal.durasiDetik),
    percobaanSelesai: selesai,
  });
}

export async function hasilLatihan(req, res) {
  const latihan = await latihanMilikSiswa(req);
  const [daftarSoal, jawaban] = await Promise.all([
    Mobile.idSoalKuis(latihan.kuisId),
    Mobile.jawabanLatihan(latihan.id),
  ]);

  const jawabanPerSoal = new Map(jawaban.map((j) => [j.soalId, j]));
  const nomorSalah = [];
  const belumDijawab = [];
  const perBloom = {};
  daftarSoal.forEach((s, i) => {
    const j = jawabanPerSoal.get(s.id);
    perBloom[s.bloom] ??= { jumlah: 0, benar: 0 };
    perBloom[s.bloom].jumlah += 1;
    if (!j) belumDijawab.push(i + 1);
    else if (!j.benar) nomorSalah.push(i + 1);
    else perBloom[s.bloom].benar += 1;
  });

  const jumlahBenar = jawaban.filter((j) => j.benar).length;

  const akurasiBloom = {};
  for (const [bloom, b] of Object.entries(perBloom).sort()) {
    akurasiBloom[bloom] = Math.round((b.benar / b.jumlah) * 100);
  }

  return ok(res, {
    percobaanId: latihan.id,
    kuisId: latihan.kuisId,
    kuisJudul: latihan.kuisJudul,
    skor: hitungSkor(jawaban),
    selesai: Boolean(latihan.selesaiAt),
    jumlahSoal: daftarSoal.length,
    jumlahDijawab: jawaban.length,
    jumlahBenar,
    akurasi: daftarSoal.length === 0 ? 0 : Math.round((jumlahBenar / daftarSoal.length) * 100),
    akurasiBloom,
    nomorSalah,
    belumDijawab,
  });
}

export async function peringkat(req, res) {
  const siswa = await siswaLogin(req);
  const periode = req.query.periode ?? 'minggu';
  if (!PERIODE_HARI[periode]) {
    return gagal(res, 'Periode harus minggu atau bulan', 400);
  }

  const [anggota, jawaban] = await Promise.all([
    Mobile.siswaSekelas(siswa.kelasId),
    Mobile.jawabanKelasSejak(siswa.kelasId, PERIODE_HARI[periode]),
  ]);

  const poinSiswa = new Map(anggota.map((s) => [s.id, 0]));
  for (const j of jawaban) {
    poinSiswa.set(j.siswaId, (poinSiswa.get(j.siswaId) ?? 0) + hitungPoin(j.benar, j.waktuMs, j.durasiDetik));
  }

  const daftarSiswa = anggota
    .map((s) => ({ id: s.id, nama: s.nama, tim: s.tim, poin: poinSiswa.get(s.id), saya: s.id === siswa.id }))
    .sort((a, b) => b.poin - a.poin || a.nama.localeCompare(b.nama))
    .map((s, i) => ({ peringkat: i + 1, ...s }));

  const daftarTim = ['A', 'B', 'C', 'D']
    .map((tim) => {
      const anggotaTim = daftarSiswa.filter((s) => s.tim === tim);
      return { tim, poin: anggotaTim.reduce((t, s) => t + s.poin, 0), jumlahSiswa: anggotaTim.length };
    })
    .sort((a, b) => b.poin - a.poin)
    .map((t, i) => ({ peringkat: i + 1, ...t }));

  return ok(res, { periode, siswa: daftarSiswa, tim: daftarTim });
}
