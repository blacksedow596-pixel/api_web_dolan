import { Link } from 'react-router-dom';
import { ambilDashboard } from '../../services/api.js';
import { useMuatData } from '../../hooks/useMuatData.js';
import { ambilGuru } from '../../services/auth.js';
import { formatTanggalWaktu, labelTemplate, alamatArena } from '../../utils/format.js';
import KartuStat from '../../components/ui/KartuStat.jsx';
import LencanaStatus from '../../components/ui/LencanaStatus.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import Kosong from '../../components/ui/Kosong.jsx';

export default function BerandaPage() {
  const { data, memuat, error } = useMuatData(ambilDashboard);
  const guru = ambilGuru();

  return (
    <>
      <div className="kepala-halaman">
        <div>
          <h1>Halo, {guru?.nama || 'Guru'}</h1>
          <p>Ringkasan bank soal dan sesi game Anda.</p>
        </div>
        <div className="baris">
          <Link className="tombol" to="/guru/bank-soal">Kelola bank soal</Link>
          <Link className="tombol primer" to="/guru/sesi/baru">Buat sesi game</Link>
        </div>
      </div>

      <PesanError pesan={error} />
      {memuat && <Memuat />}

      {data && (
        <>
          <div className="grid-stat">
            <KartuStat label="Total soal" nilai={data.totalSoal} keterangan="di semua kuis" />
            <KartuStat label="Soal sudah siap" nilai={data.soalSiap} keterangan="di kuis berstatus siap" />
            <KartuStat label="Soal HOTS" nilai={`${data.persenHots}%`} keterangan="level C4–C6" />
            <KartuStat label="Sesi terjadwal" nilai={data.sesiPerStatus.terjadwal}
              keterangan={`${data.sesiPerStatus.berlangsung} sedang berlangsung`} />
          </div>

          <div className="dua-kolom">
            <section className="kartu">
              <div className="kartu-judul">
                <h2>Soal terbaru</h2>
                <Link to="/guru/bank-soal" className="kecil">Lihat semua</Link>
              </div>
              {data.soalTerbaru.length === 0 && <Kosong>Belum ada soal. Mulai dari Bank soal.</Kosong>}
              {data.soalTerbaru.map((s) => (
                <div key={s.id} style={{ padding: '10px 0', borderTop: '1px solid var(--garis)' }}>
                  <div className="baris">
                    <span className="lencana" style={{ background: 'var(--latar)' }}>{s.bloom}</span>
                    <span className="redup kecil">{s.kuisJudul}</span>
                    <span className="spasi" />
                    <Link to={`/guru/soal/${s.id}/edit`} className="kecil">Edit</Link>
                  </div>
                  <div style={{ marginTop: 4 }}>{s.teks}</div>
                </div>
              ))}
            </section>

            <section className="kartu">
              <div className="kartu-judul">
                <h2>Notifikasi sesi</h2>
                <Link to="/guru/sesi" className="kecil">Semua sesi</Link>
              </div>
              {data.sesiAktif.length === 0 && <Kosong>Tidak ada sesi terjadwal atau berlangsung.</Kosong>}
              {data.sesiAktif.map((s) => (
                <div key={s.id} style={{ padding: '10px 0', borderTop: '1px solid var(--garis)', display: 'grid', gap: 4 }}>
                  <div className="baris">
                    <LencanaStatus status={s.status} />
                    <strong>{s.nama}</strong>
                  </div>
                  <div className="redup kecil">
                    {s.kelasNama} · {labelTemplate[s.template]} · Kode <span className="mono">{s.kodeRoom}</span>
                  </div>
                  <div className="redup kecil">{formatTanggalWaktu(s.jadwal)}</div>
                  {s.status === 'berlangsung' && (
                    <a href={alamatArena(s)} target="_blank" rel="noreferrer" className="kecil">Buka di smartboard</a>
                  )}
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </>
  );
}
