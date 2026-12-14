import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { daftarSesi, ubahSesi, duplikatSesi, hapusSesi } from '../../services/api.js';
import { useMuatData } from '../../hooks/useMuatData.js';
import { formatTanggalWaktu, labelTemplate, labelMode, labelStatus, alamatArena } from '../../utils/format.js';
import KartuStat from '../../components/ui/KartuStat.jsx';
import LencanaStatus from '../../components/ui/LencanaStatus.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import PesanSukses from '../../components/ui/PesanSukses.jsx';
import Kosong from '../../components/ui/Kosong.jsx';

const STATUS = ['berlangsung', 'terjadwal', 'draf', 'selesai'];

export default function SesiPage() {
  const navigate = useNavigate();
  const { data, memuat, error, muatUlang } = useMuatData(() => daftarSesi());
  const [tab, setTab] = useState('');
  const [pesan, setPesan] = useState({ error: '', sukses: '' });
  const [sibuk, setSibuk] = useState(false);

  const semua = data || [];
  const jumlah = Object.fromEntries(STATUS.map((s) => [s, semua.filter((x) => x.status === s).length]));
  const tampil = tab ? semua.filter((s) => s.status === tab) : semua;

  // Jalankan aksi lalu muat ulang tabel; error ditampilkan di atas.
  async function jalankan(aksi, pesanSukses) {
    setSibuk(true);
    try {
      await aksi();
      setPesan({ error: '', sukses: pesanSukses });
      await muatUlang();
    } catch (err) {
      setPesan({ error: err.message, sukses: '' });
    } finally {
      setSibuk(false);
    }
  }

  function aksiUtama(s) {
    if (s.status === 'berlangsung') {
      return (
        <>
          <a className="tombol kecil primer" href={alamatArena(s)} target="_blank" rel="noreferrer">Buka di smartboard</a>
          <button className="tombol kecil" disabled={sibuk}
            onClick={() => window.confirm(`Selesaikan sesi "${s.nama}"?`) &&
              jalankan(() => ubahSesi(s.id, { status: 'selesai' }), 'Sesi diselesaikan')}>Selesaikan</button>
        </>
      );
    }
    if (s.status === 'terjadwal') {
      return (
        <button className="tombol kecil primer" disabled={sibuk}
          onClick={() => jalankan(() => ubahSesi(s.id, { status: 'berlangsung' }), `Sesi "${s.nama}" dimulai`)}>Mulai</button>
      );
    }
    if (s.status === 'selesai') {
      return <Link className="tombol kecil" to={`/guru/laporan?kelasId=${s.kelasId}&kuisId=${s.kuisId}`}>Lihat laporan</Link>;
    }
    return <Link className="tombol kecil primer" to={`/guru/sesi/${s.id}/edit`}>Lanjutkan</Link>;
  }

  return (
    <>
      <div className="kepala-halaman">
        <div>
          <h1>Sesi game</h1>
          <p>Jadwalkan, mulai, dan pantau sesi game di kelas.</p>
        </div>
        <Link className="tombol primer" to="/guru/sesi/baru">+ Buat sesi</Link>
      </div>

      <PesanError pesan={pesan.error || error} />
      <PesanSukses pesan={pesan.sukses} />

      <div className="grid-stat">
        {STATUS.map((s) => <KartuStat key={s} label={labelStatus[s]} nilai={jumlah[s]} />)}
      </div>

      <section className="kartu">
        <div className="tab" role="tablist">
          {['', ...STATUS].map((s) => (
            <button key={s || 'semua'} role="tab" aria-selected={tab === s} className={tab === s ? 'aktif' : ''}
              onClick={() => setTab(s)}>
              {s ? labelStatus[s] : 'Semua'} ({s ? jumlah[s] : semua.length})
            </button>
          ))}
        </div>

        {memuat && !data && <Memuat />}
        {data && tampil.length === 0 && <Kosong>Belum ada sesi di sini.</Kosong>}
        {tampil.length > 0 && (
          <div className="tabel-wadah">
            <table className="tabel">
              <thead>
                <tr>
                  <th>Nama sesi</th>
                  <th>Kuis</th>
                  <th>Template</th>
                  <th>Kelas</th>
                  <th>Jadwal</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {tampil.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.nama}</strong>
                      <div className="redup kecil">Kode room <span className="mono">{s.kodeRoom}</span> · {s.jumlahSoal} soal</div>
                    </td>
                    <td>{s.kuisJudul}</td>
                    <td>{labelTemplate[s.template]}<div className="redup kecil">{labelMode[s.mode]}</div></td>
                    <td>{s.kelasNama}</td>
                    <td className="kecil">{formatTanggalWaktu(s.jadwal)}</td>
                    <td><LencanaStatus status={s.status} /></td>
                    <td>
                      <div className="aksi">
                        {aksiUtama(s)}
                        <button className="tombol kecil" onClick={() => navigate(`/guru/sesi/${s.id}/edit`)}>Edit</button>
                        <button className="tombol kecil" disabled={sibuk}
                          onClick={() => jalankan(() => duplikatSesi(s.id), `Sesi "${s.nama}" digandakan sebagai draf`)}>Duplikat</button>
                        <button className="tombol kecil bahaya" disabled={sibuk}
                          onClick={() => window.confirm(`Hapus sesi "${s.nama}"? Data jawaban sesi ini ikut terhapus.`) &&
                            jalankan(() => hapusSesi(s.id), 'Sesi dihapus')}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
