import React, { useRef, Component, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, N8AO } from '@react-three/postprocessing';
import { WatchModel } from './WatchModel';
import { watchState } from '../lib/store';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="three-canvas flex items-center justify-center bg-black/40 text-white/70 text-xs font-mono p-6">
          3D WebGL preview unavailable on this device — browse all VeloriQ models below.
        </div>
      );
    }
    return this.props.children;
  }
}

export function CanvasContainer() {
  const ringRef = useRef<THREE.Mesh>(null);

  return (
    <WebGLErrorBoundary>
      <div className="three-canvas">
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ scene }) => { scene.background = null; }}
        >
          <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={35} />
          <mesh ref={ringRef} position={[-1.2, 0, -2]}>
            <ringGeometry args={[2.6, 3.8, 64]} />
            <meshBasicMaterial color="#ffb3b3" transparent opacity={0.1} side={THREE.DoubleSide} />
          </mesh>

          <ambientLight intensity={0.6} />
          <spotLight position={[8, 8, 8]} angle={0.18} penumbra={1} intensity={1.2} castShadow shadow-mapSize={1024} />
          <spotLight position={[-6, 4, 6]} angle={0.25} penumbra={0.8} intensity={0.4} />
          <pointLight position={[-8, -8, -6]} intensity={0.3} />

          <Environment preset="city" />
          <WatchModel />

          <ContactShadows position={[0, -2.8, 0]} opacity={0.35} scale={12} blur={2.5} far={5} />

          <EffectComposer>
            <N8AO aoRadius={0.8} intensity={1.5} />
            <Bloom luminanceThreshold={0.4} luminanceSmoothing={0.9} height={300} intensity={0.4} />
            <Vignette eskil={false} offset={0.1} darkness={0.9} />
          </EffectComposer>

          <RingUpdater ringRef={ringRef} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}

function RingUpdater({ ringRef }: { ringRef: React.RefObject<THREE.Mesh | null> }) {
  useFrame((state) => {
    if (!ringRef.current) return;
    const mat = ringRef.current.material as THREE.MeshBasicMaterial;
    mat.color.copy(watchState.colors.circle);
    ringRef.current.position.x = watchState.position.x;
    ringRef.current.position.y = watchState.position.y;
    ringRef.current.rotation.z = state.clock.elapsedTime * 0.06;
    const s = 1 + Math.sin(state.clock.elapsedTime * 0.35) * 0.03;
    ringRef.current.scale.setScalar(s);
  });
  return null;
}
