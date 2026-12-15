// Memastikan database, skema tabel, migrasi, dan data contoh awal tersedia.
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { pool } from '../src/config/db.js';
import { seed } from './seed.js';

const FILE_SKEMA = new URL('./schema.sql', import.meta.url);
const FILE_MIGRASI_001 = new URL('./migrations/001_sesi_progres.sql', import.meta.url);
const FILE_MIGRASI_002 = new URL('./migrations/002_latihan_bank_soal.sql', import.meta.url);

function ambilNamaDb() {
  return process.env.DB_NAME || 'dolan';
}

function escapeId(nama) {
  return `\`${String(nama).replace(/`/g, '``')}\``;
}

function hapusPerintahPilihDb(sql) {
  return sql
    .split(/\r?\n/)
    .filter((baris) => !/^\s*(CREATE\s+DATABASE|USE)\b/i.test(baris))
    .join('\n');
}

async function tabelAda(conn, dbName, namaTabel) {
  const [baris] = await conn.query(
    `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? LIMIT 1`,
    [dbName, namaTabel]
  );
  return baris.length > 0;
}

async function kolomAda(conn, dbName, namaTabel, namaKolom) {
  const [baris] = await conn.query(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [dbName, namaTabel, namaKolom]
  );
  return baris.length > 0;
}

/**
 * Membuat database dan tabel dari schema.sql bila belum ada, serta menjalankan
 * migrasi yang belum terpasang tanpa menghapus data yang sudah ada.
 */
export async function pastikanSkema() {
  const dbName = ambilNamaDb();
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    multipleStatements: true,
  });

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS ${escapeId(dbName)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE ${escapeId(dbName)}`);

    if (!(await tabelAda(conn, dbName, 'guru'))) {
      console.log(`Tabel belum ada di database "${dbName}", menjalankan schema.sql…`);
      const skema = hapusPerintahPilihDb(await readFile(FILE_SKEMA, 'utf8'));
      await conn.query(skema);
      return;
    }

    if (!(await tabelAda(conn, dbName, 'sesi_progres'))) {
      console.log('Menerapkan migrasi 001_sesi_progres.sql…');
      await conn.query(await readFile(FILE_MIGRASI_001, 'utf8'));
    }

    if (!(await kolomAda(conn, dbName, 'latihan', 'paket_id'))) {
      console.log('Menerapkan migrasi 002_latihan_bank_soal.sql…');
      await conn.query(await readFile(FILE_MIGRASI_002, 'utf8'));
    }
  } finally {
    await conn.end();
  }
}

/**
 * Memastikan skema siap dan mengisi data contoh otomatis bila tabel guru masih kosong.
 */
export async function pastikanDatabaseSiap() {
  await pastikanSkema();
  const [baris] = await pool.query('SELECT COUNT(*) AS total FROM guru');
  if (Number(baris[0]?.total || 0) === 0) {
    console.log('Database masih kosong, mengisi data contoh awal…');
    await seed();
  }
}
