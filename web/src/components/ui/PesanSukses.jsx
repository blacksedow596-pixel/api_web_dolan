export default function PesanSukses({ pesan }) {
  if (!pesan) return null;
  return <div className="pesan sukses" role="status">{pesan}</div>;
}
