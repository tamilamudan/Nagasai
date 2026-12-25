import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import {
  GLOBE_RADIUS,
  getInitialGlobeRotationY,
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
import { SplineSceneStage } from './SplineSceneStage';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';
import { GlobeFallback } from './GlobeFallback';
import { splineConfig } from '../../data/splineConfig';

/**
 * Minimalist faceted golden/emerald grain-seed particles drifting along
 * slender architectural orbital rings around the globe.
 */
function OrbitalGrainAccents({ radius = GLOBE_RADIUS, reducedMotion = false }) {
  const ringARef = useRef();
  const ringBRef = useRef();
  const ringCRef = useRef();
  const meshARef = useRef();
  const meshBRef = useRef();

  const countA = 24;
  const countB = 18;

  const particlesA = useMemo(() => {
    const items = [];
    for (let i = 0; i < countA; i += 1) {
      const angle = (i / countA) * Math.PI * 2;
      const r = radius * (1.16 + ((i % 3) - 1) * 0.02);
      const yJitter = ((i % 5) - 2) * 0.018;
      items.push({
        angle,
        r,
        yJitter,
        scale: i % 4 === 0 ? 0.038 : 0.025,
        rotOffset: i * 0.7,
      });
    }
    return items;
  }, [radius]);

  const particlesB = useMemo(() => {
    const items = [];
    for (let i = 0; i < countB; i += 1) {
      const angle = (i / countB) * Math.PI * 2;
      const r = radius * (1.23 + ((i % 3) - 1) * 0.02);
      const yJitter = ((i % 4) - 1.5) * 0.02;
      items.push({
        angle,
        r,
        yJitter,
        scale: i % 3 === 0 ? 0.034 : 0.022,
        rotOffset: i * 0.9,
      });
    }
    return items;
  }, [radius]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (meshARef.current) {
      particlesA.forEach((p, idx) => {
        dummy.position.set(
          Math.cos(p.angle) * p.r,
          p.yJitter,
          Math.sin(p.angle) * p.r
        );
        dummy.rotation.set(p.rotOffset, p.angle, Math.PI * 0.28);
        dummy.scale.set(p.scale * 0.58, p.scale * 1.45, p.scale * 0.58);
        dummy.updateMatrix();
        meshARef.current.setMatrixAt(idx, dummy.matrix);
      });
      meshARef.current.instanceMatrix.needsUpdate = true;
    }
    if (meshBRef.current) {
      particlesB.forEach((p, idx) => {
        dummy.position.set(
          Math.cos(p.angle) * p.r,
          p.yJitter,
          Math.sin(p.angle) * p.r
        );
        dummy.rotation.set(p.rotOffset, -p.angle, Math.PI * 0.22);
        dummy.scale.set(p.scale * 0.58, p.scale * 1.45, p.scale * 0.58);
        dummy.updateMatrix();
        meshBRef.current.setMatrixAt(idx, dummy.matrix);
      });
      meshBRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [particlesA, particlesB]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (ringARef.current) {
      ringARef.current.rotation.y += delta * 0.07;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= delta * 0.05;
    }
    if (ringCRef.current) {
      ringCRef.current.rotation.z += delta * 0.028;
    }
  });

  return (
    <group>
      {/* Ring A: Primary warm gold grain orbital ring */}
      <group rotation={[0.36, 0.15, -0.22]}>
        <group ref={ringARef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius * 1.16, 0.0032, 8, 128]} />
            <meshBasicMaterial color="#C9A44C" transparent opacity={0.34} />
          </mesh>
          <instancedMesh ref={meshARef} args={[null, null, countA]}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#D9B45C"
              emissive="#9E7722"
              emissiveIntensity={0.48}
              roughness={0.22}
              metalness={0.85}
            />
          </instancedMesh>
        </group>
      </group>

      {/* Ring B: Secondary emerald & gold orbital ring */}
      <group rotation={[-0.32, 0.45, 0.34]}>
        <group ref={ringBRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius * 1.23, 0.0028, 8, 128]} />
            <meshBasicMaterial color="#1E6B52" transparent opacity={0.3} />
          </mesh>
          <instancedMesh ref={meshBRef} args={[null, null, countB]}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#2E8B6E"
              emissive="#10352B"
              emissiveIntensity={0.45}
              roughness={0.3}
              metalness={0.68}
            />
          </instancedMesh>
        </group>
      </group>

      {/* Ring C: Outer architectural brass astrolabe meridian */}
      <group rotation={[0.18, -0.42, 0.18]}>
        <group ref={ringCRef}>
          <mesh>
            <torusGeometry args={[radius * 1.28, 0.0022, 8, 144]} />
            <meshBasicMaterial color="#C9A44C" transparent opacity={0.24} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function HeroGlobeContent({ reducedMotion, pointerRef, activeCorridor = 'all' }) {
  const stageGroupRef = useRef();
  const globeGroupRef = useRef();
  const { origin, exportMarkets, importSourcing } = useMemo(
    () => getNormalizedTradeMarkets('all'),
    []
  );

  const initialRotY = useMemo(
    () => getInitialGlobeRotationY(origin.lng) - 0.14,
    [origin.lng]
  );

  const destinationMarkers = useMemo(() => {
    const exportsList = exportMarkets.map((m) => ({
      ...m,
      pos: latLngToVector3(m.displayLat, m.displayLng, GLOBE_RADIUS * 1.009),
    }));
    const importsList = importSourcing.map((m) => ({
      ...m,
      pos: latLngToVector3(m.displayLat, m.displayLng, GLOBE_RADIUS * 1.009),
    }));
    return { exports: exportsList, imports: importsList };
  }, [exportMarkets, importSourcing]);

  useFrame((_, delta) => {
    if (globeGroupRef.current && !reducedMotion) {
      globeGroupRef.current.rotation.y += delta * 0.09;
    }

    // Smooth interactive 3D pointer parallax tilt
    if (stageGroupRef.current && !reducedMotion && pointerRef?.current) {
      const targetTiltX = pointerRef.current.y * 0.18;
      const targetTiltY = pointerRef.current.x * 0.22;
      const alpha = Math.min(1, delta * 4.5);
      stageGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        stageGroupRef.current.rotation.x,
        targetTiltX,
        alpha
      );
      stageGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        stageGroupRef.current.rotation.y,
        targetTiltY,
        alpha
      );
    }
  });

  const highlightExports = activeCorridor === 'all' || activeCorridor === 'export';
  const highlightImports = activeCorridor === 'all' || activeCorridor === 'import';

  return (
    <>
      {/* Lighting balanced for light Warm Ivory canvas + Deep Green liquid wave backdrop */}
      <hemisphereLight args={['#F5F3ED', '#0B281F', 0.9]} />
      <ambientLight intensity={0.78} color="#E6EFEA" />
      <directionalLight position={[5, 4, 5]} intensity={1.65} color="#FFF0C4" />
      <directionalLight position={[-5, 1, 3]} intensity={0.95} color="#3A9978" />
      <directionalLight
        position={[-3, -4, -4]}
        intensity={0.85}
        color="#C9A44C"
      />
      <pointLight position={[0, 3.2, 3.2]} intensity={0.68} color="#D9B45C" />

      <AmbientTradeDust count={75} minRadius={2.25} maxRadius={2.85} reducedMotion={reducedMotion} />

      <group ref={stageGroupRef}>
        <group
          ref={globeGroupRef}
          rotation={[0.14, initialRotY, 0.04]}
        >
          <ArchitecturalEarth radius={GLOBE_RADIUS} lightBackdrop />

          {/* Origin beacon: Salem, Tamil Nadu, India */}
          <SalemBeacon
            lat={origin.lat}
            lng={origin.lng}
            radius={GLOBE_RADIUS}
            reducedMotion={reducedMotion}
          />

          {/* Export arcs & markers (Luxury Gold) */}
          {destinationMarkers.exports.map((market, index) => (
            <React.Fragment key={market.id}>
              <TradeArc
                from={origin}
                to={{ lat: market.displayLat, lng: market.displayLng }}
                radius={GLOBE_RADIUS}
                variant="export"
                highlighted={activeCorridor === 'export'}
                dimmed={!highlightExports}
                pulseOffset={index * 0.16}
                pulseSpeed={0.22}
                reducedMotion={reducedMotion}
              />
              <mesh position={market.pos}>
                <sphereGeometry args={[activeCorridor === 'export' ? 0.032 : 0.026, 12, 12]} />
                <meshBasicMaterial
                  color="#D9B45C"
                  transparent
                  opacity={highlightExports ? 1 : 0.25}
                />
              </mesh>
            </React.Fragment>
          ))}

          {/* Import sourcing arcs & markers (Subtle Silver/Gold) */}
          {destinationMarkers.imports.map((market, index) => (
            <React.Fragment key={market.id}>
              <TradeArc
                from={{ lat: market.displayLat, lng: market.displayLng }}
                to={origin}
                radius={GLOBE_RADIUS}
                variant="import"
                highlighted={activeCorridor === 'import'}
                dimmed={!highlightImports}
                pulseOffset={0.08 + index * 0.18}
                pulseSpeed={0.18}
                reducedMotion={reducedMotion}
              />
              <mesh position={market.pos}>
                <sphereGeometry args={[activeCorridor === 'import' ? 0.028 : 0.022, 12, 12]} />
                <meshBasicMaterial
                  color="#F5F3ED"
                  transparent
                  opacity={highlightImports ? 1 : 0.25}
                />
              </mesh>
            </React.Fragment>
          ))}
        </group>

        {/* Orbital geometric grain/seed accents */}
        <OrbitalGrainAccents
          radius={GLOBE_RADIUS}
          reducedMotion={reducedMotion}
        />

        {/* Floating faceted 3D trade crystals orbiting the outer perimeter */}
        <FloatingTradeCrystals radius={GLOBE_RADIUS} reducedMotion={reducedMotion} />
      </group>
    </>
  );
}

