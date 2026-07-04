import { TRACK_COLORS } from '../../constants/trackDimensions';
import { TRACK_BY_ID } from '../../data/trackCatalog';
import type { PlacedTrack } from '../../models/PlacedTrack';
import './TrackInspector.css';

interface TrackInspectorProps {
  readonly piece: PlacedTrack | null;
  readonly onChange: (change: Partial<PlacedTrack>) => void;
  readonly onDuplicate: () => void;
  readonly onDelete: () => void;
  readonly onClose: () => void;
}
export function TrackInspector({
  piece,
  onChange,
  onDuplicate,
  onDelete,
  onClose,
}: TrackInspectorProps) {
  if (!piece) return null;
  return (
    <section className="inspector open" aria-label="Selected track part">
      <div>
        <span className="eyebrow">SELECTED PART</span>
        <strong>{TRACK_BY_ID.get(piece.definitionId)?.name}</strong>
      </div>
      <div className="colors">
        {TRACK_COLORS.map((color) => (
          <button
            key={color}
            className={piece.color === color ? 'active' : ''}
            style={{ '--c': color } as React.CSSProperties}
            onClick={() => onChange({ color })}
            aria-label={`Use color ${color}`}
          />
        ))}
      </div>
      <button onClick={() => onChange({ flipped: !piece.flipped })}>⇄ Flip</button>
      <button onClick={onDuplicate}>⧉ Duplicate</button>
      <button className="danger" onClick={onDelete}>
        Delete
      </button>
      <button className="close-inspector" onClick={onClose} aria-label="Close inspector">
        ×
      </button>
    </section>
  );
}
