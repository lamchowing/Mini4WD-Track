import type { TrackModel } from './TrackModel';
import type { TrackPort } from './TrackPort';

export type TrackCategory = 'basic' | 'special';
export type TrackKind = 'straight' | 'curve' | 'wave' | 'slope' | 'lane-change';
export type TurnDirection = 'left' | 'right';

export interface TrackDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: TrackCategory;
  readonly kind: TrackKind;
  readonly laneCount: 5;
  readonly length: number;
  readonly width: number;
  readonly entry: TrackPort;
  readonly exit: TrackPort;
  readonly radius?: number;
  readonly angle?: number;
  readonly turn?: TurnDirection;
  readonly model: TrackModel;
}
