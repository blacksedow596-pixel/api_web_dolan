export default function PesanError({ pesan }) {
  if (!pesan) return null;
  return <div className="pesan error" role="alert">{pesan}</div>;
}
