import { Navigate, useNavigate } from 'react-router-dom';
import FormLogin from '../../components/ui/FormLogin.jsx';
import { sudahLogin } from '../../services/auth.js';

export default function ArenaLoginPage() {
  const navigate = useNavigate();
  if (sudahLogin()) return <Navigate to="/arena/beranda" replace />;

  return (
    <div style={{ display: 'grid', placeItems: 'center', flex: 1 }}>
      <div style={{ width: '100%', maxWidth: 400, color: 'var(--teks)' }}>
        <h1 style={{ color: '#F2F5F3', textAlign: 'center', marginBottom: 8 }}>Masuk ke smartboard</h1>
        <p className="redup" style={{ textAlign: 'center', marginTop: 0 }}>Gunakan akun guru. Pairing QR menyusul.</p>
        <FormLogin onBerhasil={() => navigate('/arena/beranda', { replace: true })} />
      </div>
    </div>
  );
}
