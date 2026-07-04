export interface TrackModel {
  readonly url: string;
  readonly yawDegrees: number;
  readonly pitchDegrees?: number;
  readonly offset?: readonly [number, number, number];
  readonly recenter?: boolean;
  readonly lateralScale?: -1 | 1;
}
