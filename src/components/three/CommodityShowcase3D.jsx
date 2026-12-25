import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import { Sparkles, Wheat, Sprout, PackageCheck, Pause, Play } from 'lucide-react';
import { AmbientTradeDust, usePrefersReducedMotion } from './GlobeCore';
import { SceneLoader, useIsMobileDevice } from './SceneHelpers';
import { SplineSceneStage } from './SplineSceneStage';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';
import { splineConfig } from '../../data/splineConfig';

const SHOWCASE_MODES = [
  {
    id: 'all',
    label: 'Full Portfolio',
    title: 'Global Agro Trade Matrix',
    subtitle: '14 Commodities · Rice, Spices & Essential Produce',
    accent: '#D9B45C',
    icon: Sparkles,
  },
  {
    id: 'rice',
    label: 'Rice',
    title: '1121 Basmati & Grain Helix',
    subtitle: 'Long-Grain Steam, White, Amber & Golden Selections',
    accent: '#F3D684',
    icon: Wheat,
  },
  {
    id: 'spices',
    label: 'Spices',
    title: 'Turmeric & Dried Red Chillies',
    subtitle: 'High-Curcumin & Sun-Dried Indian Spice Belts',
    accent: '#E07A38',
    icon: Sprout,
  },
  {
    id: 'other-commodities',
    label: 'Other Agro',
    title: 'Pulses, Sugar, Oilseeds & Produce',
    subtitle: 'Tailored Buyer Packing & Containerised Export',
    accent: '#4BAE8C',
    icon: PackageCheck,
  },
];

/**
 * Architectural museum-style emerald and brass pedestal.
 */
function VitrinePedestal({ accentColor = '#C9A44C', reducedMotion = false }) {
  const ringRef = useRef();

  useFrame((_, delta) => {
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * 0.22;
    }
  });

  return (
    <group position={[0, -1.25, 0]}>
      {/* Main dark-emerald plinth */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <cylinderGeometry args={[1.38, 1.52, 0.24, 48]} />
        <meshStandardMaterial
          color="#0B281F"
          roughness={0.38}
          metalness={0.45}
        />
      </mesh>

      {/* Upper brushed brass collar */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[1.28, 1.36, 0.05, 48]} />
        <meshStandardMaterial
          color="#C9A44C"
          roughness={0.26}
          metalness={0.86}
        />
      </mesh>

      {/* Inner recessed emerald mirror disc */}
      <mesh position={[0, 0.048, 0]}>
        <cylinderGeometry args={[1.18, 1.18, 0.015, 48]} />
        <meshStandardMaterial
          color="#081E17"
          roughness={0.18}
          metalness={0.65}
        />
      </mesh>

      {/* Glowing telemetry halo on deck */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[1.05, 1.09, 64]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * Procedural 3D spiral sculpture of instanced golden & ivory rice grains.
 */
function RiceHelixSculpture({ reducedMotion = false }) {
  const groupRef = useRef();
  const grainsRef = useRef();
  const count = 68;

  const grainData = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1);
      const angle = t * Math.PI * 6.5;
      const radius = 0.42 + Math.sin(t * Math.PI) * 0.42;
      const y = -0.82 + t * 1.72;
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        rot: [t * 2.2, -angle, Math.PI * 0.32],
        scale: 0.048 + Math.sin(t * Math.PI) * 0.02,
      });
    }
    return items;
  }, []);

  useEffect(() => {
    if (!grainsRef.current) return;
    const dummy = new THREE.Object3D();
    const gold = new THREE.Color('#E8C76D');
    const ivory = new THREE.Color('#F5F3ED');
    const amber = new THREE.Color('#C9A44C');

    grainData.forEach((g, idx) => {
      dummy.position.set(g.pos[0], g.pos[1], g.pos[2]);
      dummy.rotation.set(g.rot[0], g.rot[1], g.rot[2]);
      dummy.scale.set(g.scale * 0.52, g.scale * 2.35, g.scale * 0.52);
      dummy.updateMatrix();
      grainsRef.current.setMatrixAt(idx, dummy.matrix);

      const c = idx % 3 === 0 ? ivory : idx % 2 === 0 ? gold : amber;
      grainsRef.current.setColorAt(idx, c);
    });
    grainsRef.current.instanceMatrix.needsUpdate = true;
    if (grainsRef.current.instanceColor) {
      grainsRef.current.instanceColor.needsUpdate = true;
    }
  }, [grainData]);

  useFrame((_, delta) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.32;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central faceted emerald-gold core spire */}
      <mesh>
        <octahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial
          color="#10352B"
          emissive="#8F6D22"
          emissiveIntensity={0.28}
          roughness={0.2}
          metalness={0.78}
        />
      </mesh>
      <mesh scale={1.06}>
        <octahedronGeometry args={[0.38, 1]} />
        <meshBasicMaterial color="#D9B45C" wireframe transparent opacity={0.35} />
      </mesh>

      {/* Instanced Basmati grains */}
      <instancedMesh ref={grainsRef} args={[null, null, count]}>
        <capsuleGeometry args={[0.5, 1.3, 4, 8]} />
        <meshStandardMaterial roughness={0.28} metalness={0.62} />
      </instancedMesh>

      {/* Twin brass astrolabe rings */}
      <mesh rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[1.05, 0.012, 12, 96]} />
        <meshStandardMaterial color="#D9B45C" roughness={0.25} metalness={0.88} />
      </mesh>
      <mesh rotation={[-0.5, 0.6, 0.2]}>
        <torusGeometry args={[1.18, 0.008, 12, 96]} />
        <meshStandardMaterial color="#2D8B6B" roughness={0.3} metalness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Procedural 3D botanical crystal & spice orbit sculpture for Turmeric & Dried Chillies.
 */
