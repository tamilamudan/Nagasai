import React, { Suspense, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls } from '@react-three/drei';
import { Ship, Package, ShieldCheck } from 'lucide-react';
import { AmbientTradeDust, usePrefersReducedMotion } from './GlobeCore';
import { SceneLoader, useIsMobileDevice } from './SceneHelpers';
import { SplineSceneStage } from './SplineSceneStage';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';
import { splineConfig } from '../../data/splineConfig';

const HOTSPOTS = [
  {
    id: 'volume',
    label: '900–1,000 TEU/yr',
    detail: 'Annual containerised & break-bulk trade volume',
    pos: [-0.85, 0.72, 0.56],
    mode: 'containerised',
  },
  {
    id: 'inspection',
    label: 'Pre-Shipment QC',
    detail: 'HACCP, ISO 22000, FSSC, FSSAI & GMP standards',
    pos: [0.95, 0.25, 0.58],
    mode: 'containerised',
  },
  {
    id: 'packing',
    label: 'Tailored Packing',
    detail: 'Buyer-agreed jute, PP & retail export packaging',
    pos: [-0.7, 0.45, 0.52],
    mode: 'break-bulk',
  },
  {
    id: 'docs',
    label: 'Export Docs',
    detail: 'Phytosanitary, origin & customs documentation',
    pos: [0.8, 0.15, -0.45],
    mode: 'break-bulk',
  },
];

/**
 * Single detailed corrugated 3D shipping container with metallic corner castings.
 */
