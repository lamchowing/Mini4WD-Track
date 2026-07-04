import { BufferGeometry, Matrix4 } from 'three';
import type { TrackDefinition } from '../models/TrackDefinition';

const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;
const CONNECTOR_TOLERANCE_MM = 0.25;

/**
 * Converts a published STL from X=width, Y=travel, Z=height into the course
 * coordinate system X=travel, Y=height, Z=width. Model-specific reversal is
 * baked into the geometry, then the physical entry floor is normalized to
 * Y=0 so adjacent STL connector faces share the same anchor.
 */
export function prepareTrackGeometry(
  source: BufferGeometry,
  definition: TrackDefinition,
): BufferGeometry {
  const geometry = source.clone();
  const lateralRecenter = definition.model.offset ? 0 : -definition.width / 2;

  geometry.applyMatrix4(
    new Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, lateralRecenter, 0, 0, 0, 1),
  );

  if (definition.model.pitchDegrees) {
    // The source applies "pitch" around STL Y (the travel axis) before yaw.
    // After axis conversion that is a rotation around course-local X with the
    // opposite handedness.
    geometry.applyMatrix4(
      new Matrix4().makeRotationX(-degreesToRadians(definition.model.pitchDegrees)),
    );
  }

  const modelRotation = normalizeDegrees(definition.model.yawDegrees + 90);
  if (isReversed(modelRotation)) {
    // Logical port travel and physical STL bounds are not always identical
    // (BANK_30 advances 239 mm but its mesh is 240 mm long). Anchor reversal
    // to the physical connector face, not the logical course measurement.
    geometry.computeBoundingBox();
    const physicalTravelLength = geometry.boundingBox?.max.x;
    if (physicalTravelLength === undefined) {
      throw new Error(`Unable to calculate physical bounds for ${definition.id}.`);
    }
    geometry.translate(-physicalTravelLength, 0, 0);
  }
  geometry.applyMatrix4(new Matrix4().makeRotationY(-degreesToRadians(modelRotation)));

  const entryFloor = findEntryFloor(geometry);
  geometry.translate(0, -entryFloor, 0);
  const offset = definition.model.offset;
  if (offset) {
    // Model offsets belong to the model's local transform and must be baked in
    // before instance mirroring. Otherwise flipped special pieces move their
    // geometry but leave the selected connector anchor behind.
    geometry.translate(offset[0], offset[2], -offset[1]);
  }
  geometry.computeVertexNormals();

  return geometry;
}

export function getConnectorHeightRange(
  geometry: BufferGeometry,
  travelPosition: number,
): readonly [number, number] {
  const positions = geometry.getAttribute('position');
  let minimum = Number.POSITIVE_INFINITY;
  let maximum = Number.NEGATIVE_INFINITY;

  for (let index = 0; index < positions.count; index += 1) {
    if (Math.abs(positions.getX(index) - travelPosition) <= CONNECTOR_TOLERANCE_MM) {
      minimum = Math.min(minimum, positions.getY(index));
      maximum = Math.max(maximum, positions.getY(index));
    }
  }

  if (!Number.isFinite(minimum) || !Number.isFinite(maximum)) {
    throw new Error(`No STL connector vertices found at travel position ${travelPosition}.`);
  }

  return [minimum, maximum];
}

function findEntryFloor(geometry: BufferGeometry): number {
  return getConnectorHeightRange(geometry, 0)[0];
}

function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

function isReversed(degrees: number): boolean {
  return Math.abs(degrees - 180) < 0.001;
}
