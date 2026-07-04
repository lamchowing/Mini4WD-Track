import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import type { PlacedTrack } from '../../models/PlacedTrack';
import type { PlacedTrackGeometry } from '../../models/PlacedTrackGeometry';
import { TrackMesh3D } from '../TrackMesh3D/TrackMesh3D';
import { CameraControls } from '../CameraControls/CameraControls';
import './CourseScene3D.css';

interface CourseScene3DProps {
  readonly pieces: readonly PlacedTrack[];
  readonly geometry: readonly PlacedTrackGeometry[];
  readonly selectedIndex: number | null;
  readonly onSelect: (index: number) => void;
}
export function CourseScene3D({ pieces, geometry, selectedIndex, onSelect }: CourseScene3DProps) {
  return (
    <div className="canvas-wrap three-view">
      <Canvas
        shadows
        orthographic
        camera={{ position: [1600, 2200, 1800], zoom: 0.32, near: -10000, far: 20000 }}
      >
        <color attach="background" args={['#d8d5cc']} />
        <ambientLight intensity={1.8} />
        <directionalLight castShadow position={[1200, 2200, 900]} intensity={2.6} />
        <gridHelper args={[10000, 40, '#8a8d88', '#b4b3ad']} position={[0, -40, 0]} />
        <CameraControls />
        <Suspense fallback={null}>
          {geometry.map((placement, index) => (
            <TrackMesh3D
              key={pieces[index].id}
              piece={pieces[index]}
              geometry={placement}
              selected={selectedIndex === index}
              onSelect={() => onSelect(index)}
            />
          ))}
        </Suspense>
      </Canvas>
      {!pieces.length && (
        <div className="empty-state">
          <div className="empty-illustration">3D</div>
          <h2>No track to render</h2>
          <p>Add a part to load its original STL model.</p>
        </div>
      )}
      <div className="model-badge">STL REAL VIEW · 5 LANES</div>
    </div>
  );
}
