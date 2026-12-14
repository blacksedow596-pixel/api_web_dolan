import { Link } from 'react-router-dom';
import { labelTipe, labelKesulitan } from '../../utils/format.js';

function teksKunci(soal) {
  const kunci = soal.opsi.filter((o) => o.kunci);
  if (soal.tipe === 'isian') return kunci.map((o) => o.teks).join(' / ');
  return kunci.map((o) => o.huruf).join(', ');
}

export default function TabelSoal({ soal, onHapus }) {
  return (
    <div className="tabel-wadah">
      <table className="tabel">
        <thead>
          <tr>
            <th>No</th>
            <th>Soal</th>
            <th>Tipe</th>
            <th>Bloom</th>
            <th>Kesulitan</th>
            <th className="angka">Durasi</th>
            <th>Kunci</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {soal.map((s, i) => (
            <tr key={s.id}>
              <td>{i + 1}</td>
              <td style={{ minWidth: 240 }}>{s.teks}</td>
              <td>{labelTipe[s.tipe]}</td>
              <td>{s.bloom}</td>
              <td>{labelKesulitan[s.kesulitan]}</td>
              <td className="angka">{s.durasiDetik} dtk</td>
              <td>{teksKunci(s)}</td>
              <td>
                <div className="aksi">
                  <Link className="tombol kecil" to={`/guru/soal/${s.id}/edit`}>Edit</Link>
                  <button type="button" className="tombol kecil bahaya" onClick={() => onHapus(s)}>Hapus</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
