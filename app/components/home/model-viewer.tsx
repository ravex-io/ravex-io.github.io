'use client';

import { useRef, Suspense, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

// Start fetching the model as soon as this module is evaluated —
// before the component even mounts.
useGLTF.preload('/model/ravex.gltf');

function Model({
  url,
  mouse,
  onLoad,
}: {
  url: string;
  mouse: { x: number; y: number };
  onLoad: () => void;
}) {
  const { scene } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);

  // Fires once after Suspense resolves — the model is guaranteed on-screen.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { onLoad(); }, []);

  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y = THREE.MathUtils.lerp(
        ref.current.rotation.y,
        mouse.x * 0.4,
        0.08
      );
      ref.current.rotation.x = THREE.MathUtils.lerp(
        ref.current.rotation.x,
        -mouse.y * 0.2,
        0.08
      );
    }
  });

  return <primitive ref={ref} object={scene} scale={0.05} />;
}

export default function ModelViewer({
  mouse = { x: 0, y: 0 },
}: {
  mouse?: { x: number; y: number };
}) {
  const [ready, setReady] = useState(false);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 300 }}>
      {/* Canvas renders freely underneath — no opacity tricks */}
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ alpha: true }}
        style={{ background: 'transparent' }}
        onCreated={({ gl }) => {
          // Keep the WebGL clear color fully transparent so the canvas
          // shows nothing (not white) while the GLTF is in-flight.
          gl.setClearAlpha(0);
        }}
      >
        <ambientLight intensity={0.15} color="#c8d4e0" />
        <directionalLight position={[4, 0, 3]} intensity={1} color="#ffffff" />
        <directionalLight position={[5, 2, 2]} intensity={1.2} color="#8ab4d4" />
        <directionalLight position={[3, 2, 5]} intensity={2} color="#ffffff" />
        <directionalLight position={[0, 4, 2]} intensity={1} color="#d4c8b0" />

        <Suspense fallback={null}>
          <Model url="/model/ravex.gltf" mouse={mouse} onLoad={() => setReady(true)} />
          <Environment preset="dawn" />
        </Suspense>

        {/*<OrbitControls enableZoom={false} />*/}
      </Canvas>

      {/*
        Overlay that sits on top of the canvas and matches the page background.
        It's always painted, so any canvas initialization flash is hidden behind it.
        Fades to transparent (pointer-events: none) once the model is ready.
        This approach is immune to React commit-timing races that opacity-on-canvas causes.
      */}
      <div
        className="bg-fd-background"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: ready ? 0 : 1,
          transition: 'opacity 0.4s ease',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