function FloatingTradeCrystals({ radius = GLOBE_RADIUS, reducedMotion = false }) {
  const groupRef = useRef();

  const crystals = useMemo(
    () => [
      { id: 'c1', pos: [radius * 1.48, radius * 0.62, -0.35], size: 0.085, gold: true },
      { id: 'c2', pos: [-radius * 1.52, -radius * 0.45, 0.42], size: 0.075, gold: false },
      { id: 'c3', pos: [radius * 1.15, -radius * 0.92, 0.55], size: 0.068, gold: true },
      { id: 'c4', pos: [-radius * 1.22, radius * 0.85, -0.25], size: 0.072, gold: false },
    ],
    [radius]
  );

  useFrame((_, delta) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.055;
    }
  });

  return (
    <group ref={groupRef}>
      {crystals.map((c, idx) => (
        <Float
          key={c.id}
          speed={reducedMotion ? 0 : 1.4 + idx * 0.2}
          rotationIntensity={reducedMotion ? 0 : 0.45}
          floatIntensity={reducedMotion ? 0 : 0.25}
        >
          <group position={c.pos}>
            <mesh>
              <octahedronGeometry args={[c.size, 0]} />
              <meshStandardMaterial
                color={c.gold ? '#D9B45C' : '#1B6B52'}
                emissive={c.gold ? '#8F6D22' : '#0B281F'}
                emissiveIntensity={0.35}
                roughness={0.22}
                metalness={0.85}
              />
            </mesh>
            <mesh scale={1.32}>
              <octahedronGeometry args={[c.size, 0]} />
              <meshBasicMaterial
                color={c.gold ? '#F3D684' : '#3CA37F'}
                wireframe
                transparent
                opacity={0.45}
              />
            </mesh>
          </group>
        </Float>
      ))}
    </group>
  );
}

