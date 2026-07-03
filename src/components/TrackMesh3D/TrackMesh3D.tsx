import { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { Matrix4 } from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import type { PlacedTrack } from '../../models/PlacedTrack';
import type { PlacedTrackGeometry } from '../../models/PlacedTrackGeometry';

interface TrackMesh3DProps { readonly piece: PlacedTrack; readonly geometry: PlacedTrackGeometry; readonly selected: boolean; readonly onSelect: () => void; }
const rad = (degrees: number) => degrees * Math.PI / 180;

export function TrackMesh3D({ piece, geometry: placement, selected, onSelect }: TrackMesh3DProps) {
  const source = useLoader(STLLoader, placement.definition.model.url);
  const geometry = useMemo(() => {
    const clone = source.clone();
    // STL coordinates are X=track width, Y=travel, Z=height. Convert them to
    // Three.js X=travel, Y=height, Z=track width while retaining the entry at X=0.
    clone.applyMatrix4(new Matrix4().set(
      0, 1, 0, 0,
      0, 0, 1, 0,
      1, 0, 0, -placement.definition.width / 2,
      0, 0, 0, 1,
    ));
    clone.computeVertexNormals();
    return clone;
  }, [placement.definition.width, source]);
  const model = placement.definition.model;
  const offset = model.offset ?? [0, 0, 0];
  return <mesh
    geometry={geometry}
    position={[placement.start.x + offset[0], placement.elevation + offset[2], placement.start.y + offset[1]]}
    rotation={[rad(model.pitchDegrees ?? 0), -rad(placement.heading + model.yawDegrees + 90), 0]}
    scale={[1, 1, placement.definition.turn === 'right' ? -1 : 1]}
    onClick={(event) => { event.stopPropagation(); onSelect(); }} castShadow receiveShadow>
    <meshStandardMaterial color={piece.color} roughness={0.7} metalness={0.05} emissive={selected ? '#236b54' : '#000000'} emissiveIntensity={selected ? 0.25 : 0}/>
  </mesh>;
}
