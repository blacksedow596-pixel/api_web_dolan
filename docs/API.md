# DOLAN API

Dokumentasi REST API DOLAN untuk dashboard guru, smartboard, dan aplikasi mobile siswa.
Koleksi Postman: [`dolan.postman_collection.json`](dolan.postman_collection.json).

- **Base URL lokal:** `http://localhost:3000/api`
- **Dari HP di jaringan yang sama:** `http://<IP-laptop>:3000/api` (cek IP dengan `ipconfig` / `ifconfig`). Saat `NODE_ENV` bukan `production`, CORS mengizinkan semua origin.
- **Body request:** JSON, header `Content-Type: application/json`.

## Aturan umum

### Format respons

Semua respons, berhasil maupun gagal, berbentuk:

```json
{ "data": <isi atau null>, "pesan": "teks untuk pengguna" }
```

Saat gagal, `data` selalu `null` dan `pesan` berisi alasan dalam bahasa Indonesia yang bisa langsung ditampilkan ke pengguna.

### Kode HTTP

| Kode | Arti |
|---|---|
| 200 | Berhasil |
| 201 | Data baru dibuat |
| 400 | Validasi gagal (body/parameter salah) |
| 401 | Belum login, token salah/kedaluwarsa, atau token peran lain |
| 403 | Data ada tetapi bukan milik Anda |
| 404 | Data atau endpoint tidak ditemukan |
| 409 | Konflik (data ganda, data masih dipakai, sudah dijawab, dsb.) |
| 500 | Kesalahan server |

### Autentikasi

| Tanda | Header | Isi token | Berlaku |
|---|---|---|---|
| 🔒 | `Authorization: Bearer <token guru>` | `{ id, peran: "guru" }` | 8 jam |
| 🔑 | `Authorization: Bearer <token siswa>` | `{ id, kelasId, peran: "siswa" }` | 30 hari |

Token guru ditolak di endpoint 🔑 dan sebaliknya (401).

### Penamaan dan format data

- Field JSON memakai `camelCase` (`kuisId`, `durasiDetik`).
- Tanggal-waktu dikirim dan diterima sebagai waktu lokal tanpa zona: `"2026-12-15 07:30:00"`. Saat mengirim, format `"2026-12-15T07:30"` juga diterima.
- Status sesi: `draf`, `terjadwal`, `berlangsung`, `selesai`. Status kuis: `draf`, `siap`.
- Level Bloom: `C1`–`C6`. Kelompok: rendah = C1–C2, sedang = C3, HOTS = C4–C6.
- Tim: `A`, `B`, `C`, `D`.

### Poin

Satu jawaban benar bernilai **10 poin + bonus kecepatan 0–10**:
`poin = 10 + round(10 × max(0, 1 − waktuMs / (durasiDetik × 1000)))`. Jawaban salah bernilai 0.
Bila `waktuMs` tidak dikirim, jawaban benar bernilai 10.

### Akun contoh (setelah `npm run seed`)

| Peran | Login |
|---|---|
| Guru | `guru@dolan.test` / `password123` |
| Guru lain (uji kepemilikan) | `guru2@dolan.test` / `password123` |
| Siswa XI IPA 2 | kode kelas `KLS-7Q2`, NIS `20261040`–`20261047` |
| Siswa X IPA 1 | kode kelas `KLS-4M8`, NIS `20261048`–`20261055` |
| Kode room sesi | `482913` (terjadwal), `731406` (selesai), `905217` (draf, Rebut Sawah) |

---

## Daftar endpoint

