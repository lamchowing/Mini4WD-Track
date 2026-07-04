import type { PlacedTrack } from '../models/PlacedTrack';
import type { PlacedTrackGeometry } from '../models/PlacedTrackGeometry';
import { TRACK_BY_ID } from '../data/trackCatalog';
import { getEffectiveTurnSign } from './trackOrientationService';

const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function calculateCourseGeometry(pieces: readonly PlacedTrack[]): PlacedTrackGeometry[] {
  let x = 0;
  let y = 0;
  let heading = 0;
  let elevation = 0;

  return pieces.map((piece, index) => {
    const definition = TRACK_BY_ID.get(piece.definitionId);
    if (!definition) throw new Error(`Unknown track definition: ${piece.definitionId}`);
    const start = { x, y };
    const startHeading = heading;
    const startElevation = elevation;
    let center: { x: number; y: number } | undefined;

    if (definition.kind === 'curve' && definition.radius && definition.angle && definition.turn) {
      const direction = getEffectiveTurnSign(definition, piece);
      const angle = radians(definition.angle * direction);
      const startAngle = radians(heading);
      center = {
        x: x - direction * definition.radius * Math.sin(startAngle),
        y: y + direction * definition.radius * Math.cos(startAngle),
      };
      const vx = x - center.x;
      const vy = y - center.y;
      x = center.x + vx * Math.cos(angle) - vy * Math.sin(angle);
      y = center.y + vx * Math.sin(angle) + vy * Math.cos(angle);
      heading += definition.angle * direction;
    } else {
      x += Math.cos(radians(heading)) * definition.exit.position.x;
      y += Math.sin(radians(heading)) * definition.exit.position.x;
    }
    elevation += definition.exit.elevation;

    return {
      index,
      definition,
      start,
      end: { x, y },
      center,
      heading: startHeading,
      endHeading: heading,
      elevation: startElevation,
      endElevation: elevation,
    };
  });
}

export function courseLength(pieces: readonly PlacedTrack[]): number {
  return pieces.reduce(
    (total, piece) => total + (TRACK_BY_ID.get(piece.definitionId)?.length ?? 0),
    0,
  );
}
