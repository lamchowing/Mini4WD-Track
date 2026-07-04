import { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import type { PlacedTrack } from '../../models/PlacedTrack';
import type { PlacedTrackGeometry } from '../../models/PlacedTrackGeometry';
import { getStlLateralScale } from '../../services/trackOrientationService';
import { prepareTrackGeometry } from '../../services/modelGeometryService';

interface TrackMesh3DProps {
  readonly piece: PlacedTrack;
  readonly geometry: PlacedTrackGeometry;
  readonly selected: boolean;
  readonly onSelect: () => void;
}
const rad = (degrees: number) => (degrees * Math.PI) / 180;

export function TrackMesh3D({ piece, geometry: placement, selected, onSelect }: TrackMesh3DProps) {
  const source = useLoader(STLLoader, placement.definition.model.url);
  const geometry = useMemo(
    () => prepareTrackGeometry(source, placement.definition),
    [placement.definition, source],
  );
  return (
    <mesh
      geometry={geometry}
      position={[placement.start.x, placement.elevation, placement.start.y]}
      rotation={[0, -rad(placement.heading), 0]}
      scale={[1, 1, getStlLateralScale(placement.definition, piece)]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={piece.color}
        roughness={0.7}
        metalness={0.05}
        emissive={selected ? '#236b54' : '#000000'}
        emissiveIntensity={selected ? 0.25 : 0}
      />
    </mesh>
  );
}
