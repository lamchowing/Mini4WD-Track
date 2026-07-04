import type { PlacedTrack } from '../models/PlacedTrack';
import type { TrackDefinition } from '../models/TrackDefinition';

export type TurnSign = -1 | 1;

/**
 * Returns +1 for a left turn and -1 for a right turn after applying the
 * instance-level flip. This is the single source of truth for both course
 * geometry and STL orientation.
 */
export function getEffectiveTurnSign(
  definition: TrackDefinition,
  piece: Pick<PlacedTrack, 'flipped'>,
): TurnSign {
  const definitionSign: TurnSign = definition.turn === 'left' ? 1 : -1;
  return (piece.flipped ? -definitionSign : definitionSign) as TurnSign;
}

/**
 * The published corner STL bends right in its native orientation after axis
 * conversion, so left turns require a lateral mirror.
 */
export function getStlLateralScale(
  definition: TrackDefinition,
  piece: Pick<PlacedTrack, 'flipped'>,
): TurnSign {
  if (definition.model.lateralScale) {
    return (
      piece.flipped ? -definition.model.lateralScale : definition.model.lateralScale
    ) as TurnSign;
  }
  if (definition.kind !== 'curve') return 1;
  return -getEffectiveTurnSign(definition, piece) as TurnSign;
}
