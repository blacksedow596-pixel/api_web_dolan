import { useCallback } from 'react';
import {
  cariSesiByKode,
  ambilSoalSesi,
  ambilProgresSesi,
  ambilPetakSesi,
  ubahProgresSesi,
  ubahSesi,
} from '../services/api.js';
import { useMuatData } from './useMuatData.js';

// Memuat sesi berdasarkan kode room beserta soalnya (dan papan sawah bila perlu).
export function useSesiArena(kodeRoom, denganPetak = false) {
  const hasil = useMuatData(async () => {
    const sesi = await cariSesiByKode(kodeRoom);
    const [soal, petak, progres] = await Promise.all([
      ambilSoalSesi(sesi.id),
      denganPetak ? ambilPetakSesi(sesi.id) : Promise.resolve([]),
      ambilProgresSesi(sesi.id),
    ]);
    return { sesi, soal, petak, progres };
  }, [kodeRoom, denganPetak]);

  const { data, setData, muatUlang } = hasil;
  const simpanProgres = useCallback(async (progres) => {
    const tersimpan = await ubahProgresSesi(data.sesi.id, progres);
    setData((lama) => ({ ...lama, progres: tersimpan }));
    return tersimpan;
  }, [data?.sesi.id, setData]);
  const ubahStatus = useCallback(async (status) => {
    await ubahSesi(data.sesi.id, { status });
    await muatUlang();
  }, [data, muatUlang]);

  return { ...hasil, simpanProgres, ubahStatus };
}
