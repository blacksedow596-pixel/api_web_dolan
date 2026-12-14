import { useState } from 'react';
import ChipTim from './ChipTim.jsx';
import { formatTanggalWaktu } from '../../utils/format.js';

// Satu baris tabel siswa. Tombol Edit mengubah baris menjadi form inline.
export default function BarisSiswa({ siswa, onSimpan, onHapus }) {
  const [ubah, setUbah] = useState(false);
  const [data, setData] = useState(siswa);
  const [menyimpan, setMenyimpan] = useState(false);

  async function simpan() {
    setMenyimpan(true);
    const berhasil = await onSimpan(siswa.id, { nama: data.nama, nis: data.nis, timDefault: data.timDefault });
    setMenyimpan(false);
    if (berhasil) setUbah(false);
  }

  if (ubah) {
    return (
      <tr>
        <td><input className="input" value={data.nama} aria-label="Nama" onChange={(e) => setData({ ...data, nama: e.target.value })} /></td>
        <td><input className="input" value={data.nis} aria-label="NIS" onChange={(e) => setData({ ...data, nis: e.target.value })} /></td>
        <td>
          <select className="input" value={data.timDefault} aria-label="Tim" onChange={(e) => setData({ ...data, timDefault: e.target.value })}>
            {['A', 'B', 'C', 'D'].map((t) => <option key={t} value={t}>Tim {t}</option>)}
          </select>
        </td>
        <td />
        <td>
          <div className="aksi">
            <button className="tombol kecil" onClick={() => { setData(siswa); setUbah(false); }}>Batal</button>
            <button className="tombol kecil primer" disabled={menyimpan} onClick={simpan}>Simpan</button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr>
      <td>{siswa.nama}</td>
      <td className="mono">{siswa.nis}</td>
      <td><ChipTim tim={siswa.timDefault} /></td>
      <td className="kecil">
        {siswa.statusAkun === 'aktif'
          ? <>Aktif<div className="redup">{formatTanggalWaktu(siswa.loginTerakhir)}</div></>
          : <span className="redup">Belum pernah masuk</span>}
      </td>
      <td>
        <div className="aksi">
          <button className="tombol kecil" onClick={() => { setData(siswa); setUbah(true); }}>Edit</button>
          <button className="tombol kecil bahaya" onClick={() => onHapus(siswa)}>Hapus</button>
        </div>
      </td>
    </tr>
  );
}
