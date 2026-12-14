import { useState } from 'react';
import { login } from '../../services/api.js';
import { simpanSesiLogin } from '../../services/auth.js';
import PesanError from './PesanError.jsx';

// Form email + kata sandi guru. Dipakai di /login dan /arena.
export default function FormLogin({ onBerhasil }) {
  const [email, setEmail] = useState('');
  const [kataSandi, setKataSandi] = useState('');
  const [error, setError] = useState('');
  const [mengirim, setMengirim] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setError('');
    setMengirim(true);
    try {
      const hasil = await login(email, kataSandi);
      simpanSesiLogin(hasil.token, hasil.guru);
      onBerhasil(hasil.guru);
    } catch (err) {
      setError(err.message);
    } finally {
      setMengirim(false);
    }
  }

  return (
    <form onSubmit={kirim} className="kartu">
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" className="input" type="email" autoComplete="username" required
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="guru@dolan.test" />
      </div>
      <div className="field">
        <label htmlFor="kata-sandi">Kata sandi</label>
        <input id="kata-sandi" className="input" type="password" autoComplete="current-password" required
          value={kataSandi} onChange={(e) => setKataSandi(e.target.value)} />
      </div>
      <button className="tombol primer" style={{ width: '100%' }} disabled={mengirim}>
        {mengirim ? 'Memeriksa…' : 'Masuk'}
      </button>
      <div style={{ marginTop: 12 }}><PesanError pesan={error} /></div>
    </form>
  );
}
