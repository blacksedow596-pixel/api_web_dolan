import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ambilGuru, hapusSesiLogin } from '../services/auth.js';

const MENU = [
  { ke: '/guru', label: 'Beranda', akhir: true },
  { ke: '/guru/bank-soal', label: 'Bank soal' },
  { ke: '/guru/sesi', label: 'Sesi game' },
  { ke: '/guru/kelas', label: 'Kelas & siswa' },
  { ke: '/guru/laporan', label: 'Laporan' },
  { ke: '/guru/pengaturan', label: 'Pengaturan' },
];

export default function GuruLayout() {
  const navigate = useNavigate();
  const guru = ambilGuru();

  function keluar() {
    hapusSesiLogin();
    navigate('/login', { replace: true });
  }

  return (
    <div className="guru-layout">
      <aside className="sidebar">
        <div className="logo">DOLAN<small>Digital Olah Logika Ajar Nusantara</small></div>
        {MENU.map((m) => (
          <NavLink key={m.ke} to={m.ke} end={m.akhir} className="nav-link">{m.label}</NavLink>
        ))}
        <div className="sidebar-bawah">
          {guru && <div className="nama">{guru.nama}<small>{guru.email}</small></div>}
          <a className="tombol kecil" href="/arena/beranda" target="_blank" rel="noreferrer">Buka smartboard</a>
          <button className="tombol kecil" onClick={keluar}>Keluar</button>
        </div>
      </aside>
      <main className="konten">
        <Outlet />
      </main>
    </div>
  );
}
