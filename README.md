# DOLAN — Web & API

DOLAN (Digital Olah Logika Ajar Nusantara): platform game edukasi berbasis kuis untuk kelas SMA/SMK.
Repositori ini berisi **API** (`api/`) dan **web** (`web/`: dashboard guru `/guru` + smartboard `/arena`).

- Panduan kode: [docs/CLAUDE.md](docs/CLAUDE.md)
- Dokumentasi API (untuk tim mobile): [docs/API.md](docs/API.md) + [koleksi Postman](docs/dolan.postman_collection.json)

## Menjalankan di laptop

Butuh Node.js 20+ dan MySQL 8 / MariaDB (XAMPP).

```bash
# 1. Database (opsional: MENGHAPUS tabel dolan yang sudah ada; otomatis dibuat saat seed/dev bila belum ada)
cd api
# macOS/Linux/Git Bash:
mysql -u root -p < database/schema.sql
# Windows PowerShell (XAMPP default install path):
cmd /c ""C:\xampp\mysql\bin\mysql.exe" -u root -p < database\schema.sql"

# Jika database dolan sudah ada, jalankan migrasi yang aman (tidak menghapus data):
mysql -u root -p dolan < database/migrations/001_sesi_progres.sql
mysql -u root -p dolan < database/migrations/002_latihan_bank_soal.sql
# Windows PowerShell (XAMPP):
cmd /c ""C:\xampp\mysql\bin\mysql.exe" -u root -p dolan < database\migrations\001_sesi_progres.sql"
cmd /c ""C:\xampp\mysql\bin\mysql.exe" -u root -p dolan < database\migrations\002_latihan_bank_soal.sql"

# 2. API
cp .env.example .env        # isi DB_USER, DB_PASS, DB_PORT, JWT_SECRET
npm install
npm run seed                # isi ulang data contoh (juga otomatis jalan saat npm run dev bila tabel masih kosong)
npm run dev                 # http://localhost:3000/api/health → "database": "ok"

# 3. Web (terminal lain)
cd ../web
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm install
npm run dev                 # http://localhost:5173
```

Akun contoh: `guru@dolan.test` / `password123`. Siswa (mobile): kode kelas `KLS-7Q2`, NIS `20261040`.
Smartboard: buka `http://localhost:5173/arena` dan masuk dengan akun guru.

`web/src/services/api.js` punya saklar `PAKAI_DUMMY`. Nilainya `false` (memakai API); ubah ke `true` untuk
mencoba tampilan tanpa API (hanya membaca, data dari `web/src/data/dummy.js`).

## Struktur

```
api/   Express 4 + mysql2 (SQL biasa) + JWT + bcrypt
       src/routes → controllers → models, utils/respon.js untuk format { data, pesan }
web/   React 18 + Vite + React Router 6
       pages/, components/, services/ (satu-satunya tempat fetch), theme/tokens.js
docs/  PRD, API.md, EVENTS.md, koleksi Postman
```
