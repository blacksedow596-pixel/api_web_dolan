import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { daftarKelas, daftarKuis, ambilSesi, buatSesi, ubahSesi } from '../../services/api.js';
import { keInputWaktu, labelStatus } from '../../utils/format.js';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';

const TEMPLATE = [
  { nilai: 'speed_clash', nama: 'Speed Clash', ket: 'Adu cepat menjawab, poin untuk yang tercepat dan benar.' },
  { nilai: 'rebut_sawah', nama: 'Rebut Sawah', ket: 'Tim merebut petak di papan 5×5 dengan menjawab benar.' },
];
const MODE = [
  { nilai: 'latihan', nama: 'Latihan', ket: 'Tanpa eliminasi, fokus belajar.' },
  { nilai: 'arena', nama: 'Arena', ket: 'Kompetisi penuh antar tim.' },
];

export default function SesiFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const modeUbah = Boolean(id);

  const [sesi, setSesi] = useState({
    nama: '', kelasId: '', kuisId: '', jumlahSoal: 10, template: 'speed_clash', mode: 'latihan', jadwal: '', status: 'draf',
  });
  const [kelas, setKelas] = useState([]);
  const [kuis, setKuis] = useState([]);
  const [error, setError] = useState('');
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    async function muat() {
      try {
        const [k, q, s] = await Promise.all([daftarKelas(), daftarKuis(), modeUbah ? ambilSesi(id) : null]);
        setKelas(k);
        setKuis(q);
        if (s) {
          setSesi({
            nama: s.nama, kelasId: String(s.kelasId), kuisId: String(s.kuisId), jumlahSoal: s.jumlahSoal,
            template: s.template, mode: s.mode, jadwal: keInputWaktu(s.jadwal), status: s.status,
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setMemuat(false);
      }
    }
    muat();
  }, [id, modeUbah]);

  const kuisDipilih = kuis.find((k) => String(k.id) === sesi.kuisId);

  function ubah(field, nilai) {
    setSesi((lama) => ({ ...lama, [field]: nilai }));
  }

  function pilihKuis(kuisId) {
    const k = kuis.find((x) => String(x.id) === kuisId);
    setSesi((lama) => ({
      ...lama,
      kuisId,
      jumlahSoal: k ? Math.min(10, k.jumlahSoal) : lama.jumlahSoal,
      nama: lama.nama || (k ? `Sesi ${k.judul}` : ''),
    }));
  }

  async function simpan(status) {
    setError('');
    if (!sesi.nama.trim() || !sesi.kelasId || !sesi.kuisId) {
      setError('Nama sesi, kelas, dan kuis wajib diisi');
      return;
    }
    if (status === 'terjadwal' && !sesi.jadwal) {
      setError('Isi jadwal terlebih dahulu untuk menjadwalkan sesi');
      return;
    }
    const data = {
      nama: sesi.nama,
      kelasId: Number(sesi.kelasId),
      kuisId: Number(sesi.kuisId),
      jumlahSoal: Number(sesi.jumlahSoal),
      template: sesi.template,
      mode: sesi.mode,
      jadwal: sesi.jadwal || null,
      status,
    };
    setMenyimpan(true);
    try {
      if (modeUbah) await ubahSesi(id, data);
      else await buatSesi(data);
      navigate('/guru/sesi');
    } catch (err) {
      setError(err.message);
      setMenyimpan(false);
    }
  }

  if (memuat) return <Memuat />;

  const bisaDijadwalkan = ['draf', 'terjadwal'].includes(sesi.status);

  return (
    <>
      <div className="kepala-halaman">
        <div>
          <h1>{modeUbah ? 'Edit sesi' : 'Buat sesi game'}</h1>
          <p>{modeUbah ? `Status saat ini: ${labelStatus[sesi.status]}` : 'Kode room 6 digit dibuat otomatis setelah disimpan.'}</p>
        </div>
        <Link className="tombol" to="/guru/sesi">← Kembali</Link>
      </div>

      <form className="kartu" style={{ maxWidth: 860 }} onSubmit={(e) => e.preventDefault()}>
        <PesanError pesan={error} />

        <div className="field">
          <label htmlFor="nama-sesi">Nama sesi</label>
          <input id="nama-sesi" className="input" value={sesi.nama} maxLength={100}
            onChange={(e) => ubah('nama', e.target.value)} placeholder="Pemanasan Bab 3" />
        </div>

        <div className="grid-form">
          <div className="field">
            <label htmlFor="kelas">Kelas</label>
            <select id="kelas" className="input" value={sesi.kelasId} onChange={(e) => ubah('kelasId', e.target.value)}>
              <option value="">Pilih kelas…</option>
              {kelas.map((k) => <option key={k.id} value={k.id}>{k.nama} ({k.jumlahSiswa} siswa)</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="kuis">Kuis</label>
            <select id="kuis" className="input" value={sesi.kuisId} onChange={(e) => pilihKuis(e.target.value)}>
              <option value="">Pilih kuis…</option>
              {kuis.map((k) => (
                <option key={k.id} value={k.id} disabled={k.jumlahSoal === 0}>
                  {k.judul} — {k.jumlahSoal === 0 ? 'belum ada soal' : `${k.jumlahSoal} soal`}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="jumlah-soal">Jumlah soal</label>
            <input id="jumlah-soal" className="input" type="number" min="1" max={kuisDipilih?.jumlahSoal || 100}
              value={sesi.jumlahSoal} onChange={(e) => ubah('jumlahSoal', e.target.value)} />
            {kuisDipilih && <span className="redup kecil">Maksimal {kuisDipilih.jumlahSoal} soal</span>}
          </div>
          <div className="field">
            <label htmlFor="jadwal">Jadwal <span className="redup">(opsional)</span></label>
            <input id="jadwal" className="input" type="datetime-local" value={sesi.jadwal}
              onChange={(e) => ubah('jadwal', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <span className="label-field">Template game</span>
          <div className="pilihan-kartu">
            {TEMPLATE.map((t) => (
              <label key={t.nilai} className={sesi.template === t.nilai ? 'dipilih' : ''}>
                <input type="radio" name="template" value={t.nilai} checked={sesi.template === t.nilai}
                  onChange={() => ubah('template', t.nilai)} />
                <strong>{t.nama}</strong>
                <span className="redup kecil">{t.ket}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="label-field">Mode</span>
          <div className="pilihan-kartu">
            {MODE.map((m) => (
              <label key={m.nilai} className={sesi.mode === m.nilai ? 'dipilih' : ''}>
                <input type="radio" name="mode" value={m.nilai} checked={sesi.mode === m.nilai}
                  onChange={() => ubah('mode', m.nilai)} />
                <strong>{m.nama}</strong>
                <span className="redup kecil">{m.ket}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="aksi-form">
          {bisaDijadwalkan ? (
            <>
              <button type="button" className="tombol" disabled={menyimpan} onClick={() => simpan('draf')}>Simpan sebagai draf</button>
              <button type="button" className="tombol primer" disabled={menyimpan} onClick={() => simpan('terjadwal')}>Simpan & jadwalkan</button>
            </>
          ) : (
            <button type="button" className="tombol primer" disabled={menyimpan} onClick={() => simpan(sesi.status)}>Simpan perubahan</button>
          )}
        </div>
      </form>
    </>
  );
}
