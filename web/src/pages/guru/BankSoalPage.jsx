import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { daftarKuis, ambilKuis, buatKuis, ubahKuis, hapusKuis, hapusSoal } from '../../services/api.js';
import { useMuatData } from '../../hooks/useMuatData.js';
import KartuKuis from '../../components/guru/KartuKuis.jsx';
import FormKuis from '../../components/guru/FormKuis.jsx';
import TabelSoal from '../../components/guru/TabelSoal.jsx';
import BarBloom from '../../components/guru/BarBloom.jsx';
import LencanaStatus from '../../components/ui/LencanaStatus.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import PesanSukses from '../../components/ui/PesanSukses.jsx';
import Kosong from '../../components/ui/Kosong.jsx';

export default function BankSoalPage() {
  const [params, setParams] = useSearchParams();
  const kuisTerpilihId = Number(params.get('kuis')) || null;

  const daftar = useMuatData(daftarKuis);
  const detail = useMuatData(
    () => (kuisTerpilihId ? ambilKuis(kuisTerpilihId) : Promise.resolve(null)),
    [kuisTerpilihId]
  );

  const [filterMapel, setFilterMapel] = useState('');
  const [cari, setCari] = useState('');
  const [form, setForm] = useState(null); // null = tertutup, {} = kuis baru, {id,…} = ubah
  const [pesan, setPesan] = useState({ error: '', sukses: '' });

  const semuaKuis = daftar.data || [];
  const daftarMapel = [...new Set(semuaKuis.map((k) => k.mapel))].sort();
  const kuisTampil = semuaKuis.filter((k) =>
    (!filterMapel || k.mapel === filterMapel) &&
    k.judul.toLowerCase().includes(cari.trim().toLowerCase())
  );

  function pilihKuis(id) {
    setParams(id ? { kuis: String(id) } : {});
  }

  async function muatUlangSemua() {
    await Promise.all([daftar.muatUlang(), detail.muatUlang()]);
  }

  async function simpanKuis(data) {
    if (form.id) {
      await ubahKuis(form.id, data);
      setPesan({ error: '', sukses: 'Kuis tersimpan' });
    } else {
      const baru = await buatKuis(data);
      setPesan({ error: '', sukses: 'Kuis dibuat. Sekarang tambahkan soalnya.' });
      pilihKuis(baru.id);
    }
    setForm(null);
    await muatUlangSemua();
  }

  async function konfirmasiHapusKuis(kuis) {
    if (!window.confirm(`Hapus kuis "${kuis.judul}" beserta ${kuis.soal.length} soalnya?`)) return;
    try {
      await hapusKuis(kuis.id);
      setPesan({ error: '', sukses: 'Kuis dihapus' });
      pilihKuis(null);
      await daftar.muatUlang();
    } catch (err) {
      setPesan({ error: err.message, sukses: '' });
    }
  }

  async function konfirmasiHapusSoal(soal) {
    if (!window.confirm(`Hapus soal "${soal.teks.slice(0, 60)}"?`)) return;
    try {
      await hapusSoal(soal.id);
      setPesan({ error: '', sukses: 'Soal dihapus' });
      await muatUlangSemua();
    } catch (err) {
      setPesan({ error: err.message, sukses: '' });
    }
  }

  const kuis = detail.data;
  const ringkasanKuis = semuaKuis.find((k) => k.id === kuisTerpilihId);

  return (
    <>
      <div className="kepala-halaman">
        <div>
          <h1>Bank soal</h1>
          <p>Kelola kuis per bab dan soal-soalnya.</p>
        </div>
        <button className="tombol primer" onClick={() => setForm({})}>+ Kuis baru</button>
      </div>

      <PesanError pesan={pesan.error || daftar.error} />
      <PesanSukses pesan={pesan.sukses} />

      {form && <FormKuis key={form.id || 'baru'} awal={form} onSimpan={simpanKuis} onBatal={() => setForm(null)} />}

      <div className="baris" style={{ marginBottom: 14 }}>
        <select className="input" style={{ width: 'auto' }} value={filterMapel}
          onChange={(e) => setFilterMapel(e.target.value)} aria-label="Filter mata pelajaran">
          <option value="">Semua mapel</option>
          {daftarMapel.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <input className="input" style={{ maxWidth: 280 }} placeholder="Cari judul kuis…" value={cari}
          onChange={(e) => setCari(e.target.value)} aria-label="Cari judul kuis" />
      </div>

      {daftar.memuat && !daftar.data && <Memuat />}
      {daftar.data && kuisTampil.length === 0 && (
        <Kosong>{semuaKuis.length === 0 ? 'Belum ada kuis. Klik "+ Kuis baru" untuk memulai.' : 'Tidak ada kuis yang cocok.'}</Kosong>
      )}

      <div className="grid-kuis">
        {kuisTampil.map((k) => (
          <KartuKuis key={k.id} kuis={k} terpilih={k.id === kuisTerpilihId}
            onPilih={() => pilihKuis(k.id === kuisTerpilihId ? null : k.id)} />
        ))}
      </div>

      {kuisTerpilihId && (
        <section className="kartu">
          <PesanError pesan={detail.error} />
          {detail.memuat && !kuis && <Memuat />}
          {kuis && (
            <>
              <div className="kartu-judul">
                <div>
                  <div className="baris"><h2>{kuis.judul}</h2><LencanaStatus status={kuis.status} /></div>
                  <div className="redup kecil">
                    {kuis.mapel}{kuis.bab ? ` · ${kuis.bab}` : ''}{kuis.kelasSasaran ? ` · Kelas ${kuis.kelasSasaran}` : ''} · {kuis.soal.length} soal
                  </div>
                </div>
                <div className="baris">
                  <button className="tombol" onClick={() => setForm({ ...kuis, jumlahSoal: kuis.soal.length })}>Edit kuis</button>
                  <button className="tombol bahaya" onClick={() => konfirmasiHapusKuis(kuis)}>Hapus kuis</button>
                  <Link className="tombol primer" to={`/guru/soal/baru?kuisId=${kuis.id}`}>+ Tambah soal ke kuis</Link>
                </div>
              </div>
              {ringkasanKuis && ringkasanKuis.jumlahSoal > 0 && (
                <div style={{ maxWidth: 420, marginBottom: 14 }}><BarBloom sebaran={ringkasanKuis.sebaranBloom} /></div>
              )}
              {kuis.soal.length === 0
                ? <Kosong>Kuis ini belum punya soal.</Kosong>
                : <TabelSoal soal={kuis.soal} onHapus={konfirmasiHapusSoal} />}
            </>
          )}
        </section>
      )}
    </>
  );
}
