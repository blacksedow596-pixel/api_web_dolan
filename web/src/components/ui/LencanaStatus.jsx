import { warnaStatus } from '../../theme/tokens.js';
import { labelStatus } from '../../utils/format.js';

export default function LencanaStatus({ status }) {
  const warna = warnaStatus[status] || warnaStatus.draf;
  return (
    <span className="lencana" style={{ background: warna.latar, color: warna.teks }}>
      {labelStatus[status] || status}
    </span>
  );
}
