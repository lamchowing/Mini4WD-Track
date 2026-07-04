import { useState } from 'react';
import { TRACK_CATALOG } from '../../data/trackCatalog';
import type { TrackCategory } from '../../models/TrackDefinition';
import './TrackPalette.css';

type Filter = 'all' | TrackCategory;
interface TrackPaletteProps {
  readonly onAdd: (definitionId: string) => void;
}

export function TrackPalette({ onAdd }: TrackPaletteProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const tracks = TRACK_CATALOG.filter((track) => filter === 'all' || track.category === filter);
  return (
    <aside className="palette">
      <div className="palette-head">
        <div>
          <span className="eyebrow">TRACK PARTS</span>
          <h2>Build your course</h2>
        </div>
      </div>
      <div className="tabs" role="tablist">
        {(['all', 'basic', 'special'] as const).map((value) => (
          <button
            key={value}
            className={filter === value ? 'active' : ''}
            onClick={() => setFilter(value)}
          >
            {value[0].toUpperCase() + value.slice(1)}
          </button>
        ))}
      </div>
      <div className="parts">
        {tracks.map((track) => (
          <button className="part-card" key={track.id} onClick={() => onAdd(track.id)}>
            <span className={`part-icon icon-${track.kind}`}>
              {track.kind === 'curve'
                ? '╰'
                : track.kind === 'slope'
                  ? '⌁'
                  : track.kind === 'wave'
                    ? '〰'
                    : '━'}
            </span>
            <span>
              <b>{track.name}</b>
              <small>{track.description}</small>
            </span>
            <span className="add">＋</span>
          </button>
        ))}
      </div>
      <div className="palette-foot">
        <p>
          <b>Five independent lanes</b>
          <br />
          Every lane is separated by a physical wall, matching real Mini 4WD track construction.
        </p>
      </div>
    </aside>
  );
}
