import { warnaBloom } from '../../theme/tokens.js';

const BAGIAN = [
  { kunci: 'rendah', label: 'C1–C2' },
  { kunci: 'sedang', label: 'C3' },
  { kunci: 'hots', label: 'HOTS C4–C6' },
];

// Bar bertumpuk sebaran Bloom (persen). Identitas warna juga ditulis di legenda.
export default function BarBloom({ sebaran, denganLegenda = true }) {
  const kosong = sebaran.rendah + sebaran.sedang + sebaran.hots === 0;
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <div className="bar-bloom" role="img"
        aria-label={kosong ? 'Belum ada soal' : BAGIAN.map((b) => `${b.label} ${sebaran[b.kunci]}%`).join(', ')}>
        {!kosong && BAGIAN.filter((b) => sebaran[b.kunci] > 0).map((b) => (
          <span key={b.kunci} title={`${b.label}: ${sebaran[b.kunci]}%`}
            style={{ width: `${sebaran[b.kunci]}%`, background: warnaBloom[b.kunci] }} />
        ))}
      </div>
      {denganLegenda && (
        <div className="legenda">
          {BAGIAN.map((b) => (
            <span key={b.kunci}>
              <i style={{ background: warnaBloom[b.kunci] }} />
              {b.label} {sebaran[b.kunci]}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
