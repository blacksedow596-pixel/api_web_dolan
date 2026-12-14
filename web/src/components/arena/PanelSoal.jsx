import { useCallback, useEffect, useState } from 'react';
import Hitungmundur from './Hitungmundur.jsx';

// Menampilkan soal sesi satu per satu di smartboard dengan navigasi manual.
export default function PanelSoal({ soal, progres, onUbahProgres }) {
  const [indeks, setIndeks] = useState(() => {
    const aktif = soal.findIndex((item) => item.id === progres?.soalId);
    return aktif >= 0 ? aktif : 0;
  });
  const [progresAktif, setProgresAktif] = useState(progres);
  const [tampilJawaban, setTampilJawaban] = useState(Boolean(progres?.jawabanDitampilkan));
  const [errorProgres, setErrorProgres] = useState('');
  const sekarang = soal[indeks];

  useEffect(() => setProgresAktif(progres), [progres]);

  const simpanProgres = useCallback(async (soalId, jawabanDitampilkan) => {
    try {
      setErrorProgres('');
      const tersimpan = await onUbahProgres({ soalId, jawabanDitampilkan });
      setProgresAktif(tersimpan);
      return tersimpan;
    } catch (error) {
      setErrorProgres(error.message || 'Progres sesi tidak dapat disimpan.');
      return null;
    }
  }, [onUbahProgres]);

  useEffect(() => {
    if (!sekarang || progresAktif?.soalId === sekarang.id) return;
    setTampilJawaban(false);
    simpanProgres(sekarang.id, false);
  }, [sekarang?.id, progresAktif?.soalId, simpanProgres]);

  const bukaJawaban = useCallback(() => {
    setTampilJawaban(true);
    simpanProgres(sekarang.id, true);
  }, [sekarang, simpanProgres]);

  const toggleJawaban = useCallback(() => {
    const berikutnya = !tampilJawaban;
    setTampilJawaban(berikutnya);
    simpanProgres(sekarang.id, berikutnya);
  }, [sekarang, simpanProgres, tampilJawaban]);

  const pindah = useCallback((arah) => {
    setIndeks((i) => Math.min(Math.max(i + arah, 0), soal.length - 1));
    setTampilJawaban(false);
  }, [soal.length]);

  // Pintasan keyboard: ← → untuk pindah soal, spasi untuk membuka jawaban.
  useEffect(() => {
    function tekan(e) {
      if (e.key === 'ArrowRight') pindah(1);
      if (e.key === 'ArrowLeft') pindah(-1);
      if (e.key === ' ') {
        e.preventDefault();
        toggleJawaban();
      }
    }
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [pindah, toggleJawaban]);

  if (!sekarang) return <div className="kosong">Sesi ini belum punya soal.</div>;

  const kunciIsian = sekarang.opsi.filter((o) => o.kunci).map((o) => o.teks).join(' / ');

  return (
    <div className="panel-soal">
      <div className="baris" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="redup">Soal {indeks + 1} dari {soal.length} · {sekarang.bloom}</div>
        </div>
        <span className="spasi" />
        <Hitungmundur
          detik={sekarang.durasiDetik}
          kunci={sekarang.id}
          mulaiMs={progresAktif?.soalId === sekarang.id ? progresAktif.mulaiMs : null}
          selisihMs={progresAktif?.serverOffsetMs}
          berhenti={tampilJawaban}
          onHabis={bukaJawaban}
        />
      </div>

      <div className="teks-soal">{sekarang.teks}</div>

      {sekarang.tipe === 'isian' ? (
        <div className="opsi-arena" style={{ justifyContent: 'center' }}>
          {tampilJawaban ? `Jawaban: ${kunciIsian}` : 'Soal isian — siswa mengetik jawabannya'}
        </div>
      ) : (
        <div className="grid-opsi">
          {sekarang.opsi.map((o) => (
            <div key={o.id}
              className={`opsi-arena ${tampilJawaban && o.kunci ? 'benar' : ''} ${tampilJawaban && !o.kunci ? 'redam' : ''}`}>
              <span className="huruf">{o.huruf}</span>
              <span>{o.teks}</span>
            </div>
          ))}
        </div>
      )}

      {tampilJawaban && sekarang.pembahasan && (
        <div className="pembahasan"><strong>Pembahasan:</strong> {sekarang.pembahasan}</div>
      )}

      <div className="baris">
        <button className="tombol besar" onClick={() => pindah(-1)} disabled={indeks === 0}>← Sebelumnya</button>
        <button className="tombol besar" onClick={toggleJawaban}>
          {tampilJawaban ? 'Sembunyikan jawaban' : 'Tampilkan jawaban'}
        </button>
        <button className="tombol besar primer" onClick={() => pindah(1)} disabled={indeks === soal.length - 1}>
          Berikutnya →
        </button>
      </div>
      {errorProgres && <div role="alert" className="pesan error">{errorProgres}</div>}
    </div>
  );
}
