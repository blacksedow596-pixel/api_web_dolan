const HURUF = ['A', 'B', 'C', 'D'];

// Mengatur opsi jawaban sesuai tipe soal.
// pilihan_ganda: 4 opsi + satu kunci; benar_salah: 2 opsi + satu kunci; isian: 1–4 jawaban diterima.
export default function EditorOpsi({ tipe, opsi, onUbah }) {
  function ubahTeks(i, teks) {
    onUbah(opsi.map((o, j) => (j === i ? { ...o, teks } : o)));
  }

  function pilihKunci(i) {
    onUbah(opsi.map((o, j) => ({ ...o, kunci: j === i })));
  }

  if (tipe === 'isian') {
    return (
      <div className="editor-opsi">
        {opsi.map((o, i) => (
          <div key={i} className="baris-opsi kunci">
            <span className="huruf-opsi">{i + 1}</span>
            <input className="input" value={o.teks} maxLength={255}
              placeholder={i === 0 ? 'Jawaban benar' : 'Jawaban alternatif yang juga diterima'}
              onChange={(e) => ubahTeks(i, e.target.value)} />
            {opsi.length > 1 ? (
              <button type="button" className="tombol kecil teks"
                onClick={() => onUbah(opsi.filter((_, j) => j !== i))}>Hapus</button>
            ) : <span />}
          </div>
        ))}
        {opsi.length < 4 && (
          <div>
            <button type="button" className="tombol kecil"
              onClick={() => onUbah([...opsi, { teks: '', kunci: true }])}>+ Jawaban alternatif</button>
          </div>
        )}
        <span className="redup kecil">Jawaban siswa dicocokkan tanpa membedakan huruf besar/kecil.</span>
      </div>
    );
  }

  return (
    <div className="editor-opsi" role="radiogroup" aria-label="Kunci jawaban">
      {opsi.map((o, i) => (
        <div key={i} className={`baris-opsi ${o.kunci ? 'kunci' : ''}`}>
          <span className="huruf-opsi">{HURUF[i]}</span>
          <input className="input" value={o.teks} maxLength={255} aria-label={`Opsi ${HURUF[i]}`}
            readOnly={tipe === 'benar_salah'}
            placeholder={`Opsi ${HURUF[i]}`} onChange={(e) => ubahTeks(i, e.target.value)} />
          <label className="pilih-kunci">
            <input type="radio" name="kunci" checked={o.kunci} onChange={() => pilihKunci(i)} />
            Kunci
          </label>
        </div>
      ))}
    </div>
  );
}
