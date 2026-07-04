import type { PlacedTrackGeometry } from '../models/PlacedTrackGeometry';
import type { TrackEdgePoints } from '../models/TrackEdgePoints';

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const serializePoint = (x: number, y: number) => `${x.toFixed(3)} ${y.toFixed(3)}`;

export function getOffsetEdgePoints(
  placement: PlacedTrackGeometry,
  offset: number,
): TrackEdgePoints {
  if (placement.center && placement.definition.radius && placement.definition.angle) {
    const direction = Math.sign(placement.endHeading - placement.heading);
    const radius = placement.definition.radius - direction * offset;
    const startAngle = Math.atan2(
      placement.start.y - placement.center.y,
      placement.start.x - placement.center.x,
    );
    const endAngle = startAngle + radians(placement.definition.angle * direction);

    return {
      start: {
        x: placement.center.x + radius * Math.cos(startAngle),
        y: placement.center.y + radius * Math.sin(startAngle),
      },
      end: {
        x: placement.center.x + radius * Math.cos(endAngle),
        y: placement.center.y + radius * Math.sin(endAngle),
      },
    };
  }

  const normalX = -Math.sin(radians(placement.heading));
  const normalY = Math.cos(radians(placement.heading));
  const endNormalX = -Math.sin(radians(placement.endHeading));
  const endNormalY = Math.cos(radians(placement.endHeading));

  return {
    start: {
      x: placement.start.x + normalX * offset,
      y: placement.start.y + normalY * offset,
    },
    end: {
      x: placement.end.x + endNormalX * offset,
      y: placement.end.y + endNormalY * offset,
    },
  };
}

export function createOffsetPath(placement: PlacedTrackGeometry, offset: number): string {
  const points = getOffsetEdgePoints(placement, offset);

  if (placement.center && placement.definition.radius && placement.definition.angle) {
    const direction = Math.sign(placement.endHeading - placement.heading);
    const radius = placement.definition.radius - direction * offset;
    const largeArc = placement.definition.angle > 180 ? 1 : 0;
    const sweep = direction > 0 ? 1 : 0;
    return `M ${serializePoint(points.start.x, points.start.y)} A ${radius} ${radius} 0 ${largeArc} ${sweep} ${serializePoint(points.end.x, points.end.y)}`;
  }

  return `M ${serializePoint(points.start.x, points.start.y)} L ${serializePoint(points.end.x, points.end.y)}`;
}
