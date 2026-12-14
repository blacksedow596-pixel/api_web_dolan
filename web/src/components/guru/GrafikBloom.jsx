import { useState } from 'react';
import { warnaSeri } from '../../theme/tokens.js';

// Grafik batang akurasi per level Bloom (satu seri, skala 0–100%).
// Arahkan kursor ke batang untuk melihat jumlah jawaban.
export default function GrafikBloom({ data }) {
  const [sorot, setSorot] = useState(null);

  return (
    <div className="grafik" style={{ '--seri': warnaSeri }} onMouseLeave={() => setSorot(null)}>
      <div className="grafik-area" role="img"
        aria-label={data.map((d) => `${d.bloom} ${d.jumlahJawaban ? `${d.akurasi}%` : 'belum ada data'}`).join(', ')}>
        {data.map((d, i) => (
          <div key={d.bloom} className="grafik-kolom" onMouseEnter={() => setSorot(i)}>
            <span className="nilai">{d.jumlahJawaban ? `${d.akurasi}%` : '–'}</span>
            <span className="batang" style={{ height: `${d.jumlahJawaban ? Math.max(d.akurasi, 1) : 0}%` }} />
          </div>
        ))}
      </div>
      <div className="grafik-label">
        {data.map((d) => <span key={d.bloom}>{d.bloom}</span>)}
      </div>
      {sorot !== null && (
        <div className="tooltip" style={{ left: `${((sorot + 0.5) / data.length) * 100}%`, top: 0 }}>
          <strong>{data[sorot].bloom}</strong> · akurasi {data[sorot].akurasi}%<br />
          {data[sorot].benar} benar dari {data[sorot].jumlahJawaban} jawaban
        </div>
      )}
    </div>
  );
}
