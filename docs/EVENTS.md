# DOLAN — Event realtime (rancangan)

> **Status: belum diimplementasikan.** Tahap E9 (realtime) di PRD adalah target ideal dan
> bergantung pada handler Socket.io dari starter kit. Versi 1 berjalan tanpa realtime:
> smartboard menavigasi soal secara manual, dan siswa bergabung lewat `POST /api/mobile/sesi/gabung`.
> Dokumen ini adalah usulan kontrak agar tim web dan mobile punya acuan yang sama saat E9 dikerjakan.

## Koneksi

- URL: sama dengan API (`http://localhost:3000`), namespace default.
- Autentikasi: kirim token di `auth` saat connect: `io(URL, { auth: { token } })`.
  Token guru untuk smartboard, token siswa untuk aplikasi mobile.
- Room: satu room per sesi, nama = `sesi:<kodeRoom>`.

## Event

| Event | Arah | Payload | Keterangan |
|---|---|---|---|
| `sesi:gabung` | klien → server | `{ kodeRoom }` | Masuk room. Siswa harus sudah memanggil `POST /mobile/sesi/gabung`. |
| `sesi:peserta` | server → room | `{ peserta: [{ siswaId, nama, tim }] }` | Daftar peserta berubah. |
| `soal:tampil` | smartboard → server → room | `{ nomor, soal: { id, teks, tipe, bloom, durasiDetik, opsi: [{ id, huruf, teks }] } }` | **Tanpa kunci.** |
| `soal:jawab` | siswa → server | `{ soalId, opsiId?, isian?, waktuMs, yakin? }` | Server memeriksa dan menyimpan ke tabel `jawaban` (dengan `sesi_id`). |
| `soal:diterima` | server → siswa | `{ soalId }` | Konfirmasi jawaban tersimpan (belum ada kunci). |
| `soal:buka` | smartboard → server → room | `{ soalId, kunciHuruf, pembahasan }` | Kunci baru dikirim setelah waktu habis/guru membuka jawaban. |
| `skor:perbarui` | server → room | `{ tim: [{ tim, poin }], siswa: [{ siswaId, poin }] }` | Setelah `soal:buka`. |
| `petak:rebut` | server → room | `{ baris, kolom, tim }` | Khusus Rebut Sawah. |
| `sesi:selesai` | server → room | `{ sesiId }` | Saat guru menyelesaikan sesi. |

Aturan yang sama dengan REST berlaku: kunci jawaban tidak pernah dikirim ke siswa sebelum `soal:buka`.
