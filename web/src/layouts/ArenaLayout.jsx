import { Link, Outlet, useNavigate } from 'react-router-dom';
import { hapusSesiLogin, sudahLogin } from '../services/auth.js';

// Tampilan gelap layar penuh untuk smartboard kelas (16:9).
export default function ArenaLayout() {
  const navigate = useNavigate();

  function keluar() {
    hapusSesiLogin();
    navigate('/arena', { replace: true });
  }

  return (
    <div className="arena">
      <header className="arena-atas">
        <Link to="/arena/beranda" className="logo" style={{ textDecoration: 'none' }}>DOLAN · Arena</Link>
        <span className="spasi" />
        {sudahLogin() && <button className="tombol kecil" onClick={keluar}>Keluar</button>}
      </header>
      <main className="arena-isi">
        <Outlet />
      </main>
    </div>
  );
}
