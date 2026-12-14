import LencanaStatus from '../ui/LencanaStatus.jsx';
import BarBloom from './BarBloom.jsx';

export default function KartuKuis({ kuis, terpilih, onPilih }) {
  return (
    <button type="button" className={`kartu kartu-kuis ${terpilih ? 'terpilih' : ''}`} onClick={onPilih}>
      <div className="baris">
        <LencanaStatus status={kuis.status} />
        <span className="spasi" />
        <span className="redup kecil">{kuis.jumlahSoal} soal</span>
      </div>
      <h3>{kuis.judul}</h3>
      <div className="redup kecil">
        {kuis.mapel}{kuis.kelasSasaran ? ` · Kelas ${kuis.kelasSasaran}` : ''}
      </div>
      <BarBloom sebaran={kuis.sebaranBloom} />
    </button>
  );
}
