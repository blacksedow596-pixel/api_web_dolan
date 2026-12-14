import { useState } from 'react';
import PesanError from '../ui/PesanError.jsx';

const KOSONG = { judul: '', mapel: '', bab: '', kelasSasaran: '', status: 'draf' };

// Form inline buat/ubah kuis. onSimpan(data) harus mengembalikan Promise.
export default function FormKuis({ awal, onSimpan, onBatal }) {
  const [data, setData] = useState({ ...KOSONG, ...awal });
  const [error, setError] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);
  const modeUbah = Boolean(awal?.id);

  function ubah(field, nilai) {
    setData((lama) => ({ ...lama, [field]: nilai }));
  }

  async function kirim(e) {
    e.preventDefault();
    if (!data.judul.trim() || !data.mapel.trim()) {
      setError('Judul dan mata pelajaran wajib diisi');
      return;
    }
    setError('');
    setMenyimpan(true);
    try {
      await onSimpan({
        judul: data.judul,
        mapel: data.mapel,
        bab: data.bab,
        kelasSasaran: data.kelasSasaran,
        status: data.status,
      });
    } catch (err) {
      setError(err.message);
      setMenyimpan(false);
    }
  }

  return (
    <form className="kartu" onSubmit={kirim} style={{ marginBottom: 20 }}>
      <h2 style={{ marginBottom: 14 }}>{modeUbah ? 'Ubah kuis' : 'Kuis baru'}</h2>
      <PesanError pesan={error} />
      <div className="grid-form">
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="judul">Judul</label>
          <input id="judul" className="input" value={data.judul} maxLength={150}
            onChange={(e) => ubah('judul', e.target.value)} placeholder="Bab 3 · Barisan dan deret" />
        </div>
        <div className="field">
          <label htmlFor="mapel">Mata pelajaran</label>
          <input id="mapel" className="input" value={data.mapel} maxLength={60}
            onChange={(e) => ubah('mapel', e.target.value)} placeholder="Matematika" />
        </div>
        <div className="field">
          <label htmlFor="bab">Bab</label>
          <input id="bab" className="input" value={data.bab || ''} maxLength={60}
            onChange={(e) => ubah('bab', e.target.value)} placeholder="Bab 3" />
        </div>
        <div className="field">
          <label htmlFor="kelas-sasaran">Kelas sasaran</label>
          <select id="kelas-sasaran" className="input" value={data.kelasSasaran || ''}
            onChange={(e) => ubah('kelasSasaran', e.target.value)}>
            <option value="">Semua kelas</option>
            <option value="X">X</option>
            <option value="XI">XI</option>
            <option value="XII">XII</option>
          </select>
        </div>
        {modeUbah && (
          <div className="field">
            <label htmlFor="status-kuis">Status</label>
            <select id="status-kuis" className="input" value={data.status}
              onChange={(e) => ubah('status', e.target.value)}>
              <option value="draf">Draf</option>
              <option value="siap" disabled={awal.jumlahSoal === 0}>
                Siap{awal.jumlahSoal === 0 ? ' (butuh minimal 1 soal)' : ''}
              </option>
            </select>
          </div>
        )}
      </div>
      <div className="aksi-form">
        <button type="button" className="tombol" onClick={onBatal}>Batal</button>
        <button className="tombol primer" disabled={menyimpan}>{menyimpan ? 'Menyimpan…' : 'Simpan kuis'}</button>
      </div>
    </form>
  );
}
