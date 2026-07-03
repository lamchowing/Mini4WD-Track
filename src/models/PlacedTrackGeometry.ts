import type { Point } from './Point';
import type { TrackDefinition } from './TrackDefinition';

export interface PlacedTrackGeometry {
  readonly index: number;
  readonly definition: TrackDefinition;
  readonly start: Point;
  readonly end: Point;
  readonly center?: Point;
  readonly heading: number;
  readonly endHeading: number;
  readonly elevation: number;
  readonly endElevation: number;
}