function SpicesSculpture({ reducedMotion = false }) {
  const groupRef = useRef();
  const ringARef = useRef();
  const ringBRef = useRef();

  const spicePods = useMemo(() => {
    const items = [];
    for (let i = 0; i < 16; i += 1) {
      const angle = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.88 : 1.08;
      const y = Math.sin(i * 1.4) * 0.34;
      items.push({
        id: i,
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        isChilli: i % 3 === 0,
      });
    }
    return items;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.28;
    if (ringARef.current) ringARef.current.rotation.z -= delta * 0.38;
    if (ringBRef.current) ringBRef.current.rotation.x += delta * 0.24;
  });

  return (
    <group ref={groupRef}>
      {/* Warm golden-turmeric core cluster */}
      <mesh>
        <dodecahedronGeometry args={[0.48, 0]} />
        <meshStandardMaterial
          color="#D98B2B"
          emissive="#7A3E08"
          emissiveIntensity={0.42}
          roughness={0.3}
          metalness={0.65}
        />
      </mesh>

      {/* Outer golden lattice shell */}
      <mesh scale={1.14}>
        <icosahedronGeometry args={[0.48, 0]} />
        <meshBasicMaterial color="#F3D684" wireframe transparent opacity={0.42} />
      </mesh>

      {/* Orbiting spice & chilli accents */}
      {spicePods.map((pod) => (
        <mesh
          key={pod.id}
          position={pod.pos}
          rotation={[0.4, pod.id * 0.5, 0.3]}
        >
          {pod.isChilli ? (
            <coneGeometry args={[0.055, 0.16, 8]} />
          ) : (
            <octahedronGeometry args={[0.068, 0]} />
          )}
          <meshStandardMaterial
            color={pod.isChilli ? '#B83227' : '#E29E33'}
            emissive={pod.isChilli ? '#54120D' : '#6E450B'}
            emissiveIntensity={0.35}
            roughness={0.32}
            metalness={0.5}
          />
        </mesh>
      ))}

      {/* Intersecting saffron & gold orbital bands */}
      <mesh ref={ringARef} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[0.96, 0.011, 12, 96]} />
        <meshStandardMaterial color="#D9B45C" roughness={0.25} metalness={0.88} />
      </mesh>
      <mesh ref={ringBRef} rotation={[-Math.PI / 4, -0.3, 0]}>
        <torusGeometry args={[1.15, 0.008, 12, 96]} />
        <meshStandardMaterial color="#C85A32" roughness={0.35} metalness={0.7} />
      </mesh>
    </group>
  );
}

