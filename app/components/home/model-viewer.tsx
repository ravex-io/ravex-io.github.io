"use client";

import { useGLTF, Environment } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useInView, useReducedMotion } from "motion/react";
import { useRef, Suspense, useState, useEffect, type RefObject } from "react";
import * as THREE from "three";

import { ErrorBoundary } from "@/components/error-boundary";
import { cn } from "@/lib/cn";

// Start fetching the model as soon as this module is evaluated —
// before the component even mounts.
useGLTF.preload("/model/ravex.gltf");

/** Pointer position from -1 to 1 on each axis. A ref, so moving the pointer doesn't re-render. */
export type Pointer = RefObject<{ x: number; y: number }>;

function Model({ url, pointer }: { url: string; pointer: Pointer }) {
  const { scene } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    if (ref.current) {
      const { x, y } = pointer.current;
      ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, x * 0.4, 0.08);
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -y * 0.2, 0.08);
    }
  });

  return <primitive ref={ref} object={scene} scale={0.085} />;
}

/** Reports that everything beside it in the same Suspense boundary has loaded. */
function Ready({ onReady }: { onReady: (ready: true) => void }) {
  useEffect(() => onReady(true), [onReady]);
  return null;
}

export default function ModelViewer({ pointer }: { pointer: Pointer }) {
  const [ready, setReady] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const inView = useInView(container, { initial: true });
  const reduceMotion = useReducedMotion();

  return (
    <div
      ref={container}
      aria-hidden
      // Fades in as a whole, so the page's grid stays visible behind it until then.
      className={cn("size-full transition-opacity duration-400", !ready && "opacity-0")}
    >
      <Canvas
        // Stop drawing once the raven is scrolled away, and draw only on change without motion.
        frameloop={!inView ? "never" : reduceMotion ? "demand" : "always"}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ alpha: true }}
        style={{ background: "transparent" }}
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
          <Model url="/model/ravex.gltf" pointer={pointer} />
          {/* The light comes from another site. Without it, the raven is only a dark shape. */}
          <ErrorBoundary fallback={<Ready onReady={setReady} />}>
            <Environment preset="dawn" />
            <Ready onReady={setReady} />
          </ErrorBoundary>
        </Suspense>
      </Canvas>
    </div>
  );
}
