import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { usePrefersReducedMotion } from './GlobeCore';
import { useIsMobileDevice } from './SceneHelpers';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';

/**
 * Interactive dual-prism WebGL architectural sculpture symbolizing
 * Nagasai Exim Corp (Est. 2020) and Nagasai Resources India Pvt. Ltd.
 */
function TwinEntitySculpture({ activeEntityId, onSelectEntity, pointerRef, reducedMotion }) {
  const rootRef = useRef();
  const eximRef = useRef();
  const resourcesRef = useRef();
  const outerRingRef = useRef();
  const innerRingRef = useRef();
  const particlesRef = useRef();

  const isExim = activeEntityId === 'nagasai-exim-corp';

  const particleGeo = useMemo(() => {
    const count = 64;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 * 3;
      const radius = 1.65 + ((i * 19) % 10) * 0.14;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = (((i * 23) % 10) - 4.5) * 0.24;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
    };
  }, [particleGeo]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      const targetRotY = isExim ? 0.36 : -0.36;
      const pointerX = pointerRef?.current?.x || 0;
      const pointerY = pointerRef?.current?.y || 0;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY + pointerX * 0.28,
        Math.min(1, delta * 3.5)
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        pointerY * 0.16,
        Math.min(1, delta * 3.5)
      );
    }

    if (eximRef.current) {
      const targetScale = isExim ? 1.16 : 0.86;
      eximRef.current.scale.setScalar(
        THREE.MathUtils.lerp(eximRef.current.scale.x, targetScale, Math.min(1, delta * 4))
      );
      if (!reducedMotion) {
        eximRef.current.rotation.y += delta * 0.38;
        eximRef.current.rotation.z = Math.sin(t * 0.8) * 0.08;
        eximRef.current.position.y = Math.sin(t * 1.1) * 0.08;
      }
    }

    if (resourcesRef.current) {
      const targetScale = !isExim ? 1.16 : 0.86;
      resourcesRef.current.scale.setScalar(
        THREE.MathUtils.lerp(resourcesRef.current.scale.x, targetScale, Math.min(1, delta * 4))
      );
      if (!reducedMotion) {
        resourcesRef.current.rotation.y -= delta * 0.34;
        resourcesRef.current.rotation.z = Math.cos(t * 0.75) * 0.08;
        resourcesRef.current.position.y = Math.cos(t * 1.05) * 0.08;
      }
    }

    if (!reducedMotion) {
      if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.14;
      if (innerRingRef.current) innerRingRef.current.rotation.z -= delta * 0.2;
      if (particlesRef.current) particlesRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={rootRef}>
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.35, 0.22, 0]}>
        <torusGeometry args={[2.15, 0.016, 12, 72]} />
        <meshStandardMaterial
          color="#C49A3A"
          metalness={0.85}
          roughness={0.25}
          emissive="#8E6816"
          emissiveIntensity={0.35}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[-Math.PI / 3.1, -0.3, 0]}>
        <torusGeometry args={[1.65, 0.012, 12, 64]} />
        <meshStandardMaterial
          color="#E3C36C"
          metalness={0.8}
          roughness={0.28}
          transparent
          opacity={0.75}
        />
      </mesh>

      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.01, 0.01, 2.35, 12]} />
        <meshStandardMaterial color="#E3C36C" emissive="#C49A3A" emissiveIntensity={0.45} />
      </mesh>

      {/* Left Core: Nagasai Exim Corp (Est. 2020) */}
      <group
        ref={eximRef}
        position={[-1.18, 0, 0.15]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectEntity?.('nagasai-exim-corp');
        }}
        onPointerOver={() => {
          if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <octahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial
            color={isExim ? '#1F5442' : '#123328'}
            metalness={0.62}
            roughness={0.24}
            emissive={isExim ? '#1A4B3B' : '#081B14'}
            emissiveIntensity={isExim ? 0.5 : 0.2}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.74, 0]} />
          <meshBasicMaterial
            color={isExim ? '#F0D478' : '#7FA092'}
            wireframe
            transparent
            opacity={isExim ? 0.85 : 0.35}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.96, 0.014, 10, 48]} />
          <meshStandardMaterial
            color={isExim ? '#F0D478' : '#5E7C70'}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Right Core: Nagasai Resources India Private Limited */}
      <group
        ref={resourcesRef}
        position={[1.18, 0, -0.15]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectEntity?.('nagasai-resources');
        }}
        onPointerOver={() => {
          if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <icosahedronGeometry args={[0.66, 0]} />
          <meshStandardMaterial
            color={!isExim ? '#25614C' : '#123328'}
            metalness={0.65}
            roughness={0.22}
            emissive={!isExim ? '#1D5440' : '#081B14'}
            emissiveIntensity={!isExim ? 0.55 : 0.2}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.72, 0]} />
          <meshBasicMaterial
            color={!isExim ? '#F0D478' : '#7FA092'}
            wireframe
            transparent
            opacity={!isExim ? 0.9 : 0.35}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2.2, 0.4, 0]}>
          <torusGeometry args={[0.96, 0.014, 10, 48]} />
          <meshStandardMaterial
            color={!isExim ? '#F0D478' : '#5E7C70'}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
      </group>

      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          color="#F0D478"
          size={0.04}
          sizeAttenuation
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/**
 * Interactive WebGL 3D dual-entity stage (pauses automatically when scrolled off-screen).
 */
export function BusinessesTwinMonolith3D({
  activeEntityId,
  onSelectEntity,
  pointerRef,
  className = '',
}) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <WebGLGuard
      className={`h-full w-full ${className}`}
      fallback={
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-deep to-forest/80 rounded-2xl border border-gold/25">
          <div className="text-center space-y-2 px-6">
            <span className="inline-block h-12 w-12 rounded-full border-2 border-metallic/70 bg-forest/70" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-metallic">
              Dual-Entity Architecture
            </p>
          </div>
        </div>
      }
    >
      <div ref={containerRef} className="h-full w-full">
        <Canvas
          frameloop={inView && !reducedMotion ? 'always' : 'demand'}
          dpr={isMobile ? 1 : [1, 1.35]}
          performance={{ min: 0.5 }}
          camera={{ position: [0, 0.25, 5.1], fov: 42, near: 0.1, far: 40 }}
          gl={{
            alpha: true,
            antialias: false,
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
          <ambientLight intensity={0.75} />
          <directionalLight position={[4, 5, 4]} intensity={1.8} color="#FFF3D2" />
          <pointLight position={[-4, -2, 3]} intensity={1.1} color="#2C5F4E" />
          <Suspense fallback={null}>
            <TwinEntitySculpture
              activeEntityId={activeEntityId}
              onSelectEntity={onSelectEntity}
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLGuard>
  );
}

export default BusinessesTwinMonolith3D;

