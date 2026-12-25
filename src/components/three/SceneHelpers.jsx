import React, { useEffect, useState } from 'react';
import { Html, useProgress } from '@react-three/drei';

/**
 * Detects mobile/coarse-pointer devices to cap Three.js Canvas DPR for smooth 30-60fps.
 */
export function useIsMobileDevice() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const checkMobile = () => {
      const uaMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const narrowViewport = window.innerWidth < 768;
      setIsMobile(uaMobile || narrowViewport);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

/**
 * Architectural Suspense loading indicator rendered inside @react-three/fiber Canvas.
 */
export function SceneLoader({ label = 'Initializing 3D Scene' }) {
  const { progress } = useProgress();
  const displayProgress = Number.isFinite(progress) && progress > 0 ? `${progress.toFixed(0)}%` : '';

  return (
    <Html center zIndexRange={[30, 0]}>
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-2.5 rounded-xl border border-[#C9A44C]/40 bg-[#0B281F]/90 px-4 py-3 text-center shadow-2xl backdrop-blur-md"
      >
        <div className="relative h-7 w-7">
          <span className="absolute inset-0 rounded-full border-2 border-[#C9A44C]/25" />
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#D9B45C]" />
        </div>
        <span className="whitespace-nowrap font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#F5F3ED]">
          {label} {displayProgress}
        </span>
      </div>
    </Html>
  );
}
