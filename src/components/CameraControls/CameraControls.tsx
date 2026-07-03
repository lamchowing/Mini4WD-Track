import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function CameraControls() {
  const { camera, gl } = useThree();
  const controls = useMemo(() => {
    const instance = new OrbitControls(camera, gl.domElement);
    instance.enableDamping = true;
    instance.dampingFactor = 0.08;
    instance.screenSpacePanning = true;
    instance.maxPolarAngle = Math.PI / 2.05;
    return instance;
  }, [camera, gl.domElement]);
  useFrame(() => controls.update());
  useEffect(() => () => controls.dispose(), [controls]);
  return null;
}
