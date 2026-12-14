import { useState } from 'react';
import { ambilProfil, ubahProfil, gantiKataSandi } from '../../services/api.js';
import { simpanGuru } from '../../services/auth.js';
import { useMuatData } from '../../hooks/useMuatData.js';
import { smartboard } from '../../data/dummy.js';
import { formatTanggalWaktu } from '../../utils/format.js';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import PesanSukses from '../../components/ui/PesanSukses.jsx';

export default function PengaturanPage() {
  const profil = useMuatData(ambilProfil);
  const [pesanProfil, setPesanProfil] = useState({ error: '', sukses: '' });
  const [sandi, setSandi] = useState({ lama: '', baru: '', ulangi: '' });
  const [pesanSandi, setPesanSandi] = useState({ error: '', sukses: '' });

  async function simpanProfil(e) {
    e.preventDefault();
    try {
      const guru = await ubahProfil(profil.data);
      simpanGuru(guru);
      profil.setData(guru);
      setPesanProfil({ error: '', sukses: 'Profil tersimpan' });
    } catch (err) {
      setPesanProfil({ error: err.message, sukses: '' });
    }
  }

  async function simpanSandi(e) {
    e.preventDefault();
    if (sandi.baru.length < 8) return setPesanSandi({ error: 'Kata sandi baru minimal 8 karakter', sukses: '' });
    if (sandi.baru !== sandi.ulangi) return setPesanSandi({ error: 'Ulangi kata sandi baru tidak sama', sukses: '' });
    try {
      await gantiKataSandi(sandi.lama, sandi.baru);
      setSandi({ lama: '', baru: '', ulangi: '' });
      setPesanSandi({ error: '', sukses: 'Kata sandi berhasil diganti' });
    } catch (err) {
      setPesanSandi({ error: err.message, sukses: '' });
    }
  }

  function ubah(field, nilai) {
    profil.setData({ ...profil.data, [field]: nilai });
  }

  return (
    <>
      <div className="kepala-halaman">
        <div><h1>Pengaturan</h1><p>Profil, keamanan akun, dan smartboard.</p></div>
      </div>

      <div className="dua-kolom">
        <form className="kartu" onSubmit={simpanProfil}>
          <h2 style={{ marginBottom: 14 }}>Profil guru</h2>
          <PesanError pesan={pesanProfil.error || profil.error} />
          <PesanSukses pesan={pesanProfil.sukses} />
          {profil.memuat && !profil.data && <Memuat />}
          {profil.data && (
            <>
              <div className="field">
                <label htmlFor="nama">Nama</label>
                <input id="nama" className="input" value={profil.data.nama} onChange={(e) => ubah('nama', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" className="input" value={profil.data.email} onChange={(e) => ubah('email', e.target.value)} />
              </div>
              <div className="grid-form">
                <div className="field">
                  <label htmlFor="mapel">Mata pelajaran</label>
                  <input id="mapel" className="input" value={profil.data.mapel || ''} onChange={(e) => ubah('mapel', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="sekolah">Sekolah</label>
                  <input id="sekolah" className="input" value={profil.data.sekolah || ''} onChange={(e) => ubah('sekolah', e.target.value)} />
                </div>
              </div>
              <div className="aksi-form"><button className="tombol primer">Simpan profil</button></div>
            </>
          )}
        </form>

        <div>
          <form className="kartu" onSubmit={simpanSandi}>
            <h2 style={{ marginBottom: 14 }}>Ganti kata sandi</h2>
            <PesanError pesan={pesanSandi.error} />
            <PesanSukses pesan={pesanSandi.sukses} />
            <div className="field">
              <label htmlFor="sandi-lama">Kata sandi lama</label>
              <input id="sandi-lama" type="password" className="input" autoComplete="current-password" value={sandi.lama}
                onChange={(e) => setSandi({ ...sandi, lama: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="sandi-baru">Kata sandi baru</label>
              <input id="sandi-baru" type="password" className="input" autoComplete="new-password" value={sandi.baru}
                onChange={(e) => setSandi({ ...sandi, baru: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="sandi-ulangi">Ulangi kata sandi baru</label>
              <input id="sandi-ulangi" type="password" className="input" autoComplete="new-password" value={sandi.ulangi}
                onChange={(e) => setSandi({ ...sandi, ulangi: e.target.value })} />
            </div>
            <div className="aksi-form"><button className="tombol primer">Ganti kata sandi</button></div>
          </form>

          <section className="kartu">
            <h2 style={{ marginBottom: 6 }}>Smartboard terhubung</h2>
            <p className="redup kecil" style={{ marginTop: 0 }}>Contoh data. Pairing QR menyusul di versi berikutnya; untuk sekarang masuk ke /arena dengan akun guru.</p>
            <table className="tabel">
              <tbody>
                {smartboard.map((s) => (
                  <tr key={s.id}>
                    <td>{s.nama}<div className="redup kecil">Kode <span className="mono">{s.kodePairing}</span></div></td>
                    <td className="kecil redup">Aktif {formatTanggalWaktu(s.terakhirAktif)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </>
  );
}