function ShippingContainer({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#10352B',
  trimColor = '#C9A44C',
  scale = [1.85, 0.58, 0.74],
}) {
  const [w, h, d] = scale;
  const ribOffsets = useMemo(
    () => [-0.72, -0.54, -0.36, -0.18, 0, 0.18, 0.36, 0.54, 0.72],
    []
  );

  const cornerPositions = useMemo(() => {
    const hw = w / 2 - 0.03;
    const hh = h / 2 - 0.03;
    const hd = d / 2 - 0.03;
    return [
      [-hw, hh, hd],
      [hw, hh, hd],
      [-hw, -hh, hd],
      [hw, -hh, hd],
      [-hw, hh, -hd],
      [hw, hh, -hd],
      [-hw, -hh, -hd],
      [hw, -hh, -hd],
    ];
  }, [w, h, d]);

  return (
    <group position={position} rotation={rotation}>
      {/* Main container shell */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.45} />
      </mesh>

      {/* Corrugated side ribs */}
      {ribOffsets.map((rx) => (
        <mesh key={rx} position={[rx, 0, 0]}>
          <boxGeometry args={[0.045, h * 0.86, d + 0.024]} />
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.5} />
        </mesh>
      ))}

      {/* Luxury gold brand band */}
      <mesh position={[0, h * 0.18, 0]}>
        <boxGeometry args={[w + 0.01, 0.045, d + 0.03]} />
        <meshStandardMaterial color={trimColor} roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Door locking bars on right end */}
      <mesh position={[w / 2 + 0.012, 0, -0.14]}>
        <cylinderGeometry args={[0.014, 0.014, h * 0.84, 8]} />
        <meshStandardMaterial color="#D9B45C" roughness={0.25} metalness={0.88} />
      </mesh>
      <mesh position={[w / 2 + 0.012, 0, 0.14]}>
        <cylinderGeometry args={[0.014, 0.014, h * 0.84, 8]} />
        <meshStandardMaterial color="#D9B45C" roughness={0.25} metalness={0.88} />
      </mesh>

      {/* Corner ISO castings */}
      {cornerPositions.map((cp, idx) => (
        <mesh key={idx} position={cp}>
          <boxGeometry args={[0.09, 0.09, 0.09]} />
          <meshStandardMaterial color={trimColor} roughness={0.24} metalness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Palletized export sacks & crates for Break-Bulk / Tailored Packing mode.
 */
function BreakBulkCargoAssembly() {
  const sacks = useMemo(() => {
    const list = [];
    for (let row = 0; row < 2; row += 1) {
      for (let x = -0.65; x <= 0.65; x += 0.43) {
        for (let z = -0.32; z <= 0.32; z += 0.32) {
          list.push({
            id: `${row}-${x.toFixed(2)}-${z.toFixed(2)}`,
            pos: [x, -0.34 + row * 0.24, z],
            rotY: ((row + Math.round(x * 10)) % 2 === 0 ? 0.06 : -0.05),
          });
        }
      }
    }
    return list;
  }, []);

  return (
    <group position={[0, 0.05, 0]}>
      {/* Export timber & brass pallet base */}
      <mesh position={[0, -0.54, 0]}>
        <boxGeometry args={[2.1, 0.1, 1.25]} />
        <meshStandardMaterial color="#5C4428" roughness={0.7} metalness={0.18} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <boxGeometry args={[2.12, 0.025, 1.27]} />
        <meshStandardMaterial color="#C9A44C" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Tiered agricultural commodity burlap sacks */}
      {sacks.map((sack) => (
        <mesh
          key={sack.id}
          position={sack.pos}
          rotation={[0, sack.rotY, 0]}
          scale={[1.18, 0.62, 0.85]}
        >
          <sphereGeometry args={[0.17, 14, 12]} />
          <meshStandardMaterial
            color="#B89866"
            roughness={0.82}
            metalness={0.08}
          />
        </mesh>
      ))}

      {/* Sealed luxury-gold export crate on top tier */}
      <group position={[0.42, 0.22, 0]}>
        <mesh>
          <boxGeometry args={[0.68, 0.42, 0.56]} />
          <meshStandardMaterial color="#10352B" roughness={0.42} metalness={0.45} />
        </mesh>
        <mesh scale={1.03}>
          <boxGeometry args={[0.68, 0.42, 0.56]} />
          <meshBasicMaterial color="#D9B45C" wireframe transparent opacity={0.45} />
        </mesh>
      </group>
    </group>
  );
}

function LogisticsDeck({ reducedMotion = false }) {
  const scannerRef = useRef();

  useFrame(({ clock }) => {
    if (!scannerRef.current || reducedMotion) return;
    const t = clock.getElapsedTime() * 0.7;
    scannerRef.current.position.y = -0.58 + (Math.sin(t) * 0.5 + 0.5) * 1.15;
  });

  return (
    <group>
      {/* Maritime deck platform */}
      <mesh position={[0, -0.68, 0]}>
        <cylinderGeometry args={[1.95, 2.08, 0.14, 48]} />
        <meshStandardMaterial color="#081F18" roughness={0.45} metalness={0.45} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[1.88, 1.92, 0.03, 48]} />
        <meshStandardMaterial color="#C9A44C" roughness={0.25} metalness={0.86} />
      </mesh>

      {/* Architectural deck grid */}
      <gridHelper
        args={[3.4, 14, '#C9A44C', '#184D3D']}
        position={[0, -0.58, 0]}
      />

      {/* Animated QC scan ring */}
      <mesh ref={scannerRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.48, 64]} />
        <meshBasicMaterial
          color="#D9B45C"
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function LogisticsHotspot({ hotspot, isActive, onSelect }) {
  return (
    <group position={hotspot.pos}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(hotspot);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onSelect(hotspot);
          if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[isActive ? 0.065 : 0.048, 14, 14]} />
        <meshBasicMaterial color={isActive ? '#FFFFFF' : '#F3D684'} />
      </mesh>

      <Html position={[0, 0.12, 0]} center zIndexRange={[18, 0]}>
        <button
          type="button"
          onClick={() => onSelect(hotspot)}
          className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-left shadow-xl backdrop-blur-md transition-all ${
            isActive
              ? 'border-[#D9B45C] bg-[#0B281F]/95 text-white scale-105'
              : 'border-[#C9A44C]/45 bg-[#0B281F]/80 text-[#F5F3ED]/90 hover:border-[#D9B45C]'
          }`}
        >
          <span className="block font-sans text-[10px] font-semibold uppercase tracking-wider text-[#D9B45C]">
            {hotspot.label}
          </span>
          {isActive && (
            <span className="mt-0.5 block max-w-[175px] whitespace-normal font-sans text-[10px] text-[#F5F3ED]/85">
              {hotspot.detail}
            </span>
          )}
        </button>
      </Html>
    </group>
  );
}

function LogisticsSceneContent({ mode, activeHotspot, onSelectHotspot, reducedMotion }) {
  const stageRef = useRef();
  const visibleHotspots = useMemo(
    () => HOTSPOTS.filter((h) => h.mode === mode),
    [mode]
  );

  return (
    <>
      <ambientLight intensity={0.82} color="#D8E6DF" />
      <directionalLight position={[5, 6, 5]} intensity={1.5} color="#FFE9B8" />
      <directionalLight position={[-5, 3, -4]} intensity={0.95} color="#1E7B5D" />
      <pointLight position={[0, 2.5, 2.5]} intensity={0.7} color="#D9B45C" />

      <AmbientTradeDust count={45} minRadius={2.3} maxRadius={3.8} reducedMotion={reducedMotion} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        autoRotate={!reducedMotion && !activeHotspot}
        autoRotateSpeed={0.55}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.48}
      />

      <group ref={stageRef}>
        {mode === 'containerised' ? (
          <group position={[0, -0.02, 0]}>
            <ShippingContainer
              position={[-0.22, -0.27, 0.36]}
              color="#10352B"
              trimColor="#C9A44C"
            />
            <ShippingContainer
              position={[0.22, -0.27, -0.44]}
              color="#0B281F"
              trimColor="#D9B45C"
            />
            <ShippingContainer
              position={[0.02, 0.33, -0.04]}
              rotation={[0, 0.08, 0]}
              color="#194B3C"
              trimColor="#F3D684"
            />
          </group>
        ) : (
          <BreakBulkCargoAssembly />
        )}

        <LogisticsDeck reducedMotion={reducedMotion} />

        {visibleHotspots.map((hotspot) => (
          <LogisticsHotspot
            key={hotspot.id}
            hotspot={hotspot}
            isActive={activeHotspot?.id === hotspot.id}
            onSelect={onSelectHotspot}
          />
        ))}
      </group>

      <ContactShadows
        position={[0, -0.58, 0]}
        opacity={0.48}
        scale={4.2}
        blur={2.0}
        far={2.4}
        color="#04120D"
      />
    </>
  );
}

function LogisticsFallback({ mode }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#0B281F] to-[#071B14] p-6 text-center">
      <div className="flex h-24 w-36 items-center justify-center rounded-xl border border-[#C9A44C]/50 bg-[#10352B]/80 shadow-xl">
        {mode === 'containerised' ? (
          <Ship className="h-10 w-10 text-[#D9B45C]" aria-hidden="true" />
        ) : (
          <Package className="h-10 w-10 text-[#D9B45C]" aria-hidden="true" />
        )}
      </div>
      <p className="mt-4 font-serif text-2xl font-semibold text-white">
        {mode === 'containerised'
          ? 'Containerised Ocean Freight (900–1,000 TEU/yr)'
          : 'Break-Bulk & Tailored Export Packing'}
      </p>
      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#C9A44C]">
        HACCP · ISO 22000 · FSSC · FSSAI · GMP
      </p>
    </div>
  );
}

/**
 * Interactive 3D Maritime Container & Cargo Quality Stage for Quality & Logistics page.
 */
export function ContainerLogistics3D({ className = '' }) {
  const [mode, setMode] = useState('containerised');
  const [activeHotspot, setActiveHotspot] = useState(HOTSPOTS[0]);
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    const first = HOTSPOTS.find((h) => h.mode === nextMode) || null;
    setActiveHotspot(first);
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-b from-[#0B281F] via-[#0E3127] to-[#071B14] shadow-2xl ${className}`}
    >
      {/* Top Floating Mode Switcher */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-gold/30 bg-deep/85 p-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => handleModeChange('containerised')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'containerised'
                ? 'bg-gold text-deep font-semibold'
                : 'text-ivory/85 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Ship className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Containerised FCL</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('break-bulk')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'break-bulk'
                ? 'bg-gold text-deep font-semibold'
                : 'text-ivory/85 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Break-Bulk &amp; Packing</span>
          </button>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-gold/25 bg-deep/85 px-3 py-1.5 text-[11px] font-medium text-gold backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive 3D Cargo Inspection</span>
        </span>
      </div>

      {/* 3D Canvas (supports Spline sceneUrl override or live Three.js Cargo Stage) */}
      <div className="relative h-[340px] sm:h-[400px] w-full">
        <SplineSceneStage
          sceneUrl={splineConfig.logisticsSceneUrl}
          interactive
          fallback={
            <WebGLGuard
              className="h-[340px] sm:h-[400px] w-full"
              fallback={<LogisticsFallback mode={mode} />}
            >
              <div
                className="absolute inset-0"
                role="region"
                aria-label="Interactive 3D containerised and break-bulk shipping stage"
              >
                <Canvas
                  dpr={isMobile ? 1 : [1, 1.75]}
                  performance={{ min: 0.5 }}
                  camera={{ position: [2.75, 1.55, 3.35], fov: 36, near: 0.1, far: 50 }}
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
                  <Suspense fallback={<SceneLoader label="Loading 3D Cargo Stage" />}>
                    <LogisticsSceneContent
                      mode={mode}
                      activeHotspot={activeHotspot}
                      onSelectHotspot={setActiveHotspot}
                      reducedMotion={reducedMotion}
                    />
                  </Suspense>
                </Canvas>
              </div>
            </WebGLGuard>
          }
        />
      </div>

      {/* Bottom Legend */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-t border-gold/20 bg-deep/90 px-4 py-2.5 text-xs text-ivory/85 backdrop-blur-md">
        <span>
          {activeHotspot ? (
            <>
              <strong className="text-gold">{activeHotspot.label}:</strong>{' '}
              {activeHotspot.detail}
            </>
          ) : (
            'Click any inspection marker on the 3D cargo stack'
          )}
        </span>
        <span className="text-[11px] text-silver">Drag to orbit · Scroll safe</span>
      </div>
    </div>
  );
}

export default ContainerLogistics3D;
