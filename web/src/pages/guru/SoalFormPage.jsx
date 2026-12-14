import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { daftarKuis, ambilSoal, buatSoal, ubahSoal } from '../../services/api.js';
import { validasiSoal, opsiAwal } from '../../utils/validasiSoal.js';
import EditorOpsi from '../../components/guru/EditorOpsi.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';

const SOAL_KOSONG = {
  kuisId: '',
  tipe: 'pilihan_ganda',
  bloom: 'C2',
  kesulitan: 'sedang',
  durasiDetik: 30,
  teks: '',
  pembahasan: '',
  opsi: opsiAwal('pilihan_ganda'),
};

const BLOOM = [
  ['C1', 'Mengingat'], ['C2', 'Memahami'], ['C3', 'Menerapkan'],
  ['C4', 'Menganalisis'], ['C5', 'Mengevaluasi'], ['C6', 'Mencipta'],
];

export default function SoalFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const modeUbah = Boolean(id);

  const [soal, setSoal] = useState({ ...SOAL_KOSONG, kuisId: params.get('kuisId') || '' });
  const [semuaKuis, setSemuaKuis] = useState([]);
  const [errorField, setErrorField] = useState({});
  const [errorServer, setErrorServer] = useState('');
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    async function muat() {
      try {
        const [kuis, data] = await Promise.all([daftarKuis(), modeUbah ? ambilSoal(id) : null]);
        setSemuaKuis(kuis);
        if (data) {
          setSoal({
            kuisId: String(data.kuisId),
            tipe: data.tipe,
            bloom: data.bloom,
            kesulitan: data.kesulitan,
            durasiDetik: data.durasiDetik,
            teks: data.teks,
            pembahasan: data.pembahasan || '',
            opsi: data.opsi.map((o) => ({ teks: o.teks, kunci: o.kunci })),
          });
        }
      } catch (err) {
        setErrorServer(err.message);
      } finally {
        setMemuat(false);
      }
    }
    muat();
  }, [id, modeUbah]);

  function ubah(field, nilai) {
    setSoal((lama) => ({ ...lama, [field]: nilai }));
  }

  function gantiTipe(tipe) {
    setSoal((lama) => ({ ...lama, tipe, opsi: opsiAwal(tipe) }));
    setErrorField({});
  }

  async function simpan(e) {
    e.preventDefault();
    setErrorServer('');
    const error = validasiSoal(soal);
    setErrorField(error);
    if (Object.keys(error).length > 0) return;

    const data = {
      kuisId: Number(soal.kuisId),
      tipe: soal.tipe,
      teks: soal.teks,
      bloom: soal.bloom,
      kesulitan: soal.kesulitan,
      durasiDetik: Number(soal.durasiDetik),
      pembahasan: soal.pembahasan,
      opsi: soal.opsi,
    };
    setMenyimpan(true);
    try {
      if (modeUbah) await ubahSoal(id, data);
      else await buatSoal(data);
      navigate(`/guru/bank-soal?kuis=${data.kuisId}`);
    } catch (err) {
      setErrorServer(err.message);
      setMenyimpan(false);
    }
  }

  if (memuat) return <Memuat />;

  const kembali = soal.kuisId ? `/guru/bank-soal?kuis=${soal.kuisId}` : '/guru/bank-soal';

  return (
    <>
      <div className="kepala-halaman">
        <div>
          <h1>{modeUbah ? 'Edit soal' : 'Tambah soal'}</h1>
          <p>Lengkapi soal, opsi jawaban, dan kuncinya.</p>
        </div>
        <Link className="tombol" to={kembali}>← Kembali ke bank soal</Link>
      </div>

      <form className="kartu" onSubmit={simpan} noValidate style={{ maxWidth: 860 }}>
        <PesanError pesan={errorServer} />

        <div className="grid-form">
          <div className="field">
            <label htmlFor="kuis">Kuis</label>
            <select id="kuis" className={`input ${errorField.kuisId ? 'salah' : ''}`} value={soal.kuisId}
              onChange={(e) => ubah('kuisId', e.target.value)}>
              <option value="">Pilih kuis…</option>
              {semuaKuis.map((k) => <option key={k.id} value={k.id}>{k.judul}</option>)}
            </select>
            {errorField.kuisId && <span className="error-field">{errorField.kuisId}</span>}
          </div>
          <div className="field">
            <label htmlFor="tipe">Tipe soal</label>
            <select id="tipe" className="input" value={soal.tipe} onChange={(e) => gantiTipe(e.target.value)}>
              <option value="pilihan_ganda">Pilihan ganda</option>
              <option value="benar_salah">Benar/salah</option>
              <option value="isian">Isian singkat</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="bloom">Level Bloom</label>
            <select id="bloom" className="input" value={soal.bloom} onChange={(e) => ubah('bloom', e.target.value)}>
              {BLOOM.map(([kode, nama]) => <option key={kode} value={kode}>{kode} · {nama}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="kesulitan">Kesulitan</label>
            <select id="kesulitan" className="input" value={soal.kesulitan} onChange={(e) => ubah('kesulitan', e.target.value)}>
              <option value="mudah">Mudah</option>
              <option value="sedang">Sedang</option>
              <option value="sulit">Sulit</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="durasi">Durasi (detik)</label>
            <input id="durasi" type="number" min="5" max="300" step="1"
              className={`input ${errorField.durasiDetik ? 'salah' : ''}`}
              value={soal.durasiDetik} onChange={(e) => ubah('durasiDetik', e.target.value)} />
            {errorField.durasiDetik && <span className="error-field">{errorField.durasiDetik}</span>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="teks">Teks soal</label>
          <textarea id="teks" className={`input ${errorField.teks ? 'salah' : ''}`} value={soal.teks}
            onChange={(e) => ubah('teks', e.target.value)} placeholder="Tulis pertanyaan…" />
          {errorField.teks && <span className="error-field">{errorField.teks}</span>}
        </div>

        <div className="field">
          <span className="label-field">{soal.tipe === 'isian' ? 'Jawaban yang diterima' : 'Opsi jawaban & kunci'}</span>
          <EditorOpsi tipe={soal.tipe} opsi={soal.opsi} onUbah={(opsi) => ubah('opsi', opsi)} />
          {errorField.opsi && <span className="error-field">{errorField.opsi}</span>}
          {errorField.kunci && <span className="error-field">{errorField.kunci}</span>}
        </div>

        <div className="field">
          <label htmlFor="pembahasan">Pembahasan <span className="redup">(opsional)</span></label>
          <textarea id="pembahasan" className="input" value={soal.pembahasan}
            onChange={(e) => ubah('pembahasan', e.target.value)} placeholder="Ditampilkan ke siswa setelah menjawab" />
        </div>

        <div className="aksi-form">
          <Link className="tombol" to={kembali}>Batal</Link>
          <button className="tombol primer" disabled={menyimpan}>{menyimpan ? 'Menyimpan…' : 'Simpan soal'}</button>
        </div>
      </form>
    </>
  );
}
