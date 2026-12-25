import React, { Component, createContext, useContext, useEffect, useState } from 'react';

const WebGLGuardContext = createContext({
  reportContextLost: () => {},
});

export function useWebGLGuard() {
  return useContext(WebGLGuardContext);
}

let cachedWebGLSupport = null;

/**
 * Safely detect WebGL availability in the client browser without throwing.
 */
export function isWebGLAvailable() {
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    if (!window.WebGLRenderingContext) {
      cachedWebGLSupport = false;
      return false;
    }
    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2', { antialias: false }) ||
      canvas.getContext('webgl', { antialias: false }) ||
      canvas.getContext('experimental-webgl', { antialias: false });

    cachedWebGLSupport = Boolean(context && typeof context.getParameter === 'function');
    return cachedWebGLSupport;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error handled gracefully by rendering the SVG architectural fallback
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

/**
 * Wraps Three.js / @react-three/fiber Canvas instances.
 * Falls back cleanly to `fallback` when SSR, WebGL is unavailable,
 * a WebGL context is lost, or a rendering error occurs.
 */
export function WebGLGuard({ fallback = null, children, className = '' }) {
  const [supported, setSupported] = useState(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setSupported(isWebGLAvailable());
  }, []);

  // Render fallback during initial mount check or when WebGL is unavailable / lost
  if (supported === null || supported === false || contextLost) {
    return (
      <div className={`relative ${className}`} data-webgl-fallback="true">
        <div className="absolute inset-0">{fallback}</div>
      </div>
    );
  }

  return (
    <WebGLGuardContext.Provider
      value={{
        reportContextLost: () => setContextLost(true),
      }}
    >
      <WebGLErrorBoundary
        fallback={
          <div className={`relative ${className}`} data-webgl-fallback="true">
            <div className="absolute inset-0">{fallback}</div>
          </div>
        }
      >
        <div className={`relative ${className}`}>{children}</div>
      </WebGLErrorBoundary>
    </WebGLGuardContext.Provider>
  );
}

export default WebGLGuard;
