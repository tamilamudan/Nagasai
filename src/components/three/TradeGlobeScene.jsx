import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { Compass, RotateCcw, Pause, Play } from 'lucide-react';
import {
  GLOBE_RADIUS,
  getNormalizedTradeMarkets,
  latLngToVector3,
} from './geoData';
import {
  AmbientTradeDust,
  ArchitecturalEarth,
  SalemBeacon,
  TradeArc,
  usePrefersReducedMotion,
} from './GlobeCore';
import { SceneLoader, useIsMobileDevice } from './SceneHelpers';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';
import { GlobeFallback } from './GlobeFallback';

const CAMERA_DISTANCE = 5.25;
const UP_AXIS = new THREE.Vector3(0, 1, 0);

const CAMERA_PRESETS = [
  { id: 'salem', label: 'Salem Hub', lat: 14, lng: 78.15 },
  { id: 'se-asia', label: 'SE Asia & UAE', lat: 10, lng: 86 },
  { id: 'africa-west', label: 'Africa & Atlantic', lat: 8, lng: 18 },
  { id: 'americas', label: 'North America', lat: 38, lng: -85 },
];

function MarketMarker({
  market,
  isSelected,
  isHovered,
  reducedMotion,
  onHover,
  onUnhover,
  onClick,
}) {
  const ringRef = useRef();
  const tooltipDomRef = useRef();
  const isExport = market.type === 'export';

  const { position, normal, quaternion } = useMemo(() => {
    const pos = latLngToVector3(
      market.displayLat,
      market.displayLng,
      GLOBE_RADIUS * 1.01
    );
    const norm = pos.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(UP_AXIS, norm);
    return { position: pos, normal: norm, quaternion: quat };
  }, [market.displayLat, market.displayLng]);

  const active = isSelected || isHovered;
  const baseColor = isExport ? '#D9B45C' : '#F5F3ED';
  const rimColor = isExport ? '#C9A44C' : '#A9ACAE';

  useFrame(({ clock, camera }) => {
    if (ringRef.current && !reducedMotion) {
      const pulse = active
        ? 1.15 + Math.sin(clock.getElapsedTime() * 3.5) * 0.14
        : 1;
      ringRef.current.scale.set(pulse, pulse, pulse);
    }

    // Smoothly hide tooltip if marker rotates onto the far hemisphere
    if (tooltipDomRef.current) {
      const camDir = camera.position.clone().normalize();
      const facingFront = normal.dot(camDir) > 0.08;
      tooltipDomRef.current.style.opacity = facingFront ? '1' : '0';
    }
  });

  return (
    <group position={position} quaternion={quaternion}>
      {/* Visible marker core */}
      <mesh position={[0, 0.012, 0]}>
        <sphereGeometry args={[active ? 0.044 : 0.032, 16, 16]} />
        <meshBasicMaterial color={active ? '#FFFFFF' : baseColor} />
      </mesh>

      {/* Subtle vertical pin stem for depth */}
      <mesh position={[0, active ? 0.032 : 0.018, 0]}>
        <cylinderGeometry args={[0.004, 0.004, active ? 0.048 : 0.024, 8]} />
        <meshBasicMaterial color={rimColor} transparent opacity={0.78} />
      </mesh>

      {/* Outer metallic ring */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
      >
        <ringGeometry args={[active ? 0.056 : 0.042, active ? 0.084 : 0.058, 28]} />
        <meshBasicMaterial
          color={rimColor}
          side={THREE.DoubleSide}
          transparent
          opacity={active ? 0.95 : 0.72}
        />
      </mesh>

      {/* Forgiving invisible pointer hit sphere */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(market);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onUnhover(market);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onClick(market);
        }}
      >
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Floating HTML Tooltip on hover or selection */}
      {active && (
        <Html
          position={[0, 0.14, 0]}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            ref={tooltipDomRef}
            className="min-w-[170px] max-w-[230px] rounded-lg border border-[#C9A44C]/45 bg-[#0B281F]/95 px-3 py-2 text-left shadow-2xl backdrop-blur-md transition-opacity duration-200"
          >
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: isExport ? '#D9B45C' : '#F5F3ED' }}
              />
              <span className="font-sans text-xs font-semibold tracking-wide text-[#F5F3ED]">
                {market.name}
              </span>
            </div>
            <p className="mt-1 font-sans text-[10px] uppercase tracking-wider text-[#C9A44C]">
              {isExport ? 'Export Market' : 'Import Sourcing'}
            </p>
            <p className="mt-0.5 font-sans text-[11px] text-[#A9ACAE]">
              {market.focus}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

function CameraFocusController({
  focusTarget,
  presetTrigger,
  controlsRef,
  isInteracting,
  hoveredId,
}) {
  const { camera } = useThree();
  const targetVecRef = useRef(null);

  useEffect(() => {
    const activePoint = presetTrigger?.coords || focusTarget;
    if (!activePoint || isInteracting || hoveredId) return;
    const dir = latLngToVector3(activePoint.lat, activePoint.lng, 1).normalize();
    dir.y = Math.min(0.85, dir.y + 0.14);
    dir.normalize().multiplyScalar(CAMERA_DISTANCE);
    targetVecRef.current = dir;
  }, [focusTarget, presetTrigger, isInteracting, hoveredId]);

  useFrame((_, delta) => {
    if (!targetVecRef.current || isInteracting) return;

    const currentDir = camera.position.clone().normalize();
    const targetDir = targetVecRef.current.clone().normalize();

    if (currentDir.distanceTo(targetDir) < 0.015) {
      targetVecRef.current = null;
      return;
    }

    const alpha = Math.min(1, delta * 4.0);
    currentDir.lerp(targetDir, alpha).normalize().multiplyScalar(CAMERA_DISTANCE);
    camera.position.copy(currentDir);
    if (controlsRef.current) {
      controlsRef.current.update();
    }
  });

  return null;
}

function TradeGlobeContent({
  selectedMarket,
  onSelectMarket,
  activeFilter,
  reducedMotion,
  autoRotate,
  presetTrigger,
}) {
  const controlsRef = useRef();
  const [hoveredId, setHoveredId] = useState(null);
  const [isInteracting, setIsInteracting] = useState(false);

  const showExports = activeFilter === 'all' || activeFilter === 'export';
  const showImports = activeFilter === 'all' || activeFilter === 'import';

  const { origin, exportMarkets, importSourcing } = useMemo(
    () => getNormalizedTradeMarkets(activeFilter),
    [activeFilter]
  );

  const selectedId =
    typeof selectedMarket === 'string' ? selectedMarket : selectedMarket?.id;

  const allMarkets = useMemo(
    () => [...exportMarkets, ...importSourcing],
    [exportMarkets, importSourcing]
  );

  const focusTarget = useMemo(() => {
    if (!selectedId) return null;
    return allMarkets.find((m) => m.id === selectedId) || null;
  }, [allMarkets, selectedId]);

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.cursor = 'auto';
      }
    };
  }, []);

  const handleHover = (market) => {
    setHoveredId(market.id);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'pointer';
    }
    if (onSelectMarket) {
      onSelectMarket(market);
    }
  };

  const handleUnhover = () => {
    setHoveredId(null);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'auto';
    }
  };

  const handleClick = (market) => {
    if (onSelectMarket) {
      onSelectMarket(market);
    }
  };

  return (
    <>
      <ambientLight intensity={0.85} color="#DCEAE3" />
      <directionalLight position={[5, 4, 5]} intensity={1.4} color="#FFE8B3" />
      <directionalLight
        position={[-5, -2.5, -4]}
        intensity={0.95}
        color="#1D785B"
      />
      <pointLight position={[0, 3, 4]} intensity={0.65} color="#D9B45C" />

      <AmbientTradeDust count={70} minRadius={2.6} maxRadius={4.1} reducedMotion={reducedMotion} />

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.64}
        autoRotate={autoRotate && !isInteracting && !hoveredId && !reducedMotion}
        autoRotateSpeed={0.42}
        onStart={() => setIsInteracting(true)}
        onEnd={() => setIsInteracting(false)}
      />

      <CameraFocusController
        focusTarget={focusTarget}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        isInteracting={isInteracting}
        hoveredId={hoveredId}
      />

      <group>
        <ArchitecturalEarth radius={GLOBE_RADIUS} />

        {/* Subtle outer orbital telemetry ring */}
        <mesh rotation={[Math.PI / 2 - 0.18, 0.1, 0]}>
          <torusGeometry args={[GLOBE_RADIUS * 1.24, 0.0022, 8, 128]} />
          <meshBasicMaterial color="#C9A44C" transparent opacity={0.18} />
        </mesh>

        {/* Salem, Tamil Nadu, India Origin Hub */}
        <SalemBeacon
          lat={origin.lat}
          lng={origin.lng}
          radius={GLOBE_RADIUS}
          scale={1.18}
          reducedMotion={reducedMotion}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId(origin.id);
            if (typeof document !== 'undefined') {
              document.body.style.cursor = 'pointer';
            }
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredId(null);
            if (typeof document !== 'undefined') {
              document.body.style.cursor = 'auto';
            }
          }}
        >
          {hoveredId === origin.id && (
            <Html
              position={[0, 0.14, 0]}
              center
              zIndexRange={[20, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <div className="min-w-[180px] rounded-lg border border-[#D9B45C]/60 bg-[#0B281F]/95 px-3 py-2 text-left shadow-2xl backdrop-blur-md">
                <div className="flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#D9B45C]" />
                  <span className="font-sans text-xs font-semibold text-[#F5F3ED]">
                    {origin.name}
                  </span>
                </div>
                <p className="mt-1 font-sans text-[10px] uppercase tracking-wider text-[#D9B45C]">
                  {origin.role}
                </p>
              </div>
            </Html>
          )}
        </SalemBeacon>

        {/* Export Markets (6) */}
        {showExports &&
          exportMarkets.map((market, index) => {
            const isHighlighted =
              selectedId === market.id || hoveredId === market.id;
            const hasSelection = Boolean(selectedId || hoveredId);
            return (
              <React.Fragment key={market.id}>
                <TradeArc
                  from={origin}
                  to={{ lat: market.displayLat, lng: market.displayLng }}
                  radius={GLOBE_RADIUS}
                  variant="export"
                  highlighted={isHighlighted}
                  dimmed={hasSelection && !isHighlighted}
                  pulseOffset={index * 0.15}
                  pulseSpeed={0.23}
                  reducedMotion={reducedMotion}
                />
                <MarketMarker
                  market={market}
                  isSelected={selectedId === market.id}
                  isHovered={hoveredId === market.id}
                  reducedMotion={reducedMotion}
                  onHover={handleHover}
                  onUnhover={handleUnhover}
                  onClick={handleClick}
                />
              </React.Fragment>
            );
          })}

        {/* Import Sourcing Markets (5) */}
        {showImports &&
          importSourcing.map((market, index) => {
            const isHighlighted =
              selectedId === market.id || hoveredId === market.id;
            const hasSelection = Boolean(selectedId || hoveredId);
            return (
              <React.Fragment key={market.id}>
                <TradeArc
                  from={{ lat: market.displayLat, lng: market.displayLng }}
                  to={origin}
                  radius={GLOBE_RADIUS}
                  variant="import"
                  highlighted={isHighlighted}
                  dimmed={hasSelection && !isHighlighted}
                  pulseOffset={0.1 + index * 0.17}
                  pulseSpeed={0.19}
                  reducedMotion={reducedMotion}
                />
                <MarketMarker
                  market={market}
                  isSelected={selectedId === market.id}
                  isHovered={hoveredId === market.id}
                  reducedMotion={reducedMotion}
                  onHover={handleHover}
                  onUnhover={handleUnhover}
                  onClick={handleClick}
                />
              </React.Fragment>
            );
          })}
      </group>
    </>
  );
}

