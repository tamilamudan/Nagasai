import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { Compass } from 'lucide-react';
import { AmbientTradeDust, usePrefersReducedMotion } from './GlobeCore';
import { SceneLoader, useIsMobileDevice } from './SceneHelpers';
import { SplineSceneStage } from './SplineSceneStage';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';
import { splineConfig } from '../../data/splineConfig';

/**
 * Rotating concentric brass & emerald gimbal astrolabe crest with orbiting agro gems.
 */
function AstrolabeCrestMesh({ reducedMotion = false }) {
  const outerRef = useRef();
  const midRef = useRef();
  const innerRef = useRef();
  const coreRef = useRef();

  const orbitingGems = useMemo(() => {
    const items = [];
    const count = 8;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      items.push({
        id: i,
        pos: [Math.cos(angle) * 1.28, Math.sin(i * 1.5) * 0.2, Math.sin(angle) * 1.28],
        gold: i % 2 === 0,
      });
    }
    return items;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (outerRef.current) outerRef.current.rotation.y += delta * 0.24;
    if (midRef.current) midRef.current.rotation.x -= delta * 0.3;
    if (innerRef.current) innerRef.current.rotation.z += delta * 0.38;
    if (coreRef.current) {
      coreRef.current.rotation.y -= delta * 0.45;
      coreRef.current.rotation.x += delta * 0.16;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.5}
      rotationIntensity={reducedMotion ? 0 : 0.12}
      floatIntensity={reducedMotion ? 0 : 0.26}
    >
      <group>
        {/* Central emerald-gold diamond core */}
        <group ref={coreRef}>
          <mesh>
            <octahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial
              color="#10352B"
              emissive="#7A5A1A"
              emissiveIntensity={0.32}
              roughness={0.2}
              metalness={0.82}
            />
          </mesh>
          <mesh scale={1.1}>
            <octahedronGeometry args={[0.48, 0]} />
            <meshBasicMaterial color="#F3D684" wireframe transparent opacity={0.58} />
          </mesh>
        </group>

        {/* Outer gold gimbal ring */}
        <group ref={outerRef} rotation={[0.35, 0.2, 0]}>
          <mesh>
            <torusGeometry args={[1.18, 0.018, 12, 96]} />
            <meshStandardMaterial color="#D9B45C" roughness={0.24} metalness={0.88} />
          </mesh>
        </group>

        {/* Middle emerald gimbal ring */}
        <group ref={midRef} rotation={[-0.45, 0.4, 0.25]}>
          <mesh>
            <torusGeometry args={[0.96, 0.014, 12, 96]} />
            <meshStandardMaterial color="#2D8B6B" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>

        {/* Inner gold precision ring */}
        <group ref={innerRef} rotation={[0.15, -0.5, 0.45]}>
          <mesh>
            <torusGeometry args={[0.74, 0.012, 12, 80]} />
            <meshStandardMaterial color="#F3D684" roughness={0.22} metalness={0.9} />
          </mesh>
        </group>

        {/* Orbiting faceted nodes */}
        {orbitingGems.map((gem) => (
          <mesh key={gem.id} position={gem.pos}>
            <octahedronGeometry args={[0.068, 0]} />
            <meshStandardMaterial
              color={gem.gold ? '#D9B45C' : '#359876'}
              roughness={0.28}
              metalness={0.8}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function CrestFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-gold/30 bg-[#0B281F]/80 p-6">
      <Compass className="h-14 w-14 text-gold" aria-hidden="true" />
    </div>
  );
}

/**
 * Compact interactive 3D Astrolabe Crest for Mission, Heritage, and Contact sections.
 * Supports optional Spline sceneUrl override via SplineSceneStage.
 */
export function MissionCrest3D({
  sceneUrl = splineConfig.heritageSceneUrl,
  className = '',
  heightClass = 'h-[260px] sm:h-[300px]',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  const threeFallback = (
    <WebGLGuard className="h-full w-full" fallback={<CrestFallback />}>
      <div
        className="absolute inset-0"
        role="img"
        aria-label="Interactive 3D Nagasai trade astrolabe crest"
      >
        <Canvas
          dpr={isMobile ? 1 : [1, 1.75]}
          performance={{ min: 0.5 }}
          camera={{ position: [0, 0.25, 3.65], fov: 40, near: 0.1, far: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (event) => {
                event.preventDefault();
                reportContextLost();
              },
              false
            );
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <Suspense fallback={<SceneLoader label="Loading 3D Crest" />}>
            <ambientLight intensity={0.85} color="#DCEAE3" />
            <directionalLight position={[4, 5, 4]} intensity={1.45} color="#FFE9B8" />
            <directionalLight position={[-4, -2, -4]} intensity={0.85} color="#1E7B5D" />
            <pointLight position={[0, 2, 2.5]} intensity={0.7} color="#D9B45C" />
            <AmbientTradeDust count={45} minRadius={1.7} maxRadius={2.9} reducedMotion={reducedMotion} />
            <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.08} />
            <AstrolabeCrestMesh reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLGuard>
  );

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-b from-[#0E3127]/90 to-[#071B14]/95 shadow-xl ${heightClass} ${className}`}
    >
      <SplineSceneStage
        sceneUrl={sceneUrl}
        fallback={threeFallback}
        interactive
      />
      <span className="pointer-events-none absolute bottom-2.5 right-3 z-10 rounded-full border border-gold/25 bg-deep/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-gold/90 backdrop-blur-sm">
        3D Interactive · Drag
      </span>
    </div>
  );
}

export default MissionCrest3D;
