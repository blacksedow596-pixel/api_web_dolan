import { createBrowserRouter, Navigate } from 'react-router-dom';
import RuteTerlindungi from './components/ui/RuteTerlindungi.jsx';
import GuruLayout from './layouts/GuruLayout.jsx';
import ArenaLayout from './layouts/ArenaLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BerandaPage from './pages/guru/BerandaPage.jsx';
import BankSoalPage from './pages/guru/BankSoalPage.jsx';
import SoalFormPage from './pages/guru/SoalFormPage.jsx';
import SesiPage from './pages/guru/SesiPage.jsx';
import SesiFormPage from './pages/guru/SesiFormPage.jsx';
import KelasPage from './pages/guru/KelasPage.jsx';
import LaporanPage from './pages/guru/LaporanPage.jsx';
import PengaturanPage from './pages/guru/PengaturanPage.jsx';
import ArenaLoginPage from './pages/arena/ArenaLoginPage.jsx';
import ArenaBerandaPage from './pages/arena/ArenaBerandaPage.jsx';
import ArenaSpeedPage from './pages/arena/ArenaSpeedPage.jsx';
import ArenaSawahPage from './pages/arena/ArenaSawahPage.jsx';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/guru" replace /> },
  { path: '/login', element: <LoginPage /> },
  {
    path: '/guru',
    element: <RuteTerlindungi><GuruLayout /></RuteTerlindungi>,
    children: [
      { index: true, element: <BerandaPage /> },
      { path: 'bank-soal', element: <BankSoalPage /> },
      { path: 'soal/baru', element: <SoalFormPage /> },
      { path: 'soal/:id/edit', element: <SoalFormPage /> },
      { path: 'sesi', element: <SesiPage /> },
      { path: 'sesi/baru', element: <SesiFormPage /> },
      { path: 'sesi/:id/edit', element: <SesiFormPage /> },
      { path: 'kelas', element: <KelasPage /> },
      { path: 'laporan', element: <LaporanPage /> },
      { path: 'pengaturan', element: <PengaturanPage /> },
    ],
  },
  {
    path: '/arena',
    element: <ArenaLayout />,
    children: [
      { index: true, element: <ArenaLoginPage /> },
      { path: 'beranda', element: <RuteTerlindungi alamatLogin="/arena"><ArenaBerandaPage /></RuteTerlindungi> },
      { path: 'speed/:kodeRoom', element: <RuteTerlindungi alamatLogin="/arena"><ArenaSpeedPage /></RuteTerlindungi> },
      { path: 'sawah/:kodeRoom', element: <RuteTerlindungi alamatLogin="/arena"><ArenaSawahPage /></RuteTerlindungi> },
    ],
  },
  { path: '*', element: <Navigate to="/guru" replace /> },
], {
  // Aktifkan perilaku React Router v7 sejak sekarang agar tidak ada peringatan di konsol.
  future: {
    v7_relativeSplatPath: true,
    v7_fetcherPersist: true,
    v7_normalizeFormMethod: true,
    v7_partialHydration: true,
    v7_skipActionErrorRevalidation: true,
  },
});
