import { Navigate, useLocation } from 'react-router-dom';
import { sudahLogin } from '../../services/auth.js';

// Bungkus halaman yang butuh login. Tanpa token, pengguna diarahkan ke halaman login.
export default function RuteTerlindungi({ children, alamatLogin = '/login' }) {
  const lokasi = useLocation();
  if (!sudahLogin()) {
    return <Navigate to={alamatLogin} replace state={{ dari: lokasi.pathname }} />;
  }
  return children;
}
