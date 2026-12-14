import { useEffect, useState } from 'react';

// Hitung mundur durasi soal. Mulai ulang setiap kali `kunci` berubah (soal berganti).
export default function Hitungmundur({ detik, kunci, mulaiMs, selisihMs = 0, berhenti, onHabis }) {
  const waktuServer = () => Date.now() + selisihMs;
  const [sisa, setSisa] = useState(detik);

  useEffect(() => {
    setSisa(mulaiMs == null
      ? detik
      : Math.max(0, Math.ceil(detik - (waktuServer() - mulaiMs) / 1000)));
  }, [detik, kunci, mulaiMs, selisihMs]);

  useEffect(() => {
    if (berhenti || sisa <= 0 || mulaiMs == null) return undefined;
    let sudahHabis = false;
    const perbarui = () => {
      const berikutnya = Math.max(0, Math.ceil(detik - (waktuServer() - mulaiMs) / 1000));
      setSisa(berikutnya);
      if (berikutnya === 0 && !sudahHabis) {
        sudahHabis = true;
        onHabis?.();
      }
    };
    const id = setInterval(perbarui, 200);
    perbarui();
    return () => clearInterval(id);
  }, [detik, kunci, mulaiMs, selisihMs, berhenti, onHabis, sisa]);

  return (
    <div style={{ display: 'grid', gap: 6, minWidth: 160 }}>
      <div className={`timer ${sisa <= 5 ? 'hampir' : ''}`} aria-live="polite">{sisa}s</div>
      <div className="progres"><span style={{ width: `${(sisa / detik) * 100}%` }} /></div>
    </div>
  );
}
