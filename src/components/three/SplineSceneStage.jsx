import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';

const Spline = lazy(() => import('@splinetool/react-spline'));

const DEFAULT_TIMEOUT_MS = 8000;

function checkSplineCapability(mobileBreakpoint = 768) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const isMobile = window.innerWidth < mobileBreakpoint;
  const isLowEnd =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 2;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { antialias: true }) ||
      canvas.getContext('webgl', { antialias: true });
    return Boolean(!isMobile && !isLowEnd && gl);
  } catch {
    return false;
  }
}

/**
 * Production-ready Spline 3D integration wrapper following spline-3d-integration guidelines:
 * - Lazy loads @splinetool/react-spline
 * - Guards against mobile & low-core GPUs
 * - 8s CDN timeout fallback to custom Three.js / visual fallback
 * - Prevents CLS with explicit container dimensions and contain: strict
 * - Supports runtime control API via onSplineReady and optional pointer interaction
 */
export function SplineSceneStage({
  sceneUrl = '',
  fallback = null,
  fallbackColor = 'transparent',
  mobileBreakpoint = 768,
  interactive = true,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  onSplineReady,
  onMouseDown,
  onMouseHover,
  className = '',
}) {
  const [canLoad, setCanLoad] = useState(false);
  const [splineLoaded, setSplineLoaded] = useState(false);
  const [splineFailed, setSplineFailed] = useState(false);
  const timeoutRef = useRef(null);

  const hasSceneUrl = Boolean(sceneUrl && sceneUrl.trim().length > 0);

  useEffect(() => {
    if (!hasSceneUrl) {
      setCanLoad(false);
      return;
    }
    setCanLoad(checkSplineCapability(mobileBreakpoint));
  }, [hasSceneUrl, mobileBreakpoint]);

  useEffect(() => {
    if (!hasSceneUrl || !canLoad || splineLoaded) return undefined;

    timeoutRef.current = window.setTimeout(() => {
      setSplineFailed(true);
    }, timeoutMs);

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, [hasSceneUrl, canLoad, splineLoaded, timeoutMs]);

  const handleLoad = (splineApp) => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    setSplineLoaded(true);
    if (onSplineReady) {
      onSplineReady(splineApp);
    }
  };

  const shouldRenderSpline = hasSceneUrl && canLoad && !splineFailed;

  if (!shouldRenderSpline) {
    return <div className={`relative w-full h-full ${className}`}>{fallback}</div>;
  }

  return (
    <div
      className={`spline-canvas-container relative w-full h-full overflow-hidden ${className}`}
      style={{ backgroundColor: fallbackColor }}
    >
      {/* Fallback layer underneath — cross-fades cleanly once Spline loads */}
      <div
        className="absolute inset-0 z-0 transition-opacity duration-500"
        style={{
          opacity: splineLoaded ? 0 : 1,
          pointerEvents: splineLoaded ? 'none' : 'auto',
        }}
      >
        {fallback}
      </div>

      {/* Lazy-loaded Spline scene */}
      <Suspense fallback={null}>
        <Spline
          scene={sceneUrl}
          onLoad={handleLoad}
          onMouseDown={onMouseDown}
          onMouseHover={onMouseHover}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 1,
            opacity: splineLoaded ? 1 : 0,
            transition: 'opacity 0.6s ease',
            pointerEvents: interactive ? 'auto' : 'none',
          }}
        />
      </Suspense>
    </div>
  );
}

export default SplineSceneStage;
