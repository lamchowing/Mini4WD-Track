import type { PlacedTrack } from './PlacedTrack';

export interface Course {
  readonly version: 1;
  readonly id: string;
  readonly name: string;
  readonly pieces: readonly PlacedTrack[];
  readonly createdAt: string;
  readonly updatedAt: string;
}
