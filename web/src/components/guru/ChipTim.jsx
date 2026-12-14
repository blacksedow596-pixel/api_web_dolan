import { warnaTim } from '../../theme/tokens.js';

export default function ChipTim({ tim }) {
  return (
    <span className="chip-tim" style={{ background: warnaTim[tim] }} title={`Tim ${tim}`}>
      {tim}
    </span>
  );
}
