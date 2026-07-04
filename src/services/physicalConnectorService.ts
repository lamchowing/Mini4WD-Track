import type { BufferGeometry } from 'three';
import type { ConnectorProfile } from '../models/ConnectorProfile';

export interface ConnectorFrame {
  readonly x: number;
  readonly z: number;
  readonly heading: number;
  readonly elevation: number;
  readonly width: number;
}

const PLANE_TOLERANCE_MM = 0.3;
const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Extracts the actual STL vertices on a connector plane in connector-local coordinates. */
export function extractConnectorProfile(
  geometry: BufferGeometry,
  frame: ConnectorFrame,
): ConnectorProfile {
  const positions = geometry.getAttribute('position');
  const heading = degreesToRadians(frame.heading);
  const tangentX = Math.cos(heading);
  const tangentZ = Math.sin(heading);
  const lateralX = -tangentZ;
  const lateralZ = tangentX;
  const samples: Array<{ plane: number; lateral: number; height: number }> = [];
  let nearestPlane = Number.POSITIVE_INFINITY;

  for (let index = 0; index < positions.count; index += 1) {
    const deltaX = positions.getX(index) - frame.x;
    const deltaZ = positions.getZ(index) - frame.z;
    const plane = deltaX * tangentX + deltaZ * tangentZ;
    nearestPlane = Math.min(nearestPlane, Math.abs(plane));
    samples.push({
      plane,
      lateral: deltaX * lateralX + deltaZ * lateralZ,
      height: positions.getY(index) - frame.elevation,
    });
  }

  const connectorSamples = samples.filter(
    (sample) =>
      Math.abs(sample.plane) <= nearestPlane + PLANE_TOLERANCE_MM &&
      Math.abs(sample.lateral) <= frame.width / 2 + PLANE_TOLERANCE_MM,
  );
  if (connectorSamples.length === 0) {
    throw new Error('No physical vertices were found for the connector plane.');
  }

  return {
    vertexCount: connectorSamples.length,
    planeError: nearestPlane,
    lateralMinimum: Math.min(...connectorSamples.map((sample) => sample.lateral)),
    lateralMaximum: Math.max(...connectorSamples.map((sample) => sample.lateral)),
    heightMinimum: Math.min(...connectorSamples.map((sample) => sample.height)),
    heightMaximum: Math.max(...connectorSamples.map((sample) => sample.height)),
  };
}