function TradeCanvasWrapper({
  selectedMarket,
  onSelectMarket,
  activeFilter,
  autoRotate,
  presetTrigger,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  const initialCameraPos = useMemo(() => {
    const { origin } = getNormalizedTradeMarkets('all');
    const vec = latLngToVector3(origin.lat + 8, origin.lng, 1)
      .normalize()
      .multiplyScalar(CAMERA_DISTANCE);
    return [vec.x, vec.y, vec.z];
  }, []);

  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.75]}
      performance={{ min: 0.5 }}
      camera={{ position: initialCameraPos, fov: 40, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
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
      <Suspense fallback={<SceneLoader label="Loading Global Trade Network" />}>
        <TradeGlobeContent
          selectedMarket={selectedMarket}
          onSelectMarket={onSelectMarket}
          activeFilter={activeFilter}
          reducedMotion={reducedMotion}
          autoRotate={autoRotate}
          presetTrigger={presetTrigger}
        />
      </Suspense>
    </Canvas>
  );
}

/**
 * Interactive 3D globe for the Global Trade page.
 * Displays Salem Origin Hub, Export Markets (Gold), and Import Sourcing (Silver/Ivory)
 * with OrbitControls, camera region presets, market tooltips, corridor filtering, and WebGL SVG fallback.
 */
