import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { daftarSesi, ubahSesi } from '../../services/api.js';
import { useMuatData } from '../../hooks/useMuatData.js';
import { alamatArena } from '../../utils/format.js';
import KartuSesiArena from '../../components/arena/KartuSesiArena.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import Kosong from '../../components/ui/Kosong.jsx';

export default function ArenaBerandaPage() {
  const navigate = useNavigate();
  const { data, memuat, error } = useMuatData(async () => {
    const [berlangsung, terjadwal] = await Promise.all([daftarSesi('berlangsung'), daftarSesi('terjadwal')]);
    return [...berlangsung, ...terjadwal];
  });
  const [sibuk, setSibuk] = useState(false);
  const [errorAksi, setErrorAksi] = useState('');

  async function buka(sesi) {
    setErrorAksi('');
    try {
      if (sesi.status !== 'berlangsung') {
        setSibuk(true);
        await ubahSesi(sesi.id, { status: 'berlangsung' });
      }
      navigate(alamatArena(sesi));
    } catch (err) {
      setErrorAksi(err.message);
      setSibuk(false);
    }
  }

  return (
    <>
      <h1 style={{ fontSize: '2rem', marginBottom: 6 }}>Pilih sesi</h1>
      <p className="redup" style={{ marginTop: 0, marginBottom: 24 }}>Sesi yang sedang berlangsung dan terjadwal.</p>
      <PesanError pesan={error || errorAksi} />
      {memuat && <Memuat />}
      {data?.length === 0 && <Kosong>Belum ada sesi terjadwal. Buat sesi dari dashboard guru.</Kosong>}
      <div className="grid-sesi-arena">
        {data?.map((s) => <KartuSesiArena key={s.id} sesi={s} onBuka={buka} sedangMemproses={sibuk} />)}
      </div>
    </>
  );
}
