import { useCallback, useEffect, useState } from 'react';

// Memanggil fungsi pengambil data saat komponen tampil (dan saat deps berubah).
// Kembalian: { data, setData, memuat, error, muatUlang }.
export function useMuatData(ambil, deps = []) {
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const muatUlang = useCallback(async () => {
    setMemuat(true);
    setError('');
    try {
      setData(await ambil());
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  }, deps);

  useEffect(() => {
    muatUlang();
  }, [muatUlang]);

  return { data, setData, memuat, error, muatUlang };
}
