import { LANE_COUNT, LANE_WIDTH_MM, WALL_WIDTH_MM } from '../../constants/trackDimensions';
import type { PlacedTrack } from '../../models/PlacedTrack';
import type { PlacedTrackGeometry } from '../../models/PlacedTrackGeometry';
import { createOffsetPath } from '../../services/trackPathService';
import './CourseCanvas2D.css';

interface CourseCanvas2DProps {
  readonly pieces: readonly PlacedTrack[];
  readonly geometry: readonly PlacedTrackGeometry[];
  readonly selectedIndex: number | null;
  readonly onSelect: (index: number) => void;
}
export function CourseCanvas2D({ pieces, geometry, selectedIndex, onSelect }: CourseCanvas2DProps) {
  const bounds = geometry.flatMap((item) => [item.start, item.end]);
  const xs = bounds.map((value) => value.x),
    ys = bounds.map((value) => value.y);
  const minX = Math.min(0, ...xs) - 500,
    minY = Math.min(0, ...ys) - 500;
  const width = Math.max(1200, Math.max(0, ...xs) - minX + 500),
    height = Math.max(900, Math.max(0, ...ys) - minY + 500);
  return (
    <div className="canvas-wrap">
      <svg
        className="course-svg"
        viewBox={`${minX} ${minY} ${width} ${height}`}
        aria-label="Five-lane course plan"
      >
        <defs>
          <pattern id="metric-grid" width="135" height="135" patternUnits="userSpaceOnUse">
            <path d="M135 0H0V135" className="grid-line" />
          </pattern>
        </defs>
        <rect x={minX} y={minY} width={width} height={height} fill="url(#metric-grid)" />
        {geometry.map((item, index) => (
          <g
            key={pieces[index].id}
            className={`course-piece ${selectedIndex === index ? 'selected' : ''}`}
            onClick={() => onSelect(index)}
          >
            <path
              d={createOffsetPath(item, 0)}
              className="track-bed"
              style={{ stroke: pieces[index].color }}
            />
            {Array.from({ length: LANE_COUNT + 1 }, (_, wall) => {
              const offset = -item.definition.width / 2 + wall * LANE_WIDTH_MM;
              return (
                <path
                  key={wall}
                  d={createOffsetPath(item, offset)}
                  className="lane-wall"
                  style={{ strokeWidth: WALL_WIDTH_MM }}
                />
              );
            })}
          </g>
        ))}
        {geometry.length > 0 && (
          <g transform={`translate(${geometry.at(-1)!.end.x} ${geometry.at(-1)!.end.y})`}>
            <circle className="end-ring" r="28" />
            <circle className="end-dot" r="10" />
          </g>
        )}
      </svg>
      {!pieces.length && (
        <div className="empty-state">
          <div className="empty-illustration">5</div>
          <h2>Start with a track part</h2>
          <p>
            Parts snap together automatically. The plan shows five distinct lanes and all six lane
            walls.
          </p>
        </div>
      )}
      <div className="scale-key">
        <i /> 540 mm
      </div>
    </div>
  );
}