function HeroCanvasWrapper({ pointerRef, activeCorridor }) {
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.75]}
      performance={{ min: 0.5 }}
      camera={{ position: [0, 0.05, 7.4], fov: 44, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            reportContextLost();
          },
          false
        );
      }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <Suspense fallback={<SceneLoader label="Loading 3D Trade Globe" />}>
        <HeroGlobeContent
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          activeCorridor={activeCorridor}
        />
      </Suspense>
    </Canvas>
  );
}

/**
 * Hero 3D architectural globe scene with pointer parallax, WebGL guard, and SVG fallback.
 */
export function HeroGlobeScene({ className = '', activeCorridor = 'all' }) {
  const pointerRef = useRef({ x: 0, y: 0 });

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  const threeStage = (
    <WebGLGuard
      className={`w-full h-full min-h-[360px] md:min-h-[480px] bg-transparent ${className}`}
      fallback={
        <div className="flex h-full w-full items-center justify-center bg-transparent">
          <GlobeFallback
            variant="hero"
            activeFilter={activeCorridor}
            className="w-full h-full max-h-[480px]"
          />
        </div>
      }
    >
      <div
        className="absolute inset-0"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        role="img"
        aria-label="Interactive 3D architectural globe displaying Nagasai global trade corridors originating from Salem, India"
      >
        <HeroCanvasWrapper
          pointerRef={pointerRef}
          activeCorridor={activeCorridor}
        />
      </div>
    </WebGLGuard>
  );

  return (
    <SplineSceneStage
      sceneUrl={splineConfig.heroSceneUrl}
      fallback={threeStage}
      interactive
      className="min-h-[360px] md:min-h-[480px]"
    />
  );
}

export default HeroGlobeScene;