| Method | URL | Auth | Fungsi |
|---|---|---|---|
| GET | [`/health`](#get-health) | – | Cek API dan database |
| POST | [`/auth/login`](#post-authlogin) | – | Login guru |
| GET | [`/auth/saya`](#get-authsaya) | 🔒 | Profil guru |
| PUT | [`/auth/profil`](#put-authprofil) | 🔒 | Ubah profil |
| PUT | [`/auth/kata-sandi`](#put-authkata-sandi) | 🔒 | Ganti kata sandi |
| GET | [`/dashboard`](#get-dashboard) | 🔒 | Ringkasan beranda guru |
| GET | [`/kuis`](#get-kuis) | 🔒 | Daftar kuis |
| POST | [`/kuis`](#post-kuis) | 🔒 | Buat kuis |
| GET | [`/kuis/:id`](#get-kuisid) | 🔒 | Detail kuis + soal |
| PUT | [`/kuis/:id`](#put-kuisid) | 🔒 | Ubah kuis |
| DELETE | [`/kuis/:id`](#delete-kuisid) | 🔒 | Hapus kuis |
| GET | [`/soal/:id`](#get-soalid) | 🔒 | Detail soal |
| POST | [`/soal`](#post-soal) | 🔒 | Buat soal + opsi |
| PUT | [`/soal/:id`](#put-soalid) | 🔒 | Ubah soal + ganti opsi |
| DELETE | [`/soal/:id`](#delete-soalid) | 🔒 | Hapus soal |
| GET | [`/kelas`](#get-kelas) | 🔒 | Daftar kelas |
| POST | [`/kelas`](#post-kelas) | 🔒 | Buat kelas |
| PUT | [`/kelas/:id`](#put-kelasid) | 🔒 | Ubah kelas |
| DELETE | [`/kelas/:id`](#delete-kelasid) | 🔒 | Hapus kelas |
| GET | [`/kelas/:id/siswa`](#get-kelasidsiswa) | 🔒 | Daftar siswa |
| POST | [`/kelas/:id/siswa`](#post-kelasidsiswa) | 🔒 | Tambah siswa |
| POST | [`/kelas/:id/acak-tim`](#post-kelasidacak-tim) | 🔒 | Bagi tim acak |
| PUT | [`/siswa/:id`](#put-siswaid) | 🔒 | Ubah siswa |
| DELETE | [`/siswa/:id`](#delete-siswaid) | 🔒 | Hapus siswa |
| GET | [`/sesi`](#get-sesi) | 🔒 | Daftar sesi |
| GET | [`/sesi/:id`](#get-sesiid) | 🔒 | Detail sesi + peserta |
| GET | [`/sesi/:id/soal`](#get-sesiidsoal) | 🔒 | Soal untuk smartboard |
| GET | [`/sesi/:id/progres`](#get-sesiidprogres) | 🔒 | Soal aktif dan waktu mulai |
| PUT | [`/sesi/:id/progres`](#put-sesiidprogres) | 🔒 | Perbarui soal aktif smartboard |
| GET | [`/sesi/:id/petak`](#get-sesiidpetak) | 🔒 | Papan Rebut Sawah |
| POST | [`/sesi`](#post-sesi) | 🔒 | Buat sesi |
| PUT | [`/sesi/:id`](#put-sesiid) | 🔒 | Ubah sesi / status |
| POST | [`/sesi/:id/duplikat`](#post-sesiidduplikat) | 🔒 | Gandakan sesi |
| DELETE | [`/sesi/:id`](#delete-sesiid) | 🔒 | Hapus sesi |
| GET | [`/laporan/kelas/:id`](#get-laporankelasid) | 🔒 | Laporan kelas |
| POST | [`/mobile/masuk`](#post-mobilemasuk) | – | Siswa masuk |
| GET | [`/mobile/beranda`](#get-mobileberanda) | 🔑 | Beranda siswa |
| POST | [`/mobile/sesi/gabung`](#post-mobilesesigabung) | 🔑 | Gabung sesi |
| POST | [`/mobile/sesi/:id/jawab`](#post-mobilesesiidjawab) | 🔑 | Jawab soal sesi |
| GET | [`/mobile/latihan`](#get-mobilelatihan) | 🔑 | Daftar kuis & paket Bank Soal |
| GET | [`/mobile/bank-soal`](#get-mobilebank-soal) | 🔑 | Daftar paket & soal Bank Soal (tanpa kunci) |
| POST | [`/mobile/latihan/:kuisId/mulai`](#post-mobilelatihankuisidmulai) | 🔑 | Mulai latihan |
| POST | [`/mobile/latihan/percobaan/:id/jawab`](#post-mobilelatihanpercobaanidjawab) | 🔑 | Kirim jawaban |
| GET | [`/mobile/latihan/percobaan/:id/hasil`](#get-mobilelatihanpercobaanidhasil) | 🔑 | Hasil latihan |
| GET | [`/mobile/peringkat`](#get-mobileperingkat) | 🔑 | Peringkat siswa & tim |

Kesalahan yang berlaku untuk semua endpoint 🔒/🔑 tidak diulang di tiap bagian:
`401` tanpa token atau token tidak valid, `400 "ID ... tidak valid"` bila `:id` bukan angka positif,
`404` bila data tidak ada, dan `403` bila data milik guru lain.

---

## Umum

### GET `/health`

Cek API hidup dan terhubung ke database.

```json
// 200
{ "data": { "api": "ok", "database": "ok" }, "pesan": "DOLAN API berjalan" }

// 500 — database mati atau kredensial salah
{ "data": { "api": "ok", "database": "gagal", "kode": "ECONNREFUSED" }, "pesan": "Database tidak terhubung (ECONNREFUSED)" }
```

---

## Auth guru

### POST `/auth/login`

```json
// request
{ "email": "guru@dolan.test", "kataSandi": "password123" }

// 200
{
  "data": {
    "token": "eyJhbGciOi...",
    "guru": { "id": 1, "nama": "Guru Demo", "email": "guru@dolan.test", "mapel": "Matematika", "sekolah": "SMA Nusantara" }
  },
  "pesan": "Login berhasil"
}

// 400
{ "data": null, "pesan": "Email dan kata sandi wajib diisi" }
// 401
{ "data": null, "pesan": "Email atau kata sandi salah" }
```

### GET `/auth/saya` 🔒

```json
// 200
{ "data": { "id": 1, "nama": "Guru Demo", "email": "guru@dolan.test", "mapel": "Matematika", "sekolah": "SMA Nusantara" }, "pesan": "OK" }
```

### PUT `/auth/profil` 🔒

`nama` dan `email` wajib; `mapel` dan `sekolah` opsional.

```json
// request
{ "nama": "Bu Sari", "email": "sari@dolan.test", "mapel": "Matematika", "sekolah": "SMA Nusantara" }

// 200 — data profil terbaru
{ "data": { "id": 1, "nama": "Bu Sari", "email": "sari@dolan.test", "mapel": "Matematika", "sekolah": "SMA Nusantara" }, "pesan": "Profil tersimpan" }

// 400
{ "data": null, "pesan": "Format email tidak valid" }
// 409
{ "data": null, "pesan": "Email sudah dipakai akun lain" }
```

### PUT `/auth/kata-sandi` 🔒

```json
// request
{ "kataSandiLama": "password123", "kataSandiBaru": "rahasiaBaru2026" }

// 200
{ "data": null, "pesan": "Kata sandi berhasil diganti" }

// 400
{ "data": null, "pesan": "Kata sandi baru minimal 8 karakter" }
{ "data": null, "pesan": "Kata sandi lama salah" }
```

---

## Dashboard

### GET `/dashboard` 🔒

`soalSiap` = jumlah soal di kuis berstatus `siap`. `persenHots` = persen soal C4–C6. `sesiAktif` berisi maksimal 5 sesi berlangsung/terjadwal.

```json
// 200
{
  "data": {
    "totalSoal": 12,
    "soalSiap": 10,
    "persenHots": 25,
    "soalTerbaru": [
      { "id": 12, "teks": "Bentuk sederhana dari (3x²)³ adalah…", "tipe": "pilihan_ganda", "bloom": "C3",
        "createdAt": "2026-12-12 08:11:00", "kuisId": 3, "kuisJudul": "Bab 1 · Eksponen" }
    ],
    "sesiPerStatus": { "draf": 1, "terjadwal": 1, "berlangsung": 0, "selesai": 1 },
    "sesiAktif": [
      { "id": 1, "nama": "Pemanasan Bab 3", "status": "terjadwal", "jadwal": "2026-12-15 07:30:00",
        "kodeRoom": "482913", "template": "speed_clash", "kelasNama": "XI IPA 2" }
    ]
  },
  "pesan": "OK"
}
```

---

## Kuis

### GET `/kuis` 🔒

`sebaranBloom` dalam persen (dibulatkan, jumlahnya bisa 99–101).

```json
// 200
{
  "data": [
    {
      "id": 1, "judul": "Bab 3 · Barisan dan deret", "mapel": "Matematika", "bab": "Bab 3",
      "kelasSasaran": "XI", "status": "siap", "createdAt": "2026-12-04 08:00:00",
      "jumlahSoal": 6, "sebaranBloom": { "rendah": 33, "sedang": 33, "hots": 33 }
    }
  ],
  "pesan": "OK"
}
```

### POST `/kuis` 🔒

`judul` (maks. 150) dan `mapel` wajib. `bab`, `kelasSasaran` (maks. 10, mis. `"X"`, `"XI"`) opsional.
Kuis baru selalu `draf` karena belum punya soal.

```json
// request
{ "judul": "Bab 4 · Logaritma", "mapel": "Matematika", "bab": "Bab 4", "kelasSasaran": "X" }

// 201
{ "data": { "id": 5, "judul": "Bab 4 · Logaritma", "mapel": "Matematika", "bab": "Bab 4", "kelasSasaran": "X",
            "status": "draf", "createdAt": "2026-12-14 09:14:30", "jumlahSoal": 0 }, "pesan": "Kuis dibuat" }

// 400
{ "data": null, "pesan": "Judul kuis wajib diisi" }
{ "data": null, "pesan": "Kuis baru belum punya soal, simpan sebagai draf dulu" }
```

### GET `/kuis/:id` 🔒

Detail kuis beserta semua soal dan opsinya (termasuk `kunci`).

```json
// 200
{
  "data": {
    "id": 1, "judul": "Bab 3 · Barisan dan deret", "mapel": "Matematika", "bab": "Bab 3", "kelasSasaran": "XI",
    "status": "siap", "createdAt": "2026-12-04 08:00:00", "jumlahSoal": 6,
    "soal": [
      {
        "id": 1, "kuisId": 1, "tipe": "pilihan_ganda", "teks": "Suku ke-7 dari barisan 3, 7, 11, … adalah?",
        "bloom": "C3", "kesulitan": "sedang", "durasiDetik": 30, "pembahasan": "U7 = 3 + 6 × 4 = 27",
        "createdAt": "2026-12-04 08:10:00",
        "opsi": [
          { "id": 1, "huruf": "A", "teks": "23", "kunci": false },
          { "id": 2, "huruf": "B", "teks": "27", "kunci": true },
          { "id": 3, "huruf": "C", "teks": "31", "kunci": false },
          { "id": 4, "huruf": "D", "teks": "28", "kunci": false }
        ]
      }
    ]
  },
  "pesan": "OK"
}

// 403
{ "data": null, "pesan": "Kuis ini bukan milik Anda" }
// 404
{ "data": null, "pesan": "Kuis tidak ditemukan" }
```

### PUT `/kuis/:id` 🔒

Body sama dengan POST, ditambah `status` (`draf` | `siap`). Kirim semua field.

```json
// request
{ "judul": "Bab 4 · Logaritma", "mapel": "Matematika", "bab": "Bab 4", "kelasSasaran": "X", "status": "siap" }

// 200 — kuis terbaru (bentuk sama dengan POST)
// 400
{ "data": null, "pesan": "Kuis tanpa soal belum bisa ditandai siap" }
```

### DELETE `/kuis/:id` 🔒

Menghapus kuis beserta soal dan opsinya.

```json
// 200
{ "data": null, "pesan": "Kuis dihapus" }

// 409 — dipakai sesi berlangsung
{ "data": null, "pesan": "Kuis sedang dipakai sesi yang berlangsung dan tidak bisa dihapus" }
// 409 — masih dipakai sesi lain (agar riwayat laporan tidak hilang diam-diam)
{ "data": null, "pesan": "Kuis masih dipakai 2 sesi. Hapus sesinya terlebih dahulu." }
```

---

## Soal

### Aturan validasi soal

Divalidasi di API (dan juga di form web):

| Field | Aturan |
|---|---|
| `kuisId` | wajib, kuis milik guru yang login |
| `tipe` | `pilihan_ganda` \| `benar_salah` \| `isian` |
| `teks` | wajib, tidak boleh kosong |
| `bloom` | `C1`–`C6` |
| `kesulitan` | `mudah` \| `sedang` \| `sulit` (default `sedang`) |
| `durasiDetik` | bilangan bulat 5–300 (default 30) |
| `pembahasan` | opsional |
| `opsi` | array `{ teks, kunci }`. **Pilihan ganda:** tepat 4, tepat satu `kunci: true`. **Benar/salah:** tepat 2, tepat satu kunci. **Isian:** 1–4 jawaban yang diterima (semua dianggap kunci). Teks opsi wajib, maks. 255 karakter. |

`huruf` opsi diberikan otomatis sesuai urutan (A, B, C, D); nilai `huruf` yang dikirim diabaikan.

### GET `/soal/:id` 🔒

```json
// 200
{ "data": { "id": 1, "kuisId": 1, "tipe": "pilihan_ganda", "teks": "...", "bloom": "C3", "kesulitan": "sedang",
            "durasiDetik": 30, "pembahasan": "...", "createdAt": "2026-12-04 08:10:00",
            "opsi": [ { "id": 1, "huruf": "A", "teks": "23", "kunci": false } ] }, "pesan": "OK" }
```

### POST `/soal` 🔒

```json
// request
{
  "kuisId": 1,
  "tipe": "pilihan_ganda",
  "teks": "Suku ke-7 dari barisan 3, 7, 11, … adalah?",
  "bloom": "C3",
  "kesulitan": "sedang",
  "durasiDetik": 30,
  "pembahasan": "U7 = 3 + 6 × 4 = 27",
  "opsi": [
    { "huruf": "A", "teks": "23", "kunci": false },
    { "huruf": "B", "teks": "27", "kunci": true },
    { "huruf": "C", "teks": "31", "kunci": false },
    { "huruf": "D", "teks": "28", "kunci": false }
  ]
}

// 201 — soal lengkap (bentuk sama dengan GET /soal/:id)
{ "data": { "id": 13, "kuisId": 1, "teks": "...", "opsi": [ ... ] }, "pesan": "Soal tersimpan" }

// 400 (contoh)
{ "data": null, "pesan": "Harus ada tepat satu kunci jawaban" }
{ "data": null, "pesan": "Soal pilihan ganda harus punya tepat 4 opsi (A–D)" }
{ "data": null, "pesan": "Durasi harus bilangan bulat antara 5 dan 300 detik" }
{ "data": null, "pesan": "Teks soal wajib diisi" }
// 403
{ "data": null, "pesan": "Kuis ini bukan milik Anda" }
```

Contoh soal isian:

```json
{ "kuisId": 2, "tipe": "isian", "teks": "Jika f(x) = x² − 1, berapakah f(3)?", "bloom": "C3",
  "durasiDetik": 30, "opsi": [ { "teks": "8" }, { "teks": "delapan" } ] }
```

### PUT `/soal/:id` 🔒

Body sama dengan POST. `kuisId` opsional (bila diisi, soal dipindah ke kuis itu; kuisnya harus milik Anda). **Semua opsi lama diganti** dengan opsi yang dikirim.

```json
// 200
{ "data": { "id": 13, "tipe": "benar_salah", "opsi": [ { "id": 46, "huruf": "A", "teks": "Benar", "kunci": false }, { "id": 47, "huruf": "B", "teks": "Salah", "kunci": true } ], "...": "..." }, "pesan": "Soal tersimpan" }
```

### DELETE `/soal/:id` 🔒

```json
// 200
{ "data": null, "pesan": "Soal dihapus" }
```

---

## Kelas & siswa

### GET `/kelas` 🔒

```json
// 200
{ "data": [ { "id": 1, "nama": "XI IPA 2", "tahunAjaran": "2026/2027", "kodeGabung": "KLS-7Q2", "jumlahSiswa": 8 } ], "pesan": "OK" }
```

### POST `/kelas` 🔒

`nama` wajib (maks. 40), `tahunAjaran` opsional. `kodeGabung` dibuat otomatis (format `KLS-XXX`, unik).

```json
// request
{ "nama": "XI IPS 1", "tahunAjaran": "2026/2027" }

// 201
{ "data": { "id": 4, "nama": "XI IPS 1", "tahunAjaran": "2026/2027", "kodeGabung": "KLS-RBV", "jumlahSiswa": 0 }, "pesan": "Kelas dibuat" }

// 400
{ "data": null, "pesan": "Nama kelas wajib diisi" }
```

### PUT `/kelas/:id` 🔒

Body sama dengan POST. Kode gabung tidak berubah.

```json
// 200 — kelas terbaru
{ "data": { "id": 4, "nama": "XI IPS 2", "tahunAjaran": "2026/2027", "kodeGabung": "KLS-RBV", "jumlahSiswa": 0 }, "pesan": "Kelas tersimpan" }
```

### DELETE `/kelas/:id` 🔒

Menghapus kelas beserta siswanya.

```json
// 200
{ "data": null, "pesan": "Kelas dihapus" }
// 409
{ "data": null, "pesan": "Kelas masih dipakai 2 sesi. Hapus sesinya terlebih dahulu." }
```

### GET `/kelas/:id/siswa` 🔒

`statusAkun`: `aktif` (sudah pernah masuk lewat aplikasi) atau `belum_masuk`.

```json
// 200
{
  "data": [
    { "id": 1, "kelasId": 1, "nama": "Rara Anggraini", "nis": "20261040", "timDefault": "A",
      "loginTerakhir": "2026-12-14 09:20:00", "statusAkun": "aktif" }
  ],
  "pesan": "OK"
}
```

### POST `/kelas/:id/siswa` 🔒

`nama` dan `nis` wajib. `nis` maks. 20 karakter (angka/huruf/titik/strip), **unik dalam satu kelas**. `timDefault` `A`–`D` (default `A`).

```json
// request
{ "nama": "Siswa Baru", "nis": "20261099", "timDefault": "C" }

// 201
{ "data": { "id": 18, "kelasId": 1, "nama": "Siswa Baru", "nis": "20261099", "timDefault": "C",
            "loginTerakhir": null, "statusAkun": "belum_masuk" }, "pesan": "Siswa ditambahkan" }

// 409
{ "data": null, "pesan": "NIS 20261040 sudah terdaftar di kelas ini" }
```

### POST `/kelas/:id/acak-tim` 🔒

Mengacak siswa lalu membaginya bergiliran ke tim A–D (selisih jumlah antartim maksimal 1). Tanpa body.

```json
// 200 — daftar siswa dengan tim baru
{ "data": [ { "id": 2, "nama": "Bima Saputra", "timDefault": "D", "...": "..." } ], "pesan": "Tim dibagi secara acak" }
```

### PUT `/siswa/:id` 🔒

Body sama dengan tambah siswa.

```json
// 200
{ "data": { "id": 18, "kelasId": 1, "nama": "Siswa Ubah", "nis": "20261100", "timDefault": "D", "...": "..." }, "pesan": "Data siswa tersimpan" }
// 409
{ "data": null, "pesan": "NIS 20261040 sudah terdaftar di kelas ini" }
```

### DELETE `/siswa/:id` 🔒

Riwayat jawaban siswa ikut terhapus.

```json
// 200
{ "data": null, "pesan": "Siswa dihapus" }
```

---

## Sesi game

Objek sesi:

```json
{
  "id": 1, "nama": "Pemanasan Bab 3",
  "kuisId": 1, "kuisJudul": "Bab 3 · Barisan dan deret",
  "kelasId": 1, "kelasNama": "XI IPA 2",
  "template": "speed_clash", "mode": "latihan", "jumlahSoal": 6,
  "kodeRoom": "482913", "status": "terjadwal",
  "jadwal": "2026-12-15 07:30:00", "mulaiAt": null, "selesaiAt": null,
  "jumlahPeserta": 0
}
```

### GET `/sesi?status=&kodeRoom=` 🔒

Kedua query opsional. Urutan: berlangsung, terjadwal, draf, selesai; lalu jadwal terdekat.

```json
// GET /api/sesi?status=terjadwal → 200
{ "data": [ { "id": 1, "nama": "Pemanasan Bab 3", "status": "terjadwal", "...": "..." } ], "pesan": "OK" }

// 400
{ "data": null, "pesan": "Filter status harus draf, terjadwal, berlangsung, atau selesai" }
```

Smartboard memakai `?kodeRoom=482913` untuk membuka arena dari kode room.

### GET `/sesi/:id` 🔒

Objek sesi ditambah daftar `peserta`.

```json
// 200
{ "data": { "id": 2, "nama": "Kuis harian Barisan", "...": "...",
            "peserta": [ { "siswaId": 5, "nama": "Eka Wulandari", "tim": "A", "poin": 75, "tereliminasi": false } ] }, "pesan": "OK" }
```

### GET `/sesi/:id/soal` 🔒

Soal untuk smartboard (**dengan** kunci dan pembahasan), sebanyak `jumlahSoal` sesi, urut sesuai urutan soal di kuis. Bentuk tiap soal sama dengan [GET `/soal/:id`](#get-soalid).

### GET `/sesi/:id/petak` 🔒

Papan Rebut Sawah 5×5 (25 petak). Hanya untuk sesi `rebut_sawah`; papan dibuat otomatis saat sesi dibuat.

```json
// 200
{ "data": [ { "id": 1, "baris": 1, "kolom": 1, "nilai": 10, "timPemilik": null } ], "pesan": "OK" }
// 400
{ "data": null, "pesan": "Sesi ini tidak memakai template Rebut Sawah" }
```

### GET `/sesi/:id/progres` 🔒

Mengambil soal aktif sesi beserta waktu mulai epoch dalam milidetik. `soalId: null`
berarti smartboard belum memilih soal.

```json
{
  "data": { "soalId": 34, "mulaiMs": 1797360000000, "jawabanDitampilkan": false, "serverNowMs": 1797360001200 },
  "pesan": "OK"
}
```

### PUT `/sesi/:id/progres` 🔒

Dipanggil smartboard saat memilih soal, menampilkan, atau menyembunyikan jawaban.
Waktu mulai diatur ulang saat soal aktif berubah; pembaruan status jawaban pada soal
yang sama tidak mereset timer.

```json
{ "soalId": 34, "jawabanDitampilkan": false }
```

Respons berisi state progres yang tersimpan dengan bentuk sama seperti GET.

### POST `/sesi` 🔒

| Field | Aturan |
|---|---|
| `nama` | wajib, maks. 100 |
| `kuisId` | wajib, milik Anda, **minimal punya 1 soal** |
| `kelasId` | wajib, milik Anda |
| `template` | `speed_clash` \| `rebut_sawah` |
| `mode` | `latihan` \| `arena` (default `latihan`) |
| `jumlahSoal` | 1 sampai jumlah soal kuis (default: semua soal) |
| `jadwal` | opsional, `YYYY-MM-DDTHH:MM` |
| `status` | `draf` \| `terjadwal` (default `draf`) |

`kodeRoom` 6 digit unik dibuat otomatis.

```json
// request
{
  "nama": "Pemanasan Bab 3", "kuisId": 1, "kelasId": 1,
  "template": "speed_clash", "mode": "latihan", "jumlahSoal": 5,
  "jadwal": "2026-12-15T07:30:00", "status": "terjadwal"
}

// 201 — objek sesi lengkap
{ "data": { "id": 9, "kodeRoom": "871269", "status": "terjadwal", "...": "..." }, "pesan": "Sesi dibuat" }

// 400 (contoh)
{ "data": null, "pesan": "Kuis ini belum punya soal, tambahkan soal terlebih dahulu" }
{ "data": null, "pesan": "Kuis ini hanya memiliki 6 soal" }
{ "data": null, "pesan": "Jadwal harus berformat YYYY-MM-DDTHH:MM" }
{ "data": null, "pesan": "Sesi baru hanya bisa disimpan sebagai draf atau terjadwal" }
```

### PUT `/sesi/:id` 🔒

Body boleh **sebagian** field (field lain tidak berubah). Aturan sama dengan POST, dan `status` boleh keempat nilai.
Saat status berubah menjadi `berlangsung`, `mulaiAt` diisi waktu sekarang; saat menjadi `selesai`, `selesaiAt` diisi.

```json
// request — mulai sesi
{ "status": "berlangsung" }

// 200 — objek sesi terbaru
{ "data": { "id": 1, "status": "berlangsung", "mulaiAt": "2026-12-15 07:31:02", "...": "..." }, "pesan": "Sesi tersimpan" }
```

### POST `/sesi/:id/duplikat` 🔒

Menggandakan sesi sebagai `draf` dengan nama `"<nama> (salinan)"`, kode room baru, dan tanpa jadwal. Tanpa body.

```json
// 201
{ "data": { "id": 10, "nama": "Pemanasan Bab 3 (salinan)", "status": "draf", "kodeRoom": "247329", "...": "..." }, "pesan": "Sesi digandakan sebagai draf" }
```

### DELETE `/sesi/:id` 🔒

Peserta, papan, dan jawaban sesi ikut terhapus.

```json
// 200
{ "data": null, "pesan": "Sesi dihapus" }
// 409
{ "data": null, "pesan": "Sesi yang sedang berlangsung tidak bisa dihapus. Selesaikan dulu." }
```

---

## Laporan

### GET `/laporan/kelas/:id?kuisId=&dari=&sampai=` 🔒

Semua query opsional. `dari`/`sampai` berformat `YYYY-MM-DD` (inklusif). Data dihitung dari tabel `jawaban` (sesi + latihan) siswa kelas tersebut.

- `rataRataSkor`: rata-rata akurasi (persen benar) per siswa yang menjawab.
- `partisipasi`: persen siswa kelas yang menjawab minimal satu soal.
- `siswaPerluPerhatian`: maksimal 5 siswa dengan akurasi < 60%, terendah dulu.
- `soalTersulit`: 5 soal dengan akurasi terendah.

```json
// 200
{
  "data": {
    "kelas": { "id": 1, "nama": "XI IPA 2", "jumlahSiswa": 8 },
    "filter": { "kuisId": null, "dari": null, "sampai": null },
    "ringkasan": { "jumlahSesi": 1, "rataRataSkor": 57, "partisipasi": 100, "akurasiHots": 44, "jumlahJawaban": 54 },
    "akurasiBloom": [
      { "bloom": "C1", "jumlahJawaban": 9, "benar": 8, "akurasi": 89 },
      { "bloom": "C6", "jumlahJawaban": 0, "benar": 0, "akurasi": 0 }
    ],
    "siswaPerluPerhatian": [ { "id": 4, "nama": "Dimas Pratama", "nis": "20261043", "jumlahJawaban": 6, "akurasi": 33 } ],
    "soalTersulit": [ { "id": 1, "teks": "Suku ke-7 dari barisan 3, 7, 11, … adalah?", "bloom": "C3", "jumlahJawaban": 9, "akurasi": 22 } ]
  },
  "pesan": "OK"
}

// 400
{ "data": null, "pesan": "Tanggal \"dari\" harus berformat YYYY-MM-DD" }
```

---

## API mobile (siswa)

Alur umum aplikasi mobile:

1. `POST /mobile/masuk` → simpan `token`.
2. `GET /mobile/beranda` untuk layar utama.
3. Latihan mandiri: `GET /mobile/latihan` → `POST /mobile/latihan/:kuisId/mulai` → untuk tiap soal `POST .../percobaan/:id/jawab` → `GET .../percobaan/:id/hasil`.
4. Sesi kelas: `POST /mobile/sesi/gabung` dengan kode room dari smartboard.

> **Keamanan kunci jawaban:** `mulai` tidak pernah mengirim `kunci` atau `pembahasan`. Keduanya baru dikirim di respons `jawab`, setelah jawaban siswa tersimpan. Soal isian dikirim dengan `opsi: []`.

### POST `/mobile/masuk`

`kodeKelas` tidak peka huruf besar/kecil.

```json
// request
{ "kodeKelas": "KLS-7Q2", "nis": "20261040" }

// 200
{
  "data": {
    "token": "eyJhbGciOi...",
    "siswa": { "id": 1, "nama": "Rara Anggraini", "kelas": "XI IPA 2", "tim": "A" }
  },
  "pesan": "Berhasil masuk"
}

// 400
{ "data": null, "pesan": "Kode kelas dan NIS wajib diisi" }
// 401
{ "data": null, "pesan": "Kode kelas atau NIS tidak cocok" }
```

### GET `/mobile/beranda` 🔑

```json
// 200
{
  "data": {
    "siswa": { "id": 1, "nama": "Rara Anggraini", "kelas": "XI IPA 2", "tim": "A" },
    "sesiBerlangsung": [
      { "id": 4, "nama": "Pemanasan Bab 3", "template": "speed_clash", "mode": "latihan",
        "kodeRoom": "482913", "mulaiAt": "2026-12-15 07:31:02", "kuisJudul": "Bab 3 · Barisan dan deret" }
    ],
    "sesiTersedia": [
      { "id": 4, "nama": "Pemanasan Bab 3", "template": "speed_clash", "mode": "latihan",
        "status": "berlangsung", "kodeRoom": "482913", "jumlahSoal": 6,
        "kuisJudul": "Bab 3 · Barisan dan deret" }
    ],
    "statistik": { "jumlahJawaban": 12, "akurasi": 42, "latihanSelesai": 1, "sesiDiikuti": 1, "poinSesi": 16 },
    "latihanTerakhir": [
      { "percobaanId": 1, "kuisId": 1, "kuisJudul": "Bab 3 · Barisan dan deret", "skor": 60,
        "mulaiAt": "2026-12-13 19:30:00", "selesaiAt": "2026-12-13 19:30:00" }
    ]
  },
  "pesan": "OK"
}

// 401 — siswa sudah dihapus guru
{ "data": null, "pesan": "Akun siswa tidak ditemukan, silakan masuk ulang" }
```

### POST `/mobile/sesi/gabung` 🔑

Hanya untuk sesi kelas siswa sendiri yang berstatus `terjadwal` atau `berlangsung`. Bergabung ulang aman (tidak membuat data ganda). Tim peserta = tim default siswa.

```json
// request
{ "kodeRoom": "482913" }

// 200
{
  "data": {
    "sesi": { "id": 1, "nama": "Pemanasan Bab 3", "template": "speed_clash", "mode": "latihan",
              "status": "terjadwal", "kodeRoom": "482913", "jumlahSoal": 6, "kuisJudul": "Bab 3 · Barisan dan deret" },
    "peserta": { "tim": "A", "poin": 0 },
    "soal": [],
    "progres": null,
    "serverNowMs": 1797360001200
  },
  "pesan": "Berhasil bergabung ke sesi"
}

// 400
{ "data": null, "pesan": "Kode room harus 6 digit angka" }
// 403
{ "data": null, "pesan": "Sesi ini bukan untuk kelas Anda" }
// 404
{ "data": null, "pesan": "Sesi dengan kode room ini tidak ditemukan" }
// 409
{ "data": null, "pesan": "Sesi belum dibuka oleh guru" }
{ "data": null, "pesan": "Sesi sudah selesai" }
```

Jika sesi sudah `berlangsung`, `soal` berisi hingga `jumlahSoal` soal tanpa kunci
jawaban atau pembahasan. Siswa yang bergabung saat sesi masih `terjadwal` harus
mengirim ulang permintaan setelah guru memulai sesi. Saat berlangsung, `progres`
berisi state soal aktif; untuk sesi terjadwal nilainya `null`.

### GET `/mobile/sesi/:id/progres` 🔑

Siswa harus sudah bergabung. Polling endpoint ini memberi tahu soal aktif dan
waktu mulai yang sama dengan smartboard; `mulaiMs` adalah epoch dalam milidetik.

```json
{
  "data": {
    "sesiId": 1, "status": "berlangsung", "soalId": 34,
    "mulaiMs": 1797360000000, "jawabanDitampilkan": false,
    "serverNowMs": 1797360001200
  },
  "pesan": "OK"
}
```

### POST `/mobile/sesi/:id/jawab` 🔑

Siswa harus sudah bergabung ke sesi yang sedang berlangsung. Soal harus termasuk
dalam jumlah soal yang dipilih guru dan sedang aktif di smartboard. Jawaban
ditolak bila guru telah berpindah soal atau waktunya habis. Kunci dan pembahasan
hanya dikirim setelah jawaban tersimpan. Setiap siswa hanya dapat menjawab satu
kali untuk setiap soal.

```json
// pilihan ganda
{ "soalId": 34, "opsiId": 122, "waktuMs": 8120, "yakin": "cukup" }

// isian
{ "soalId": 35, "isian": "Jakarta", "waktuMs": 9400 }

// waktu habis
{ "soalId": 36, "timeout": true, "waktuMs": 30000 }

// 200
{ "data": { "soalId": 34, "benar": true, "kunciHuruf": "B",
            "kunciTeks": "Jawaban", "pembahasan": "...", "poin": 18 },
  "pesan": "Jawaban sesi tersimpan" }
```

### GET `/mobile/latihan` 🔑

Semua kuis/paket di Bank Soal milik guru kelas siswa yang memiliki minimal 1 soal (baik `siap` maupun `draf`, semua kelas sasaran), ditambah paket otomatis `Semua Soal · Bank Soal` (`id: 1000000`) yang menggabungkan seluruh soal Bank Soal. `skorTerakhir` = skor percobaan selesai terakhir, atau `null`.

```json
// 200
{
  "data": [
    { "id": 1, "judul": "Bab 3 · Barisan dan deret", "mapel": "Matematika", "bab": "Bab 3",
      "kelasSasaran": "XI", "jumlahSoal": 6, "skorTerakhir": 60 },
    { "id": 1000000, "judul": "Semua Soal · Bank Soal", "mapel": "Semua Mapel", "bab": "Bank Soal",
      "kelasSasaran": null, "jumlahSoal": 12, "skorTerakhir": null }
  ],
  "pesan": "OK"
}
```

### GET `/mobile/bank-soal` 🔑

Mengembalikan daftar paket (`paket`) dan seluruh soal aktif (`soal`) di Bank Soal milik guru kelas siswa **tanpa kunci jawaban dan pembahasan** (untuk soal `isian`, `opsi` selalu `[]`).

```json
// 200
{
  "data": {
    "totalSoal": 12,
    "paket": [ ... ],
    "soal": [
      {
        "id": 1, "kuisId": 1, "kuisJudul": "Bab 3 · Barisan dan deret", "mapel": "Matematika", "bab": "Bab 3",
        "tipe": "pilihan_ganda", "teks": "...", "bloom": "C3", "kesulitan": "sedang", "durasiDetik": 30,
        "opsi": [ { "id": 1, "huruf": "A", "teks": "23" } ]
      }
    ]
  },
  "pesan": "OK"
}
```

### POST `/mobile/latihan/:kuisId/mulai` 🔑

Menerima ID kuis atau `1000000` / `bank-soal` untuk mengerjakan seluruh Bank Soal. Membuat percobaan baru dan mengembalikan semua soal **tanpa kunci dan pembahasan**.

```json
// 201
{
  "data": {
    "percobaanId": 120,
    "kuisId": 2,
    "kuisJudul": "Bab 2 · Fungsi",
    "soal": [
      {
        "id": 7, "tipe": "pilihan_ganda", "teks": "Jika f(x) = 2x + 3, maka f(4) = …", "bloom": "C3", "durasiDetik": 30,
        "opsi": [
          { "id": 23, "huruf": "A", "teks": "8" },
          { "id": 24, "huruf": "B", "teks": "10" },
          { "id": 25, "huruf": "C", "teks": "11" },
          { "id": 26, "huruf": "D", "teks": "14" }
        ]
      },
      { "id": 10, "tipe": "isian", "teks": "Jika f(x) = x² − 1, berapakah f(3)?", "bloom": "C3", "durasiDetik": 30, "opsi": [] }
    ]
  },
  "pesan": "Latihan dimulai"
}

// 404
{ "data": null, "pesan": "Kuis tidak ditemukan atau belum tersedia untuk kelas Anda" }
```

### POST `/mobile/latihan/percobaan/:id/jawab` 🔑

Kirim satu jawaban. Untuk pilihan ganda / benar-salah kirim `opsiId`; untuk isian kirim `isian` (dicocokkan tanpa membedakan huruf besar/kecil dan spasi berlebih).
`waktuMs` (bilangan bulat ≥ 0) dan `yakin` (`ragu` | `cukup` | `yakin`) opsional.
Setelah soal terakhir dijawab, percobaan otomatis selesai (`percobaanSelesai: true`).

```json
// request — pilihan ganda
{ "soalId": 7, "opsiId": 25, "waktuMs": 8400, "yakin": "yakin" }
// request — isian
{ "soalId": 10, "isian": "8", "waktuMs": 5000 }

// 200 — kunci dan pembahasan baru dikirim setelah siswa menjawab
{
  "data": { "benar": true, "kunciHuruf": "C", "kunciTeks": "11", "pembahasan": "f(4) = 2·4 + 3 = 11",
            "poin": 17, "percobaanSelesai": false },
  "pesan": "OK"
}
// untuk soal isian, kunciHuruf = null dan kunciTeks berisi jawaban yang diterima (dipisah " / ")

// 400
{ "data": null, "pesan": "Soal tidak termasuk dalam latihan ini" }
{ "data": null, "pesan": "Opsi tidak termasuk dalam soal ini" }
{ "data": null, "pesan": "Tingkat keyakinan harus ragu, cukup, atau yakin" }
{ "data": null, "pesan": "Jawaban isian wajib diisi" }
// 403
{ "data": null, "pesan": "Percobaan ini bukan milik Anda" }
// 409
{ "data": null, "pesan": "Soal ini sudah dijawab" }
{ "data": null, "pesan": "Percobaan ini sudah selesai" }
```

### GET `/mobile/latihan/percobaan/:id/hasil` 🔑

Boleh dipanggil kapan saja (tidak mengubah data). `nomorSalah` dan `belumDijawab` berisi nomor urut soal (mulai 1). `akurasi` dihitung terhadap seluruh soal kuis; `akurasiBloom` per level yang ada di kuis.

```json
// 200
{
  "data": {
    "percobaanId": 3, "kuisId": 2, "kuisJudul": "Bab 2 · Fungsi",
    "skor": 29, "selesai": true,
    "jumlahSoal": 4, "jumlahDijawab": 4, "jumlahBenar": 2, "akurasi": 50,
    "akurasiBloom": { "C2": 0, "C3": 50, "C4": 100 },
    "nomorSalah": [2, 4],
    "belumDijawab": []
  },
  "pesan": "OK"
}
```

### GET `/mobile/peringkat?periode=minggu|bulan` 🔑

Peringkat siswa satu kelas dan tim A–D berdasarkan poin dari semua jawaban (sesi + latihan) dalam 7 hari (`minggu`, default) atau 30 hari (`bulan`) terakhir. `saya: true` menandai siswa yang sedang login.

```json
// 200
{
  "data": {
    "periode": "minggu",
    "siswa": [
      { "peringkat": 1, "id": 1, "nama": "Rara Anggraini", "tim": "A", "poin": 76, "saya": true },
      { "peringkat": 2, "id": 5, "nama": "Eka Wulandari", "tim": "A", "poin": 75, "saya": false }
    ],
    "tim": [
      { "peringkat": 1, "tim": "A", "poin": 151, "jumlahSiswa": 2 }
    ]
  },
  "pesan": "OK"
}

// 400
{ "data": null, "pesan": "Periode harus minggu atau bulan" }
```
