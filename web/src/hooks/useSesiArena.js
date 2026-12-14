import { useCallback } from 'react';
import { cariSesiByKode, ambilSoalSesi, ambilPetakSesi, ubahSesi } from '../services/api.js';
import { useMuatData } from './useMuatData.js';

// Memuat sesi berdasarkan kode room beserta soalnya (dan papan sawah bila perlu).
export function useSesiArena(kodeRoom, denganPetak = false) {
  const hasil = useMuatData(async () => {
    const sesi = await cariSesiByKode(kodeRoom);
    const [soal, petak] = await Promise.all([
      ambilSoalSesi(sesi.id),
      denganPetak ? ambilPetakSesi(sesi.id) : Promise.resolve([]),
    ]);
    return { sesi, soal, petak };
  }, [kodeRoom, denganPetak]);

  const { data, muatUlang } = hasil;
  const ubahStatus = useCallback(async (status) => {
    await ubahSesi(data.sesi.id, { status });
    await muatUlang();
  }, [data, muatUlang]);

  return { ...hasil, ubahStatus };
}
