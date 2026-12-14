export default function KartuStat({ label, nilai, keterangan }) {
  return (
    <div className="kartu stat">
      <div className="label">{label}</div>
      <div className="nilai">{nilai}</div>
      {keterangan && <div className="ket">{keterangan}</div>}
    </div>
  );
}
