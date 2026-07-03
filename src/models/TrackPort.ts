import type { Point } from './Point';

export interface TrackPort {
  readonly position: Point;
  readonly heading: number;
  readonly elevation: number;
  readonly pitch?: number;
}
