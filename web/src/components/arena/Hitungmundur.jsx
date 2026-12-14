import { useEffect, useState } from 'react';

// Hitung mundur durasi soal. Mulai ulang setiap kali `kunci` berubah (soal berganti).
export default function Hitungmundur({ detik, kunci, berhenti, onHabis }) {
  const [sisa, setSisa] = useState(detik);

  useEffect(() => {
    setSisa(detik);
  }, [detik, kunci]);

  useEffect(() => {
    if (berhenti || sisa <= 0) return undefined;
    const id = setTimeout(() => {
      setSisa((s) => s - 1);
      if (sisa === 1 && onHabis) onHabis();
    }, 1000);
    return () => clearTimeout(id);
  }, [sisa, berhenti, onHabis]);

  return (
    <div style={{ display: 'grid', gap: 6, minWidth: 160 }}>
      <div className={`timer ${sisa <= 5 ? 'hampir' : ''}`} aria-live="polite">{sisa}s</div>
      <div className="progres"><span style={{ width: `${(sisa / detik) * 100}%` }} /></div>
    </div>
  );
}
