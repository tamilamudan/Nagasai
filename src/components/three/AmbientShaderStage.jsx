import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { usePrefersReducedMotion } from './GlobeCore';
import { useIsMobileDevice } from './SceneHelpers';
import { WebGLGuard, useWebGLGuard } from './WebGLGuard';

/**
 * Custom GLSL undulating 3D wave mesh + drifting golden trade particles
 * designed to blend transparently over dark-emerald parallax hero backdrops.
 */
function ShaderWaveField({ pointerRef, reducedMotion }) {
  const meshRef = useRef();
  const pointsRef = useRef();

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        wireframe: true,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uColorGold: { value: new THREE.Color('#E3C36C') },
          uColorJade: { value: new THREE.Color('#2C5F4E') },
        },
        vertexShader: `
          varying vec2 vUv;
          varying float vElevation;
          uniform float uTime;
          uniform vec2 uPointer;

          void main() {
            vUv = uv;
            vec3 pos = position;
            float waveA = sin(pos.x * 1.15 + uTime * 0.75 + uPointer.x * 1.4) * 0.28;
            float waveB = cos(pos.y * 1.45 - uTime * 0.55 + uPointer.y * 1.2) * 0.22;
            float ridge = sin((pos.x + pos.y) * 0.8 + uTime * 0.4) * 0.16;
            pos.z += waveA + waveB + ridge;
            vElevation = pos.z;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          varying float vElevation;
          uniform vec3 uColorGold;
          uniform vec3 uColorJade;

          void main() {
            float mixFactor = clamp((vElevation + 0.45) * 1.1, 0.0, 1.0);
            vec3 color = mix(uColorJade, uColorGold, mixFactor * 0.78);
            float edgeFade = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x)
                           * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
            gl_FragColor = vec4(color, edgeFade * 0.34);
          }
        `,
      }),
    []
  );

  const particleGeometry = useMemo(() => {
    const count = 72;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const rx = ((Math.sin(i * 17.13) + 1) * 0.5 - 0.5) * 10;
      const ry = ((Math.cos(i * 31.71) + 1) * 0.5 - 0.5) * 4.5;
      const rz = ((Math.sin(i * 53.91) + 1) * 0.5 - 0.5) * 2.5;
      positions[i * 3] = rx;
      positions[i * 3 + 1] = ry;
      positions[i * 3 + 2] = rz;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    const meshGeo = meshRef.current?.geometry;
    const ptsMat = pointsRef.current?.material;
    return () => {
      shaderMaterial.dispose();
      particleGeometry.dispose();
      if (meshGeo) meshGeo.dispose();
      if (ptsMat) ptsMat.dispose();
    };
  }, [shaderMaterial, particleGeometry]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    shaderMaterial.uniforms.uTime.value = clock.getElapsedTime();

    if (pointerRef?.current) {
      shaderMaterial.uniforms.uPointer.value.x = THREE.MathUtils.lerp(
        shaderMaterial.uniforms.uPointer.value.x,
        pointerRef.current.x,
        Math.min(1, delta * 3.5)
      );
      shaderMaterial.uniforms.uPointer.value.y = THREE.MathUtils.lerp(
        shaderMaterial.uniforms.uPointer.value.y,
        pointerRef.current.y,
        Math.min(1, delta * 3.5)
      );
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.025;
      if (pointerRef?.current) {
        pointsRef.current.position.x = THREE.MathUtils.lerp(
          pointsRef.current.position.x,
          pointerRef.current.x * 0.3,
          Math.min(1, delta * 2.5)
        );
      }
    }
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        position={[1.1, -0.35, -0.6]}
        rotation={[-0.95, 0.12, -0.22]}
        material={shaderMaterial}
      >
        <planeGeometry args={[11, 6.5, 28, 18]} />
      </mesh>

      <points ref={pointsRef} geometry={particleGeometry}>
        <pointsMaterial
          color="#E3C36C"
          size={0.036}
          sizeAttenuation
          transparent
          opacity={0.58}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function ShaderCanvas({ pointerRef, inView, tabVisible }) {
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();
  const { reportContextLost } = useWebGLGuard();

  return (
    <Canvas
      frameloop={inView && tabVisible && !reducedMotion ? 'always' : 'demand'}
      dpr={isMobile ? 1 : [1, 1.5]}
      performance={{ min: 0.5 }}
      camera={{ position: [0, 0.4, 4.8], fov: 46, near: 0.1, far: 40 }}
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
      <Suspense fallback={null}>
        <ShaderWaveField pointerRef={pointerRef} reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}

/**
 * Seamless transparent 3D WebGL GLSL shader backdrop (pauses cleanly when off-screen).
 */
export function AmbientShaderStage({ pointerRef, className = '' }) {
  const stageRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useEffect(() => {
    if (isMobile) return undefined;
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isMobile]);

  useEffect(() => {
    if (isMobile || typeof document === 'undefined') return undefined;
    const onVisibility = () => setTabVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVisibility, { passive: true });
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isMobile]);

  if (isMobile) {
    return null;
  }

  return (
    <WebGLGuard className={`pointer-events-none ${className}`} fallback={null}>
      <div
        ref={stageRef}
        aria-hidden="true"
        className="mob-hero-shader absolute inset-0 pointer-events-none"
      >
        <ShaderCanvas pointerRef={pointerRef} inView={inView} tabVisible={tabVisible} />
      </div>
    </WebGLGuard>
  );
}

export default AmbientShaderStage;

