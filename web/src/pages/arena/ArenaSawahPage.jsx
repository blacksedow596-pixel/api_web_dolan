import { useParams } from 'react-router-dom';
import { useSesiArena } from '../../hooks/useSesiArena.js';
import KepalaArena from '../../components/arena/KepalaArena.jsx';
import PanelSoal from '../../components/arena/PanelSoal.jsx';
import PapanSawah from '../../components/arena/PapanSawah.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';

export default function ArenaSawahPage() {
  const { kodeRoom } = useParams();
  const { data, memuat, error, simpanProgres, ubahStatus } = useSesiArena(kodeRoom, true);

  if (memuat && !data) return <Memuat />;
  if (error) return <PesanError pesan={error} />;

  return (
    <>
      <KepalaArena sesi={data.sesi} onUbahStatus={ubahStatus} />
      <div className="arena-panggung dengan-papan">
        <PapanSawah petak={data.petak} />
        <PanelSoal soal={data.soal} progres={data.progres} onUbahProgres={simpanProgres} />
      </div>
    </>
  );
}
