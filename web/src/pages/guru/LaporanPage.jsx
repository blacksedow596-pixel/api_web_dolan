import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { daftarKelas, daftarKuis, ambilLaporan } from '../../services/api.js';
import { useMuatData } from '../../hooks/useMuatData.js';
import KartuStat from '../../components/ui/KartuStat.jsx';
import GrafikBloom from '../../components/guru/GrafikBloom.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import Kosong from '../../components/ui/Kosong.jsx';

export default function LaporanPage() {
  const [params, setParams] = useSearchParams();
  const kelas = useMuatData(daftarKelas);
  const kuis = useMuatData(daftarKuis);
  const [lihatTabel, setLihatTabel] = useState(false);

  const kelasId = params.get('kelasId') || '';
  const kuisId = params.get('kuisId') || '';
  const dari = params.get('dari') || '';
  const sampai = params.get('sampai') || '';

  // Pilih kelas pertama secara otomatis bila belum ada di URL.
  useEffect(() => {
    if (!kelasId && kelas.data?.length) {
      setParams((p) => { p.set('kelasId', kelas.data[0].id); return p; }, { replace: true });
    }
  }, [kelasId, kelas.data, setParams]);

  const laporan = useMuatData(
    () => (kelasId ? ambilLaporan(kelasId, { kuisId, dari, sampai }) : Promise.resolve(null)),
    [kelasId, kuisId, dari, sampai]
  );

  function ubahFilter(nama, nilai) {
    setParams((p) => {
      if (nilai) p.set(nama, nilai);
      else p.delete(nama);
      return p;
    });
  }

  const data = laporan.data;
  const adaJawaban = data && data.ringkasan.jumlahJawaban > 0;

  return (
    <>
      <div className="kepala-halaman">
        <div>
          <h1>Laporan</h1>
          <p>Hasil belajar kelas dari jawaban siswa di sesi game dan latihan.</p>
        </div>
      </div>

      <div className="kartu baris" style={{ marginBottom: 20 }}>
        <select className="input" style={{ width: 'auto' }} aria-label="Kelas" value={kelasId}
          onChange={(e) => ubahFilter('kelasId', e.target.value)}>
          {kelas.data?.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
        <select className="input" style={{ width: 'auto' }} aria-label="Kuis" value={kuisId}
          onChange={(e) => ubahFilter('kuisId', e.target.value)}>
          <option value="">Semua kuis</option>
          {kuis.data?.map((k) => <option key={k.id} value={k.id}>{k.judul}</option>)}
        </select>
        <label className="baris kecil">Dari
          <input type="date" className="input" style={{ width: 'auto' }} value={dari} onChange={(e) => ubahFilter('dari', e.target.value)} />
        </label>
        <label className="baris kecil">Sampai
          <input type="date" className="input" style={{ width: 'auto' }} value={sampai} onChange={(e) => ubahFilter('sampai', e.target.value)} />
        </label>
      </div>

      <PesanError pesan={laporan.error || kelas.error} />
      {(laporan.memuat || kelas.memuat) && !data && <Memuat />}
      {kelas.data?.length === 0 && <Kosong>Belum ada kelas.</Kosong>}

      {data && (
        <>
          <div className="grid-stat">
            <KartuStat label="Sesi selesai" nilai={data.ringkasan.jumlahSesi} />
            <KartuStat label="Rata-rata skor" nilai={`${data.ringkasan.rataRataSkor}%`} keterangan="rata-rata akurasi per siswa" />
            <KartuStat label="Partisipasi" nilai={`${data.ringkasan.partisipasi}%`} keterangan={`dari ${data.kelas.jumlahSiswa} siswa`} />
            <KartuStat label="Akurasi HOTS" nilai={`${data.ringkasan.akurasiHots}%`} keterangan="soal C4–C6" />
          </div>

          {!adaJawaban && <div className="kartu"><Kosong>Belum ada jawaban siswa untuk filter ini.</Kosong></div>}

          {adaJawaban && (
            <div className="dua-kolom">
              <section className="kartu">
                <div className="kartu-judul">
                  <h2>Akurasi per level Bloom</h2>
                  <button className="tombol kecil" onClick={() => setLihatTabel((t) => !t)}>
                    {lihatTabel ? 'Lihat grafik' : 'Lihat tabel'}
                  </button>
                </div>
                {lihatTabel ? (
                  <table className="tabel">
                    <thead><tr><th>Level</th><th className="angka">Jawaban</th><th className="angka">Benar</th><th className="angka">Akurasi</th></tr></thead>
                    <tbody>
                      {data.akurasiBloom.map((b) => (
                        <tr key={b.bloom}>
                          <td>{b.bloom}</td><td className="angka">{b.jumlahJawaban}</td>
                          <td className="angka">{b.benar}</td><td className="angka">{b.jumlahJawaban ? `${b.akurasi}%` : '–'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <GrafikBloom data={data.akurasiBloom} />}
              </section>

              <section className="kartu">
                <h2 style={{ marginBottom: 12 }}>Siswa perlu perhatian</h2>
                {data.siswaPerluPerhatian.length === 0 && <Kosong>Semua siswa di atas 60% akurasi.</Kosong>}
                <table className="tabel">
                  <tbody>
                    {data.siswaPerluPerhatian.map((s) => (
                      <tr key={s.id}>
                        <td>{s.nama}<div className="redup kecil">{s.jumlahJawaban} jawaban</div></td>
                        <td className="angka">{s.akurasi}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>
          )}

          {adaJawaban && (
            <section className="kartu" style={{ marginTop: 16 }}>
              <h2 style={{ marginBottom: 12 }}>Soal paling sulit</h2>
              <table className="tabel">
                <thead><tr><th>Soal</th><th>Bloom</th><th className="angka">Jawaban</th><th className="angka">Akurasi</th></tr></thead>
                <tbody>
                  {data.soalTersulit.map((s) => (
                    <tr key={s.id}>
                      <td>{s.teks}</td><td>{s.bloom}</td>
                      <td className="angka">{s.jumlahJawaban}</td><td className="angka">{s.akurasi}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </>
  );
}
