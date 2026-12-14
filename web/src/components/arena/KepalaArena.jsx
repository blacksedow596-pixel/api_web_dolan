import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LencanaStatus from '../ui/LencanaStatus.jsx';
import PesanError from '../ui/PesanError.jsx';

// Bagian atas halaman arena: nama sesi, kode room, dan tombol mulai/selesai.
export default function KepalaArena({ sesi, onUbahStatus }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  async function ubah(status) {
    setError('');
    try {
      await onUbahStatus(status);
      if (status === 'selesai') navigate('/arena/beranda');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ marginBottom: 20 }}>
      <div className="baris" style={{ alignItems: 'flex-end', gap: 24 }}>
        <div>
          <div className="baris"><LencanaStatus status={sesi.status} /><span className="redup">{sesi.kelasNama}</span></div>
          <h1 style={{ fontSize: '1.8rem', marginTop: 6 }}>{sesi.nama}</h1>
          <div className="redup">{sesi.kuisJudul}</div>
        </div>
        <span className="spasi" />
        <div style={{ textAlign: 'right' }}>
          <div className="redup kecil">Gabung lewat aplikasi DOLAN dengan kode</div>
          <div className="kode-room">{sesi.kodeRoom}</div>
        </div>
        {['draf', 'terjadwal'].includes(sesi.status) && (
          <button className="tombol primer besar" onClick={() => ubah('berlangsung')}>Mulai sesi</button>
        )}
        {sesi.status === 'berlangsung' && (
          <button className="tombol besar" onClick={() => window.confirm('Selesaikan sesi ini?') && ubah('selesai')}>Selesaikan sesi</button>
        )}
      </div>
      <div style={{ marginTop: 12 }}><PesanError pesan={error} /></div>
    </div>
  );
}