export function TradeGlobeScene({
  selectedMarket = null,
  onSelectMarket,
  activeFilter = 'all',
  className = '',
}) {
  const [autoRotate, setAutoRotate] = useState(true);
  const [presetTrigger, setPresetTrigger] = useState(null);

  const showExports = activeFilter === 'all' || activeFilter === 'export';
  const showImports = activeFilter === 'all' || activeFilter === 'import';

  const { exportMarkets, importSourcing } = useMemo(
    () => getNormalizedTradeMarkets(activeFilter),
    [activeFilter]
  );

  const accessibleMarkets = useMemo(() => {
    const items = [];
    if (showExports) items.push(...exportMarkets);
    if (showImports) items.push(...importSourcing);
    return items;
  }, [showExports, showImports, exportMarkets, importSourcing]);

  const handlePresetClick = (preset) => {
    if (onSelectMarket) {
      onSelectMarket(null);
    }
    setPresetTrigger({
      id: preset.id,
      coords: { lat: preset.lat, lng: preset.lng },
      seq: Date.now(),
    });
  };

  return (
    <WebGLGuard
      className={`w-full h-full min-h-[380px] sm:min-h-[460px] lg:min-h-[540px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#0B281F] via-[#0E3127] to-[#081F18] ${className}`}
      fallback={
        <GlobeFallback
          variant="trade"
          interactive
          selectedMarket={selectedMarket}
          onSelectMarket={onSelectMarket}
          activeFilter={activeFilter}
        />
      }
    >
      <div
        className="absolute inset-0"
        role="region"
        aria-label="Interactive 3D Global Trade Globe"
      >
        <TradeCanvasWrapper
          selectedMarket={selectedMarket}
          onSelectMarket={onSelectMarket}
          activeFilter={activeFilter}
          autoRotate={autoRotate}
          presetTrigger={presetTrigger}
        />

        {/* Top 3D Camera Region Presets & Orbit Toggle */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-[#C9A44C]/25 bg-[#0B281F]/80 p-1.5 backdrop-blur-md">
            <span className="hidden sm:inline-flex items-center gap-1 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A44C]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              View
            </span>
            {CAMERA_PRESETS.map((preset) => {
              const isPresetActive =
                !selectedMarket && presetTrigger?.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] ${
                    isPresetActive
                      ? 'bg-[#C9A44C] text-[#0B281F] font-semibold'
                      : 'text-[#F5F3ED]/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            {selectedMarket && (
              <button
                type="button"
                onClick={() => handlePresetClick(CAMERA_PRESETS[0])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A44C]/30 bg-[#0B281F]/85 px-3 py-1.5 text-[11px] font-medium text-[#F5F3ED] backdrop-blur-md transition-colors hover:border-[#C9A44C] hover:text-[#D9B45C]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              aria-pressed={autoRotate}
              aria-label={autoRotate ? 'Pause globe rotation' : 'Resume globe rotation'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A44C]/30 bg-[#0B281F]/85 px-3 py-1.5 text-[11px] font-medium text-[#F5F3ED] backdrop-blur-md transition-colors hover:border-[#C9A44C] hover:text-[#D9B45C]"
            >
              {autoRotate ? (
                <>
                  <Pause className="h-3 w-3 text-[#C9A44C]" aria-hidden="true" />
                  <span className="hidden sm:inline">Orbit</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-[#C9A44C]" aria-hidden="true" />
                  <span className="hidden sm:inline">Paused</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Keyboard-accessible market jump controls for screen readers & keyboard navigation */}
        <div className="sr-only" aria-label="Select a trade market on the globe">
          {accessibleMarkets.map((market) => (
            <button
              key={`sr-${market.id}`}
              type="button"
              onClick={() => onSelectMarket && onSelectMarket(market)}
            >
              {market.name} ({market.type === 'export' ? 'Export Market' : 'Import Sourcing'}): {market.focus}
            </button>
          ))}
        </div>

        {/* Architectural Legend Overlay */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C9A44C]/25 bg-[#0B281F]/85 px-4 py-2.5 text-xs text-[#F5F3ED] backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#D9B45C] opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full border border-[#F5F3ED] bg-[#D9B45C]" />
              </span>
              <span className="font-medium text-[#F5F3ED]">
                Salem, India (Origin Hub)
              </span>
            </span>

            {showExports && (
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-4 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#D9B45C]" />
                <span className="text-[#F5F3ED]/90">Export Markets (6)</span>
              </span>
            )}

            {showImports && (
              <span className="flex items-center gap-2">
                <span className="inline-block w-4 border-t-2 border-dashed border-[#A9ACAE]" />
                <span className="text-[#A9ACAE]">Import Sourcing (5)</span>
              </span>
            )}
          </div>

          <span className="hidden sm:inline text-[11px] tracking-wide text-[#A9ACAE]">
            Drag to rotate · Hover or click marker to inspect
          </span>
        </div>
      </div>
    </WebGLGuard>
  );
}

export default TradeGlobeScene;
