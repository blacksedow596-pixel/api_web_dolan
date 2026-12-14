import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import FormLogin from '../components/ui/FormLogin.jsx';
import { sudahLogin } from '../services/auth.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const lokasi = useLocation();

  if (sudahLogin()) return <Navigate to="/guru" replace />;

  return (
    <div className="halaman-login">
      <div className="kotak-login">
        <div className="logo">DOLAN<small>Masuk sebagai guru</small></div>
        <FormLogin onBerhasil={() => navigate(lokasi.state?.dari || '/guru', { replace: true })} />
      </div>
    </div>
  );
}
