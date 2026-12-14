import { warnaTim } from '../../theme/tokens.js';

// Papan Rebut Sawah 5×5. Petak yang sudah direbut diwarnai sesuai tim pemiliknya.
export default function PapanSawah({ petak }) {
  return (
    <div>
      <div className="papan-sawah">
        {petak.map((p) => (
          <div key={p.id} className="petak"
            title={`Baris ${p.baris}, kolom ${p.kolom}: ${p.nilai} poin${p.timPemilik ? ` (Tim ${p.timPemilik})` : ''}`}
            style={p.timPemilik ? { background: warnaTim[p.timPemilik], borderColor: warnaTim[p.timPemilik], color: '#fff' } : undefined}>
            {p.nilai}
          </div>
        ))}
      </div>
      <div className="legenda-tim" style={{ marginTop: 14 }}>
        {Object.entries(warnaTim).map(([tim, warna]) => (
          <span key={tim}><span className="chip-tim" style={{ background: warna }}>{tim}</span> Tim {tim}</span>
        ))}
      </div>
    </div>
  );
}
