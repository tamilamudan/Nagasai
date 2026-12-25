import React, { Suspense, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Html, OrbitControls } from '@react-three/drei';
import { Building2, Sparkles } from 'lucide-react';
import { AmbientTradeDust, usePrefersReducedMotion } from './GlobeCore';
import { SceneLoader, useIsMobileDevice } from './SceneHelpers';
import { SplineSceneStage } from './SplineSceneStage';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';
import { splineConfig } from '../../data/splineConfig';

const ENTITY_NODES = [
  {
    id: 'nagasai-exim-corp',
    name: 'Nagasai Exim Corp',
    badge: 'Est. 2020 · Established Business',
    detail: 'Agricultural commodity imports, exports & trusted sourcing',
    pos: [-1.05, 0.12, 0.1],
    color: '#10352B',
    trim: '#C9A44C',
  },
  {
    id: 'nagasai-resources',
    name: 'Nagasai Resources India Pvt. Ltd.',
    badge: 'Private Limited · Global Expansion',
    detail: 'International trade operations & multi-corridor growth',
    pos: [1.05, 0.12, -0.1],
    color: '#0B281F',
    trim: '#F3D684',
  },
];

function EntityMonolith({ entity, isActive, onSelect, reducedMotion }) {
  const coreRef = useRef();
  const ringRef = useRef();

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (isActive ? 0.55 : 0.25);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.35;
    }
  });

  return (
    <group position={entity.pos}>
      <Float
        speed={reducedMotion ? 0 : 1.6}
        rotationIntensity={reducedMotion ? 0 : 0.1}
        floatIntensity={reducedMotion ? 0 : 0.22}
      >
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect(entity.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            onSelect(entity.id);
            if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
          }}
        >
          {/* Architectural faceted emerald crystal monolith */}
          <mesh ref={coreRef} scale={isActive ? 1.12 : 1}>
            <octahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial
              color={entity.color}
              emissive={isActive ? '#3A2C0A' : '#061711'}
              emissiveIntensity={0.45}
              roughness={0.24}
              metalness={0.78}
            />
          </mesh>

          {/* Gold wireframe edge cage */}
          <mesh scale={isActive ? 1.2 : 1.08}>
            <octahedronGeometry args={[0.52, 0]} />
            <meshBasicMaterial
              color={entity.trim}
              wireframe
              transparent
              opacity={isActive ? 0.85 : 0.4}
            />
          </mesh>

          {/* Orbiting gold seal ring */}
          <mesh ref={ringRef} rotation={[Math.PI / 3, 0.2, 0]}>
            <torusGeometry args={[0.72, 0.012, 10, 64]} />
            <meshStandardMaterial
              color={entity.trim}
              roughness={0.24}
              metalness={0.88}
            />
          </mesh>
        </group>
      </Float>

      {/* Pedestal ring beneath each entity */}
      <mesh position={[0, -0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.56, 36]} />
        <meshBasicMaterial
          color={entity.trim}
          transparent
          opacity={isActive ? 0.85 : 0.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Interactive 3D Floating Label */}
      <Html position={[0, 0.92, 0]} center zIndexRange={[18, 0]}>
        <button
          type="button"
          onClick={() => onSelect(entity.id)}
          className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-left shadow-xl backdrop-blur-md transition-all ${
            isActive
              ? 'border-[#D9B45C] bg-[#0B281F]/95 text-white scale-105'
              : 'border-[#C9A44C]/35 bg-[#0B281F]/80 text-[#F5F3ED]/85 hover:border-[#D9B45C]'
          }`}
        >
          <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9B45C]">
            {entity.badge}
          </span>
          <span className="block text-xs font-semibold text-white">
            {entity.name}
          </span>
        </button>
      </Html>
    </group>
  );
}

function BridgeAndCrest({ reducedMotion }) {
  const outerRingRef = useRef();
  const pulseRef = useRef();

  const bridgeCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.05, 0.12, 0.1),
        new THREE.Vector3(-0.4, 0.65, 0.3),
        new THREE.Vector3(0.4, 0.65, -0.3),
        new THREE.Vector3(1.05, 0.12, -0.1),
      ]),
    []
  );

  const bridgeTubeGeo = useMemo(
    () => new THREE.TubeGeometry(bridgeCurve, 48, 0.014, 8, false),
    [bridgeCurve]
  );

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.15;
    }
    if (pulseRef.current) {
      const t = (clock.getElapsedTime() * 0.32) % 1;
      pulseRef.current.position.copy(bridgeCurve.getPointAt(t));
    }
  });

  return (
    <group>
      {/* Golden trade bridge connecting both entities */}
      <mesh geometry={bridgeTubeGeo}>
        <meshStandardMaterial
          color="#C9A44C"
          emissive="#8F6D22"
          emissiveIntensity={0.35}
          roughness={0.25}
          metalness={0.85}
        />
      </mesh>

      {/* Travelling luminous trade pulse */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshBasicMaterial color="#FFF4CC" />
      </mesh>

      {/* Shared orbital astrolabe frame */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2 - 0.16, 0, 0]} position={[0, -0.88, 0]}>
        <torusGeometry args={[1.95, 0.012, 10, 120]} />
        <meshStandardMaterial color="#C9A44C" roughness={0.26} metalness={0.88} />
      </mesh>

      {/* Shared emerald deck */}
      <mesh position={[0, -1.0, 0]}>
        <cylinderGeometry args={[2.05, 2.2, 0.12, 48]} />
        <meshStandardMaterial color="#081E17" roughness={0.42} metalness={0.48} />
      </mesh>
    </group>
  );
}

function CorporateSceneContent({ activeEntityId, onSelectEntity, reducedMotion }) {
  return (
    <>
      <ambientLight intensity={0.84} color="#DCEAE3" />
      <directionalLight position={[5, 5, 5]} intensity={1.5} color="#FFE9B8" />
      <directionalLight position={[-5, 3, -4]} intensity={0.9} color="#1E7B5D" />
      <pointLight position={[0, 2.5, 2.8]} intensity={0.75} color="#D9B45C" />

      <AmbientTradeDust count={65} minRadius={2.4} maxRadius={4.0} reducedMotion={reducedMotion} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.35}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.56}
      />

      {ENTITY_NODES.map((entity) => (
        <EntityMonolith
          key={entity.id}
          entity={entity}
          isActive={activeEntityId === entity.id}
          onSelect={onSelectEntity}
          reducedMotion={reducedMotion}
        />
      ))}

      <BridgeAndCrest reducedMotion={reducedMotion} />

      <ContactShadows
        position={[0, -0.93, 0]}
        opacity={0.45}
        scale={4.8}
        blur={2.2}
        far={2.5}
        color="#04120D"
      />
    </>
  );
}

function CorporateFallback({ activeEntity }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#0B281F] to-[#071B14] p-6 text-center">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/40 bg-forest/70 text-gold shadow-xl">
        <Building2 className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-4 text-lg font-bold text-white">{activeEntity.name}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gold">
        {activeEntity.badge}
      </p>
    </div>
  );
}

/**
 * Interactive 3D Twin-Entity Architectural Sculpture for Our Businesses & About pages.
 * Automatically mounts a Spline scene if `splineConfig.heritageSceneUrl` is provided.
 */
export function CorporatePillars3D({ className = '' }) {
  const [activeEntityId, setActiveEntityId] = useState(ENTITY_NODES[0].id);
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  const activeEntity =
    ENTITY_NODES.find((e) => e.id === activeEntityId) || ENTITY_NODES[0];

  const threeFallbackStage = (
    <WebGLGuard
      className="h-[340px] sm:h-[390px] w-full"
      fallback={<CorporateFallback activeEntity={activeEntity} />}
    >
      <div
        className="absolute inset-0"
        role="region"
        aria-label="Interactive 3D visualization of Nagasai Exim Corp and Nagasai Resources India Private Limited"
      >
        <Canvas
          dpr={isMobile ? 1 : [1, 1.75]}
          performance={{ min: 0.5 }}
          camera={{ position: [0, 0.95, 4.7], fov: 38, near: 0.1, far: 50 }}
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
          <Suspense fallback={<SceneLoader label="Loading 3D Entity Crest" />}>
            <CorporateSceneContent
              activeEntityId={activeEntityId}
              onSelectEntity={setActiveEntityId}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLGuard>
  );

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-b from-[#0B281F] via-[#0E3127] to-[#071B14] shadow-2xl ${className}`}
    >
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-deep/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold backdrop-blur-md">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          3D Dual-Entity Architecture
        </span>
        <span className="hidden sm:inline text-[11px] text-ivory/75">
          Click a 3D monolith or drag to orbit
        </span>
      </div>

      <div className="relative h-[340px] sm:h-[390px] w-full">
        <SplineSceneStage
          sceneUrl={splineConfig.heritageSceneUrl}
          fallback={threeFallbackStage}
          interactive
        />
      </div>

      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-gold/20 bg-deep/90 px-4 py-3 text-xs text-ivory backdrop-blur-md">
        <div>
          <span className="font-semibold text-gold">{activeEntity.name}:</span>{' '}
          <span className="text-ivory/85">{activeEntity.detail}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {ENTITY_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveEntityId(node.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                activeEntityId === node.id
                  ? 'bg-gold text-deep'
                  : 'bg-forest/70 text-ivory/80 hover:text-white border border-gold/20'
              }`}
            >
              {node.id === 'nagasai-exim-corp' ? 'Exim Corp' : 'Resources Pvt. Ltd.'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CorporatePillars3D;
