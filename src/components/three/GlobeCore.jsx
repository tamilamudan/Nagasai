import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import {
  GLOBE_RADIUS,
  createTradeArc,
  generateCoastlineSegments,
  generateContinentReliefPoints,
  generateGraticuleSegments,
  latLngToVector3,
} from './geoData';

const UP_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * React hook tracking the user's OS/browser prefers-reduced-motion setting.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mediaQuery.matches);

    const onChange = (event) => setReduced(event.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', onChange);
      return () => mediaQuery.removeEventListener('change', onChange);
    }
    mediaQuery.addListener(onChange);
    return () => mediaQuery.removeListener(onChange);
  }, []);

  return reduced;
}

/**
 * Subtle drifting golden & emerald ambient dust particles in 3D space around scenes.
 */
export function AmbientTradeDust({
  count = 90,
  minRadius = 2.6,
  maxRadius = 4.5,
  reducedMotion = false,
}) {
  const pointsRef = useRef();

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const gold = new THREE.Color('#D9B45C');
    const emerald = new THREE.Color('#2E8B6E');

    for (let i = 0; i < count; i += 1) {
      // Deterministic spherical distribution
      const hashA = ((Math.sin(i * 19.37 + 1.1) + 1) * 0.5);
      const hashB = ((Math.cos(i * 43.17 + 2.3) + 1) * 0.5);
      const hashC = ((Math.sin(i * 71.91 + 0.7) + 1) * 0.5);

      const r = minRadius + hashA * (maxRadius - minRadius);
      const theta = hashB * Math.PI * 2;
      const phi = Math.acos(2 * hashC - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.72;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = i % 3 === 0 ? emerald : gold;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, [count, minRadius, maxRadius]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    pointsRef.current.rotation.y += delta * 0.018;
    pointsRef.current.rotation.x += delta * 0.006;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.024}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.55}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Architectural dark-emerald Earth sphere with subtle specular sheen,
 * graticule wireframe, Fibonacci dot-matrix continent relief,
 * gold coastline contours, equatorial brass ring, and Fresnel rim glow.
 */
export function ArchitecturalEarth({ radius = GLOBE_RADIUS, lightBackdrop = false }) {
  const relief = useMemo(
    () => generateContinentReliefPoints(7200, radius * 1.003),
    [radius]
  );

  const coastlinePositions = useMemo(
    () => generateCoastlineSegments(radius * 1.005, 3.0),
    [radius]
  );

  const graticulePositions = useMemo(
    () => generateGraticuleSegments(radius * 1.001, 30, 30),
    [radius]
  );

  const reliefGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(relief.positions, 3)
    );
    geo.setAttribute('color', new THREE.BufferAttribute(relief.colors, 3));
    return geo;
  }, [relief]);

  const coastlineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(coastlinePositions, 3)
    );
    return geo;
  }, [coastlinePositions]);

  const graticuleGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(graticulePositions, 3)
    );
    return geo;
  }, [graticulePositions]);

  const atmosphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: lightBackdrop ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: {
          uColorEmerald: {
            value: new THREE.Color(lightBackdrop ? '#0E4031' : '#1A614A'),
          },
          uColorGold: { value: new THREE.Color('#C2922E') },
          uOpacityScale: { value: lightBackdrop ? 0.34 : 0.48 },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform vec3 uColorEmerald;
          uniform vec3 uColorGold;
          uniform float uOpacityScale;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float rim = pow(clamp(1.0 - abs(dot(vNormal, vViewDir)), 0.0, 1.0), 3.1);
            vec3 col = mix(uColorEmerald, uColorGold, 0.28);
            gl_FragColor = vec4(col, rim * uOpacityScale);
          }
        `,
      }),
    [lightBackdrop]
  );

  useEffect(() => {
    return () => {
      reliefGeometry.dispose();
      coastlineGeometry.dispose();
      graticuleGeometry.dispose();
      atmosphereMaterial.dispose();
    };
  }, [reliefGeometry, coastlineGeometry, graticuleGeometry, atmosphereMaterial]);

  return (
    <group>
      {/* Ocean core sphere */}
      <mesh>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshStandardMaterial
          color={lightBackdrop ? '#0E4031' : '#062018'}
          emissive={lightBackdrop ? '#07241B' : '#041711'}
          emissiveIntensity={lightBackdrop ? 0.44 : 0.48}
          roughness={lightBackdrop ? 0.36 : 0.46}
          metalness={lightBackdrop ? 0.28 : 0.28}
        />
      </mesh>

      {/* Subtle architectural equatorial brass collar */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 1.008, 0.0028, 8, 128]} />
        <meshBasicMaterial
          color="#C9A44C"
          transparent
          opacity={lightBackdrop ? 0.3 : 0.22}
        />
      </mesh>

      {/* Latitude / longitude architectural graticule */}
      <lineSegments geometry={graticuleGeometry}>
        <lineBasicMaterial
          color="#1D5544"
          transparent
          opacity={0.36}
          depthWrite={false}
        />
      </lineSegments>

      {/* Continental landmass relief point cloud */}
      <points geometry={reliefGeometry}>
        <pointsMaterial
          size={0.029}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.94}
          depthWrite={false}
        />
      </points>

      {/* Crisp gold/emerald continental coastlines */}
      <lineSegments geometry={coastlineGeometry}>
        <lineBasicMaterial
          color={lightBackdrop ? '#E6BF5C' : '#C2922E'}
          transparent
          opacity={lightBackdrop ? 0.66 : 0.52}
          depthWrite={false}
        />
      </lineSegments>

      {/* Subtle Fresnel atmospheric halo */}
      <mesh scale={1.075} material={atmosphereMaterial}>
        <sphereGeometry args={[radius, 48, 48]} />
      </mesh>
    </group>
  );
}

/**
 * Great-circle elevated trade arc with an animated travelling comet-tail light pulse.
 */
export function TradeArc({
  from,
  to,
  radius = GLOBE_RADIUS,
  variant = 'export',
  highlighted = false,
  dimmed = false,
  pulseOffset = 0,
  pulseSpeed = 0.24,
  reducedMotion = false,
}) {
  const leadPulseRef = useRef();
  const trailPulseRef = useRef();
  const tailPulseRef = useRef();

  const { curve, linePoints } = useMemo(() => {
    const arc = createTradeArc(from, to, radius, 56);
    return {
      curve: arc.curve,
      linePoints: arc.points.map((p) => [p.x, p.y, p.z]),
    };
  }, [from.lat, from.lng, to.lat, to.lng, radius]);

  const isExport = variant === 'export';
  const strokeColor = isExport
    ? highlighted
      ? '#F3D684'
      : '#C9A44C'
    : highlighted
    ? '#FFFFFF'
    : '#A9ACAE';

  const baseOpacity = dimmed ? 0.16 : highlighted ? 0.98 : isExport ? 0.68 : 0.52;
  const lineWidth = highlighted ? 2.4 : isExport ? 1.4 : 1.15;

  useFrame(({ clock }) => {
    if (!leadPulseRef.current) return;

    const getWrappedT = (lag) => {
      if (reducedMotion) {
        return Math.max(0.05, Math.min(0.95, (isExport ? 0.55 : 0.45) - lag));
      }
      const rawT = (clock.getElapsedTime() * pulseSpeed + pulseOffset) % 1;
      const directed = isExport ? rawT - lag : 1 - rawT + lag;
      return ((directed % 1) + 1) % 1;
    };

    leadPulseRef.current.position.copy(curve.getPointAt(getWrappedT(0)));
    if (trailPulseRef.current) {
      trailPulseRef.current.position.copy(curve.getPointAt(getWrappedT(0.032)));
    }
    if (tailPulseRef.current) {
      tailPulseRef.current.position.copy(curve.getPointAt(getWrappedT(0.062)));
    }
  });

  const pulseColor = isExport ? '#F3D684' : '#F5F3ED';
  const leadSize = highlighted ? 0.038 : 0.026;

  return (
    <group>
      <Line
        points={linePoints}
        color={strokeColor}
        lineWidth={lineWidth}
        transparent
        opacity={baseOpacity}
        dashed={!isExport}
        dashScale={14}
        dashSize={0.65}
        gapSize={0.45}
      />
      {!dimmed && (
        <>
          <mesh ref={leadPulseRef}>
            <sphereGeometry args={[leadSize, 12, 12]} />
            <meshBasicMaterial
              color={pulseColor}
              transparent
              opacity={highlighted ? 1 : 0.92}
            />
          </mesh>
          <mesh ref={trailPulseRef}>
            <sphereGeometry args={[leadSize * 0.7, 10, 10]} />
            <meshBasicMaterial
              color={pulseColor}
              transparent
              opacity={highlighted ? 0.68 : 0.52}
            />
          </mesh>
          <mesh ref={tailPulseRef}>
            <sphereGeometry args={[leadSize * 0.48, 8, 8]} />
            <meshBasicMaterial
              color={pulseColor}
              transparent
              opacity={highlighted ? 0.38 : 0.25}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * Luminous Luxury Gold origin beacon placed at Salem, Tamil Nadu, India.
 */
export function SalemBeacon({
  lat,
  lng,
  radius = GLOBE_RADIUS,
  scale = 1,
  reducedMotion = false,
  onClick,
  onPointerOver,
  onPointerOut,
  children,
}) {
  const pulseRingRef = useRef();
  const outerRingRef = useRef();

  const { position, quaternion } = useMemo(() => {
    const pos = latLngToVector3(lat, lng, radius * 1.007);
    const normal = pos.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(UP_AXIS, normal);
    return { position: pos, quaternion: quat };
  }, [lat, lng, radius]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    if (pulseRingRef.current) {
      const t = (clock.getElapsedTime() * 0.65) % 1;
      const s = 1 + t * 2.05;
      pulseRingRef.current.scale.set(s, s, s);
      pulseRingRef.current.material.opacity = (1 - t) * 0.78;
    }
    if (outerRingRef.current) {
      const t2 = (clock.getElapsedTime() * 0.65 + 0.5) % 1;
      const s2 = 1 + t2 * 2.05;
      outerRingRef.current.scale.set(s2, s2, s2);
      outerRingRef.current.material.opacity = (1 - t2) * 0.45;
    }
  });

  return (
    <group position={position} quaternion={quaternion} scale={scale}>
      {/* Core luminous gold sphere */}
      <mesh position={[0, 0.015, 0]}>
        <sphereGeometry args={[0.046, 16, 16]} />
        <meshBasicMaterial color="#F3D684" />
      </mesh>

      {/* Subtle gold vertical micro-spire */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.0045, 0.012, 0.1, 8]} />
        <meshBasicMaterial color="#D9B45C" transparent opacity={0.9} />
      </mesh>

      {/* Spire tip diamond */}
      <mesh position={[0, 0.118, 0]}>
        <octahedronGeometry args={[0.016, 0]} />
        <meshBasicMaterial color="#FFF4CC" />
      </mesh>

      {/* Static inner gold collar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[0.055, 0.075, 32]} />
        <meshBasicMaterial
          color="#D9B45C"
          side={THREE.DoubleSide}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Dual expanding radar pulse rings */}
      <mesh
        ref={pulseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
      >
        <ringGeometry args={[0.068, 0.086, 32]} />
        <meshBasicMaterial
          color="#C9A44C"
          side={THREE.DoubleSide}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>

      <mesh
        ref={outerRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
      >
        <ringGeometry args={[0.068, 0.082, 32]} />
        <meshBasicMaterial
          color="#F3D684"
          side={THREE.DoubleSide}
          transparent
          opacity={0.4}
          depthWrite={false}
        />
      </mesh>

      {/* Generous invisible hit sphere for optional interaction */}
      {(onClick || onPointerOver) && (
        <mesh
          onClick={onClick}
          onPointerOver={onPointerOver}
          onPointerOut={onPointerOut}
        >
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {children}
    </group>
  );
}
