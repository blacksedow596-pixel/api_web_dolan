import { labelTemplate, formatTanggalWaktu } from '../../utils/format.js';
import LencanaStatus from '../ui/LencanaStatus.jsx';

export default function KartuSesiArena({ sesi, onBuka, sedangMemproses }) {
  return (
    <div className="kartu" style={{ display: 'grid', gap: 10 }}>
      <div className="baris">
        <LencanaStatus status={sesi.status} />
        <span className="redup kecil">{labelTemplate[sesi.template]}</span>
      </div>
      <h2>{sesi.nama}</h2>
      <div className="redup">{sesi.kelasNama} · {sesi.kuisJudul}</div>
      {sesi.jadwal && <div className="redup kecil">{formatTanggalWaktu(sesi.jadwal)}</div>}
      <div>
        <div className="redup kecil">Kode room</div>
        <div className="kode-room">{sesi.kodeRoom}</div>
      </div>
      <button className="tombol primer besar" onClick={() => onBuka(sesi)} disabled={sedangMemproses}>
        {sesi.status === 'berlangsung' ? 'Buka arena' : 'Mulai sekarang'}
      </button>
    </div>
  );
}
