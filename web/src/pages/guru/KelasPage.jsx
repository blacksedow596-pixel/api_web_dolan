import { useState } from 'react';
import {
  daftarKelas, buatKelas, ubahKelas, hapusKelas,
  daftarSiswa, tambahSiswa, ubahSiswa, hapusSiswa, acakTim,
} from '../../services/api.js';
import { useMuatData } from '../../hooks/useMuatData.js';
import BarisSiswa from '../../components/guru/BarisSiswa.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import PesanSukses from '../../components/ui/PesanSukses.jsx';
import Kosong from '../../components/ui/Kosong.jsx';

const SISWA_KOSONG = { nama: '', nis: '', timDefault: 'A' };

export default function KelasPage() {
  const kelas = useMuatData(daftarKelas);
  const [kelasId, setKelasId] = useState(null);
  const kelasAktif = kelas.data?.find((k) => k.id === kelasId) || kelas.data?.[0] || null;
  const siswa = useMuatData(
    () => (kelasAktif ? daftarSiswa(kelasAktif.id) : Promise.resolve([])),
    [kelasAktif?.id]
  );

  const [formKelas, setFormKelas] = useState({ nama: '', tahunAjaran: '2026/2027' });
  const [kelasDiubah, setKelasDiubah] = useState(null);
  const [siswaBaru, setSiswaBaru] = useState(SISWA_KOSONG);
  const [pesan, setPesan] = useState({ error: '', sukses: '' });

  // Jalankan aksi; kembalikan true bila berhasil.
  async function jalankan(aksi, pesanSukses) {
    try {
      await aksi();
      setPesan({ error: '', sukses: pesanSukses });
      return true;
    } catch (err) {
      setPesan({ error: err.message, sukses: '' });
      return false;
    }
  }

  async function tambahKelas(e) {
    e.preventDefault();
    if (!formKelas.nama.trim()) return setPesan({ error: 'Nama kelas wajib diisi', sukses: '' });
    let baru;
    const ok = await jalankan(async () => { baru = await buatKelas(formKelas); }, 'Kelas dibuat');
    if (ok) {
      setFormKelas({ nama: '', tahunAjaran: formKelas.tahunAjaran });
      await kelas.muatUlang();
      setKelasId(baru.id);
    }
  }

  async function simpanUbahKelas(e) {
    e.preventDefault();
    const ok = await jalankan(() => ubahKelas(kelasDiubah.id, kelasDiubah), 'Kelas tersimpan');
    if (ok) {
      setKelasDiubah(null);
      await kelas.muatUlang();
    }
  }

  async function konfirmasiHapusKelas(k) {
    if (!window.confirm(`Hapus kelas ${k.nama} beserta ${k.jumlahSiswa} siswanya?`)) return;
    if (await jalankan(() => hapusKelas(k.id), 'Kelas dihapus')) {
      setKelasId(null);
      await kelas.muatUlang();
    }
  }

  async function simpanSiswaBaru(e) {
    e.preventDefault();
    if (!siswaBaru.nama.trim() || !siswaBaru.nis.trim()) {
      return setPesan({ error: 'Nama dan NIS siswa wajib diisi', sukses: '' });
    }
    if (await jalankan(() => tambahSiswa(kelasAktif.id, siswaBaru), `${siswaBaru.nama} ditambahkan`)) {
      setSiswaBaru(SISWA_KOSONG);
      await Promise.all([siswa.muatUlang(), kelas.muatUlang()]);
    }
  }

  async function simpanSiswa(id, data) {
    const ok = await jalankan(() => ubahSiswa(id, data), 'Data siswa tersimpan');
    if (ok) await siswa.muatUlang();
    return ok;
  }

  async function konfirmasiHapusSiswa(s) {
    if (!window.confirm(`Hapus siswa ${s.nama}? Riwayat jawabannya ikut terhapus.`)) return;
    if (await jalankan(() => hapusSiswa(s.id), 'Siswa dihapus')) {
      await Promise.all([siswa.muatUlang(), kelas.muatUlang()]);
    }
  }

  async function bagiTimAcak() {
    if (!window.confirm('Bagi ulang semua siswa ke tim A–D secara acak?')) return;
    if (await jalankan(() => acakTim(kelasAktif.id), 'Tim dibagi secara acak dan merata')) {
      await siswa.muatUlang();
    }
  }

  return (
    <>
      <div className="kepala-halaman">
        <div>
          <h1>Kelas & siswa</h1>
          <p>Siswa masuk ke aplikasi mobile dengan kode gabung kelas dan NIS.</p>
        </div>
      </div>

      <PesanError pesan={pesan.error || kelas.error || siswa.error} />
      <PesanSukses pesan={pesan.sukses} />

      <div className="dua-kolom kolom-kelas">
        <div>
          <section className="kartu">
            <h2 style={{ marginBottom: 12 }}>Daftar kelas</h2>
            {kelas.memuat && !kelas.data && <Memuat />}
            {kelas.data?.length === 0 && <Kosong>Belum ada kelas.</Kosong>}
            <div className="daftar-kelas">
              {kelas.data?.map((k) => (
                <button key={k.id} type="button" className={`kartu item-kelas ${kelasAktif?.id === k.id ? 'terpilih' : ''}`}
                  onClick={() => setKelasId(k.id)}>
                  <span>
                    <strong>{k.nama}</strong>
                    <span className="redup kecil" style={{ display: 'block' }}>{k.jumlahSiswa} siswa · {k.tahunAjaran || '—'}</span>
                  </span>
                  <span className="mono kecil">{k.kodeGabung}</span>
                </button>
              ))}
            </div>
          </section>

          <form className="kartu" onSubmit={tambahKelas}>
            <h3 style={{ marginBottom: 12 }}>Tambah kelas</h3>
            <div className="field">
              <label htmlFor="nama-kelas">Nama kelas</label>
              <input id="nama-kelas" className="input" maxLength={40} placeholder="XI IPA 3" value={formKelas.nama}
                onChange={(e) => setFormKelas({ ...formKelas, nama: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="tahun-ajaran">Tahun ajaran</label>
              <input id="tahun-ajaran" className="input" maxLength={20} value={formKelas.tahunAjaran}
                onChange={(e) => setFormKelas({ ...formKelas, tahunAjaran: e.target.value })} />
            </div>
            <button className="tombol primer" style={{ width: '100%' }}>Tambah kelas</button>
            <p className="redup kecil" style={{ marginBottom: 0 }}>Kode gabung (KLS-XXX) dibuat otomatis.</p>
          </form>
        </div>

        <section className="kartu">
          {!kelasAktif && <Kosong>Pilih atau buat kelas terlebih dahulu.</Kosong>}
          {kelasAktif && (
            <>
              {kelasDiubah ? (
                <form className="baris" onSubmit={simpanUbahKelas} style={{ marginBottom: 14 }}>
                  <input className="input" style={{ maxWidth: 200 }} value={kelasDiubah.nama} aria-label="Nama kelas"
                    onChange={(e) => setKelasDiubah({ ...kelasDiubah, nama: e.target.value })} />
                  <input className="input" style={{ maxWidth: 140 }} value={kelasDiubah.tahunAjaran || ''} aria-label="Tahun ajaran"
                    onChange={(e) => setKelasDiubah({ ...kelasDiubah, tahunAjaran: e.target.value })} />
                  <button type="button" className="tombol" onClick={() => setKelasDiubah(null)}>Batal</button>
                  <button className="tombol primer">Simpan</button>
                </form>
              ) : (
                <div className="kartu-judul">
                  <div>
                    <h2>{kelasAktif.nama}</h2>
                    <div className="redup kecil">Kode gabung <span className="mono">{kelasAktif.kodeGabung}</span> · {kelasAktif.jumlahSiswa} siswa</div>
                  </div>
                  <div className="baris">
                    <button className="tombol" onClick={bagiTimAcak} disabled={!siswa.data?.length}>Bagi tim acak</button>
                    <button className="tombol" onClick={() => setKelasDiubah(kelasAktif)}>Ubah kelas</button>
                    <button className="tombol bahaya" onClick={() => konfirmasiHapusKelas(kelasAktif)}>Hapus</button>
                  </div>
                </div>
              )}

              {siswa.memuat && !siswa.data && <Memuat />}
              <div className="tabel-wadah">
                <table className="tabel">
                  <thead>
                    <tr><th>Nama</th><th>NIS</th><th>Tim</th><th>Status akun</th><th /></tr>
                  </thead>
                  <tbody>
                    {siswa.data?.map((s) => (
                      <BarisSiswa key={`${s.id}-${s.timDefault}-${s.nis}-${s.nama}`} siswa={s}
                        onSimpan={simpanSiswa} onHapus={konfirmasiHapusSiswa} />
                    ))}
                  </tbody>
                </table>
              </div>
              {siswa.data?.length === 0 && <Kosong>Belum ada siswa di kelas ini.</Kosong>}

              <form onSubmit={simpanSiswaBaru} className="baris" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--garis)' }}>
                <input className="input" style={{ flex: '2 1 160px' }} placeholder="Nama siswa" aria-label="Nama siswa baru"
                  value={siswaBaru.nama} onChange={(e) => setSiswaBaru({ ...siswaBaru, nama: e.target.value })} />
                <input className="input" style={{ flex: '1 1 110px' }} placeholder="NIS" aria-label="NIS siswa baru"
                  value={siswaBaru.nis} onChange={(e) => setSiswaBaru({ ...siswaBaru, nis: e.target.value })} />
                <select className="input" style={{ flex: '0 1 100px' }} aria-label="Tim siswa baru" value={siswaBaru.timDefault}
                  onChange={(e) => setSiswaBaru({ ...siswaBaru, timDefault: e.target.value })}>
                  {['A', 'B', 'C', 'D'].map((t) => <option key={t} value={t}>Tim {t}</option>)}
                </select>
                <button className="tombol primer">+ Tambah siswa</button>
              </form>
            </>
          )}
        </section>
      </div>
    </>
  );
}
