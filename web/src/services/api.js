// SEMUA pemanggilan API ada di file ini. Halaman dan komponen tidak boleh memanggil fetch langsung.
import { ambilToken, hapusSesiLogin } from './auth.js';
import * as dummy from '../data/dummy.js';

// true = pakai data contoh di src/data/dummy.js tanpa API (hanya untuk membaca data).
export const PAKAI_DUMMY = false;

const API_URL = import.meta.env.VITE_API_URL;
const BASE_URL = `${API_URL}/api`;

export class GalatApi extends Error {
  constructor(pesan, status) {
    super(pesan);
    this.status = status;
  }
}

async function minta(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = ambilToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let respons;
  try {
    respons = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new GalatApi(`Tidak bisa terhubung ke API (${API_URL}). Pastikan API sudah berjalan.`, 0);
  }

  const isi = await respons.json().catch(() => null);

  // Token kedaluwarsa atau tidak valid: hapus sesi lalu kembali ke halaman login.
  if (respons.status === 401 && token) {
    hapusSesiLogin();
    window.location.assign(window.location.pathname.startsWith('/arena') ? '/arena' : '/login');
  }
  if (!respons.ok) {
    throw new GalatApi(isi?.pesan || `Permintaan gagal (${respons.status})`, respons.status);
  }
  return isi.data;
}

async function mintaProgres(method, path, body) {
  const mulaiMs = Date.now();
  const progres = await minta(method, path, body);
  const selesaiMs = Date.now();
  const waktuServer = Number(progres.serverNowMs);
  return {
    ...progres,
    serverOffsetMs: Number.isFinite(waktuServer)
      ? waktuServer - (mulaiMs + selesaiMs) / 2
      : 0,
  };
}

// Membaca data: dari API, atau dari dummy bila PAKAI_DUMMY = true.
function baca(path, dataDummy) {
  if (PAKAI_DUMMY) return Promise.resolve(structuredClone(dataDummy));
  return minta('GET', path);
}

// Mengubah data: selalu lewat API.
function kirim(method, path, body) {
  if (PAKAI_DUMMY) {
    return Promise.reject(new GalatApi('Mode data dummy aktif. Ubah PAKAI_DUMMY menjadi false di services/api.js untuk menyimpan.', 0));
  }
  return minta(method, path, body);
}

function query(params) {
  const isi = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return isi.length ? `?${new URLSearchParams(isi)}` : '';
}

// ---------- Auth ----------
export function login(email, kataSandi) {
  if (PAKAI_DUMMY) return Promise.resolve({ token: 'dummy', guru: dummy.guru });
  return minta('POST', '/auth/login', { email, kataSandi });
}
export const ambilProfil = () => baca('/auth/saya', dummy.guru);
export const ubahProfil = (data) => kirim('PUT', '/auth/profil', data);
export const gantiKataSandi = (kataSandiLama, kataSandiBaru) =>
  kirim('PUT', '/auth/kata-sandi', { kataSandiLama, kataSandiBaru });

// ---------- Dashboard ----------
export const ambilDashboard = () => baca('/dashboard', dummy.dashboard);

// ---------- Kuis & soal ----------
export const daftarKuis = () => baca('/kuis', dummy.daftarKuis);
export const ambilKuis = (id) => baca(`/kuis/${id}`, dummy.detailKuis(id));
export const buatKuis = (data) => kirim('POST', '/kuis', data);
export const ubahKuis = (id, data) => kirim('PUT', `/kuis/${id}`, data);
export const hapusKuis = (id) => kirim('DELETE', `/kuis/${id}`);

export const ambilSoal = (id) => baca(`/soal/${id}`, dummy.soal(id));
export const buatSoal = (data) => kirim('POST', '/soal', data);
export const ubahSoal = (id, data) => kirim('PUT', `/soal/${id}`, data);
export const hapusSoal = (id) => kirim('DELETE', `/soal/${id}`);

// ---------- Kelas & siswa ----------
export const daftarKelas = () => baca('/kelas', dummy.daftarKelas);
export const buatKelas = (data) => kirim('POST', '/kelas', data);
export const ubahKelas = (id, data) => kirim('PUT', `/kelas/${id}`, data);
export const hapusKelas = (id) => kirim('DELETE', `/kelas/${id}`);
export const daftarSiswa = (kelasId) => baca(`/kelas/${kelasId}/siswa`, dummy.daftarSiswa(kelasId));
export const tambahSiswa = (kelasId, data) => kirim('POST', `/kelas/${kelasId}/siswa`, data);
export const acakTim = (kelasId) => kirim('POST', `/kelas/${kelasId}/acak-tim`);
export const ubahSiswa = (id, data) => kirim('PUT', `/siswa/${id}`, data);
export const hapusSiswa = (id) => kirim('DELETE', `/siswa/${id}`);

// ---------- Sesi ----------
export const daftarSesi = (status) =>
  baca(`/sesi${query({ status })}`, dummy.daftarSesi.filter((s) => !status || s.status === status));
export const ambilSesi = (id) => baca(`/sesi/${id}`, dummy.daftarSesi.find((s) => s.id === Number(id)));
export const ambilSoalSesi = (id) => baca(`/sesi/${id}/soal`, dummy.detailKuis(1).soal);
export const ambilProgresSesi = (id) => mintaProgres('GET', `/sesi/${id}/progres`);
export const ubahProgresSesi = (id, data) => mintaProgres('PUT', `/sesi/${id}/progres`, data);
export const ambilPetakSesi = (id) => baca(`/sesi/${id}/petak`, dummy.petak);
export const buatSesi = (data) => kirim('POST', '/sesi', data);
export const ubahSesi = (id, data) => kirim('PUT', `/sesi/${id}`, data);
export const duplikatSesi = (id) => kirim('POST', `/sesi/${id}/duplikat`);
export const hapusSesi = (id) => kirim('DELETE', `/sesi/${id}`);

// Smartboard membuka arena lewat kode room, jadi sesi dicari berdasarkan kodenya.
export async function cariSesiByKode(kodeRoom) {
  const hasil = await baca(
    `/sesi${query({ kodeRoom })}`,
    dummy.daftarSesi.filter((s) => s.kodeRoom === kodeRoom)
  );
  if (hasil.length === 0) throw new GalatApi(`Sesi dengan kode room ${kodeRoom} tidak ditemukan`, 404);
  return hasil[0];
}

// ---------- Laporan ----------
export const ambilLaporan = (kelasId, { kuisId, dari, sampai } = {}) =>
  baca(`/laporan/kelas/${kelasId}${query({ kuisId, dari, sampai })}`, dummy.laporan);