/**
 * Procedural 3D gyroscope & commodity-cube sculpture for the full portfolio / other agro.
 */
function PortfolioGyroSculpture({ mode = 'all', reducedMotion = false }) {
  const outerRingRef = useRef();
  const midRingRef = useRef();
  const coreRef = useRef();

  const satelliteCommodities = useMemo(() => {
    const colors = ['#D9B45C', '#F5F3ED', '#3FA682', '#E29E33', '#C9A44C', '#A9ACAE'];
    return colors.map((color, idx) => {
      const angle = (idx / colors.length) * Math.PI * 2;
      return {
        id: idx,
        color,
        pos: [Math.cos(angle) * 0.96, Math.sin(idx * 1.2) * 0.22, Math.sin(angle) * 0.96],
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.35;
      coreRef.current.rotation.x += delta * 0.14;
    }
    if (outerRingRef.current) outerRingRef.current.rotation.y -= delta * 0.22;
    if (midRingRef.current) midRingRef.current.rotation.z += delta * 0.26;
  });

  const coreColor = mode === 'other-commodities' ? '#1A5E49' : '#10352B';

  return (
    <group>
      {/* Faceted trade emblem cube core */}
      <group ref={coreRef}>
        <mesh>
          <boxGeometry args={[0.62, 0.62, 0.62]} />
          <meshStandardMaterial
            color={coreColor}
            emissive="#09241B"
            emissiveIntensity={0.35}
            roughness={0.28}
            metalness={0.74}
          />
        </mesh>
        <mesh scale={1.06}>
          <boxGeometry args={[0.62, 0.62, 0.62]} />
          <meshBasicMaterial color="#D9B45C" wireframe transparent opacity={0.5} />
        </mesh>
      </group>

      {/* Articulated brass gyroscope rings */}
      <group ref={outerRingRef} rotation={[0.45, 0.2, 0]}>
        <mesh>
          <torusGeometry args={[1.05, 0.014, 14, 96]} />
          <meshStandardMaterial color="#D9B45C" roughness={0.22} metalness={0.88} />
        </mesh>
      </group>

      <group ref={midRingRef} rotation={[-0.4, 0.5, 0.25]}>
        <mesh>
          <torusGeometry args={[0.88, 0.01, 12, 96]} />
          <meshStandardMaterial color="#379375" roughness={0.3} metalness={0.68} />
        </mesh>
      </group>

      {/* Orbiting commodity nodes */}
      {satelliteCommodities.map((item) => (
        <mesh key={item.id} position={item.pos}>
          <icosahedronGeometry args={[0.072, 0]} />
          <meshStandardMaterial
            color={item.color}
            roughness={0.28}
            metalness={0.78}
          />
        </mesh>
      ))}
    </group>
  );
}

function CommoditySceneContent({ mode, reducedMotion }) {
  const activeMeta = SHOWCASE_MODES.find((m) => m.id === mode) || SHOWCASE_MODES[0];

  return (
    <>
      <ambientLight intensity={0.8} color="#DCEAE3" />
      <directionalLight position={[4, 5, 4]} intensity={1.55} color="#FFE9B8" />
      <directionalLight position={[-4, 2, -4]} intensity={0.85} color="#218565" />
      <pointLight position={[0, 1.5, 2.2]} intensity={0.9} color={activeMeta.accent} />

      <AmbientTradeDust count={55} minRadius={2.0} maxRadius={3.4} reducedMotion={reducedMotion} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.62}
      />

      <Float
        speed={reducedMotion ? 0 : 1.5}
        rotationIntensity={reducedMotion ? 0 : 0.12}
        floatIntensity={reducedMotion ? 0 : 0.3}
      >
        <group position={[0, 0.14, 0]}>
          {mode === 'rice' && <RiceHelixSculpture reducedMotion={reducedMotion} />}
          {mode === 'spices' && <SpicesSculpture reducedMotion={reducedMotion} />}
          {(mode === 'all' || mode === 'other-commodities') && (
            <PortfolioGyroSculpture mode={mode} reducedMotion={reducedMotion} />
          )}
        </group>
      </Float>

      <VitrinePedestal accentColor={activeMeta.accent} reducedMotion={reducedMotion} />

      <ContactShadows
        position={[0, -1.19, 0]}
        opacity={0.45}
        scale={3.6}
        blur={2.2}
        far={2.5}
        color="#04120D"
      />
    </>
  );
}

function CommodityFallback({ modeMeta }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#0B281F] to-[#071B14] p-6 text-center">
      <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-[#C9A44C]/40 bg-[#10352B]/70 shadow-2xl">
        <div className="h-24 w-24 rounded-full border border-dashed border-[#D9B45C]/60" />
        <div className="absolute h-10 w-10 rotate-45 border border-[#D9B45C] bg-[#C9A44C]/20" />
      </div>
      <p className="mt-5 font-serif text-2xl font-semibold text-white">
        {modeMeta.title}
      </p>
      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#C9A44C]">
        {modeMeta.subtitle}
      </p>
    </div>
  );
}

/**
 * Interactive 3D Commodity Vitrine Studio synced with Products category filters.
 */
export function CommodityShowcase3D({
  activeCategory = 'all',
  onSelectCategory,
  className = '',
}) {
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  const currentMode = SHOWCASE_MODES.some((m) => m.id === activeCategory)
    ? activeCategory
    : 'all';
  const modeMeta =
    SHOWCASE_MODES.find((m) => m.id === currentMode) || SHOWCASE_MODES[0];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-b from-[#0B281F] via-[#0F3227] to-[#071B14] shadow-2xl ${className}`}
    >
      {/* Top 3D Vitrine HUD */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-deep/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            3D Commodity Vitrine
          </span>
          <h3 className="mt-2 font-serif text-xl sm:text-2xl font-semibold text-white">
            {modeMeta.title}
          </h3>
          <p className="text-xs text-ivory/75">{modeMeta.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? 'Resume 3D animation' : 'Pause 3D animation'}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border border-gold/30 bg-deep/85 px-3 py-1.5 text-[11px] font-medium text-ivory backdrop-blur-md transition-colors hover:border-gold hover:text-gold"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3 text-gold" aria-hidden="true" />
              <span>Resume</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3 text-gold" aria-hidden="true" />
              <span>Motion</span>
            </>
          )}
        </button>
      </div>

      {/* 3D Canvas (supports Spline sceneUrl override or live Three.js Vitrine) */}
      <div className="relative h-[340px] sm:h-[380px] w-full">
        <SplineSceneStage
          sceneUrl={splineConfig.commoditySceneUrl}
          interactive
          fallback={
            <WebGLGuard
              className="h-[340px] sm:h-[380px] w-full"
              fallback={<CommodityFallback modeMeta={modeMeta} />}
            >
              <div
                className="absolute inset-0"
                role="region"
                aria-label={`Interactive 3D commodity showcase: ${modeMeta.title}`}
              >
                <Canvas
                  dpr={isMobile ? 1 : [1, 1.75]}
                  performance={{ min: 0.5 }}
                  camera={{ position: [0, 0.45, 4.15], fov: 38, near: 0.1, far: 50 }}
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
                  <Suspense fallback={<SceneLoader label="Loading 3D Vitrine" />}>
                    <CommoditySceneContent
                      mode={currentMode}
                      reducedMotion={reducedMotion || paused}
                    />
                  </Suspense>
                </Canvas>
              </div>
            </WebGLGuard>
          }
        />
      </div>

      {/* Bottom Interactive Stage Selector */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-gold/20 bg-deep/90 px-4 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-1.5">
          {SHOWCASE_MODES.map((m) => {
            const Icon = m.icon;
            const active = currentMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectCategory && onSelectCategory(m.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  active
                    ? 'bg-gold text-deep font-semibold shadow-sm'
                    : 'bg-forest/60 text-ivory/85 hover:bg-forest hover:text-white border border-gold/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] tracking-wide text-silver">
          Drag 3D model to inspect · Scroll safe
        </span>
      </div>
    </div>
  );
}

export default CommodityShowcase3D;
