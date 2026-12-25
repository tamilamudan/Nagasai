import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

/**
 * 3D perspective hover tilt wrapper with pointer-tracking specular metallic glare.
 * Automatically disables tilt and glare on touch devices and when reduced motion is enabled.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 5.5,
  perspective = 1100,
  scale = 1.014,
  glare = true,
  glareColor = 'rgba(217, 180, 92, 0.18)',
  ...rest
}) {
  const cardRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(50);
  const rawGlareOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24, mass: 0.5 });
  const cardScale = useSpring(rawScale, { stiffness: 240, damping: 26, mass: 0.5 });
  const glareX = useSpring(rawGlareX, { stiffness: 260, damping: 28 });
  const glareY = useSpring(rawGlareY, { stiffness: 260, damping: 28 });
  const glareOpacity = useSpring(rawGlareOpacity, { stiffness: 220, damping: 26 });

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, ${glareColor} 0%, transparent 62%)`;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updateHoverSupport = () => setCanHover(mediaQuery.matches);
    updateHoverSupport();

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', updateHoverSupport);
      return () => mediaQuery.removeEventListener('change', updateHoverSupport);
    }
    mediaQuery.addListener(updateHoverSupport);
    return () => mediaQuery.removeListener(updateHoverSupport);
  }, []);

  const isTiltEnabled = canHover && !shouldReduceMotion;

  const handleMouseMove = (event) => {
    if (!isTiltEnabled || !cardRef.current) {
      return;
    }

    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;

    rawRotateX.set(-(relY - 0.5) * maxTilt * 2);
    rawRotateY.set((relX - 0.5) * maxTilt * 2);
    rawScale.set(scale);
    rawGlareX.set(relX * 100);
    rawGlareY.set(relY * 100);
    rawGlareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawScale.set(1);
    rawGlareOpacity.set(0);
  };

  if (!isTiltEnabled) {
    return (
      <div ref={cardRef} className={className} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformPerspective: perspective,
        rotateX,
        rotateY,
        scale: cardScale,
        transformStyle: 'preserve-3d',
      }}
      className={`relative ${className}`}
      {...rest}
    >
      {children}
      {glare && (
        <motion.div
          aria-hidden="true"
          style={{
            background: glareBackground,
            opacity: glareOpacity,
          }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
        />
      )}
    </motion.div>
  );
}

export default TiltCard;
