import { useId, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const VARIANT_CONTAINER_CLASSES = {
  hero: 'absolute bottom-0 right-0 h-[35%] sm:h-[38%] w-full lg:inset-y-0 lg:h-full lg:w-[62%]',
  header: 'hidden md:block absolute inset-y-0 right-0 md:w-[46%] lg:w-[56%]',
  section: 'absolute inset-0 w-full h-full',
  footer: 'absolute inset-x-0 top-0 h-28 sm:h-36 w-full',
};

/**
 * Layered organic SVG wave backdrop in Cardamom Emerald (#0E4031),
 * Obsidian Jade (#062018), Luminous Jade (#1A614A), and Burnished Brass (#C2922E / #E6BF5C).
 */
export function LiquidWaveBackdrop({ variant = 'hero', className = '' }) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const containerClass = VARIANT_CONTAINER_CLASSES[variant] || VARIANT_CONTAINER_CLASSES.hero;
  const waveRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: waveRef,
    offset: ['start end', 'end start'],
  });
  const headerParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 28]);
  const headerScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.02, 1]);

  if (variant === 'footer') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${containerClass} ${className}`.trim()}
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`footerWaveForest-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0E4031" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#1A614A" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#0E4031" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id={`footerWaveGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C2922E" stopOpacity="0.18" />
              <stop offset="35%" stopColor="#E6BF5C" stopOpacity="0.72" />
              <stop offset="70%" stopColor="#C2922E" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#E6BF5C" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          <path
            d="M0,0 L1440,0 L1440,76 C1220,124 980,22 690,68 C420,112 200,42 0,88 Z"
            fill={`url(#footerWaveForest-${uid})`}
          />
          <path
            d="M0,18 C260,72 520,12 820,58 C1080,98 1280,46 1440,26 L1440,0 L0,0 Z"
            fill="#062018"
            fillOpacity="0.56"
          />
          <path
            d="M0,64 C240,18 520,96 840,48 C1100,10 1280,68 1440,44"
            fill="none"
            stroke={`url(#footerWaveGold-${uid})`}
            strokeWidth="1.6"
          />
          <path
            d="M0,88 C200,42 420,112 690,68 C980,22 1220,124 1440,76"
            fill="none"
            stroke="#C2922E"
            strokeOpacity="0.25"
            strokeWidth="1"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'section') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${containerClass} ${className}`.trim()}
      >
        <svg
          viewBox="0 0 1200 600"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`secWaveA-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0E4031" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#062018" stopOpacity="0.025" />
            </linearGradient>
            <linearGradient id={`secWaveGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C2922E" stopOpacity="0" />
              <stop offset="50%" stopColor="#C2922E" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#E6BF5C" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M780,0 C900,140 720,280 940,430 C1050,505 1140,545 1200,600 L1200,0 Z"
            fill={`url(#secWaveA-${uid})`}
          />
          <path
            d="M0,450 C180,490 320,560 470,600 L0,600 Z"
            fill="#0E4031"
            fillOpacity="0.045"
          />
          <path
            d="M790,0 C910,140 730,280 950,430 C1060,505 1145,545 1200,595"
            fill="none"
            stroke={`url(#secWaveGold-${uid})`}
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'header') {
    return (
      <div
        ref={waveRef}
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${containerClass} ${className}`.trim()}
      >
        <motion.svg
          viewBox="0 0 900 480"
          preserveAspectRatio="xMaxYMid slice"
          style={
            shouldReduceMotion
              ? undefined
              : { y: headerParallaxY, scale: headerScale }
          }
          className="h-full w-full will-change-transform"
        >
          <defs>
            <linearGradient id={`hdrBack-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1A614A" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#062018" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id={`hdrMid-${uid}`} x1="15%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1A614A" stopOpacity="0.62" />
              <stop offset="55%" stopColor="#0E4031" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#062018" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id={`hdrCore-${uid}`} x1="20%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0E4031" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#062018" stopOpacity="0.99" />
            </linearGradient>
            <linearGradient id={`hdrGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6BF5C" stopOpacity="0.18" />
              <stop offset="48%" stopColor="#C2922E" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#E6BF5C" stopOpacity="0.25" />
            </linearGradient>
            <filter id={`hdrShadow-${uid}`} x="-12%" y="-12%" width="124%" height="124%">
              <feDropShadow dx="-10" dy="10" stdDeviation="16" floodColor="#062018" floodOpacity="0.18" />
            </filter>
          </defs>

          <path
            d="M360,-20 C445,95 295,205 420,335 C495,410 590,455 680,500 L920,500 L920,-20 Z"
            fill={`url(#hdrBack-${uid})`}
          />

          <path
            d="M475,-20 C540,90 385,195 495,320 C565,400 665,448 765,500 L920,500 L920,-20 Z"
            fill={`url(#hdrMid-${uid})`}
          />

          <path
            d="M590,-20 C640,105 495,215 605,345 C670,420 755,462 840,500 L920,500 L920,-20 Z"
            fill={`url(#hdrCore-${uid})`}
          />

          <path
            d="M475,-20 C540,90 385,195 495,320 C565,400 665,448 765,500"
            fill="none"
            stroke={`url(#hdrGold-${uid})`}
            strokeWidth="2.1"
          />
          <path
            d="M590,-20 C640,105 495,215 605,345 C670,420 755,462 840,500"
            fill="none"
            stroke="#E6BF5C"
            strokeOpacity="0.38"
            strokeWidth="1.25"
          />
        </motion.svg>
      </div>
    );
  }

  // Default: 'hero'
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${containerClass} ${className}`.trim()}
    >
      <svg
        viewBox="0 0 900 900"
        preserveAspectRatio="xMaxYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`heroBack-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A614A" stopOpacity="0.14" />
            <stop offset="55%" stopColor="#0E4031" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#062018" stopOpacity="0.34" />
          </linearGradient>
          <linearGradient id={`heroMid-${uid}`} x1="10%" y1="0%" x2="95%" y2="100%">
            <stop offset="0%" stopColor="#1A614A" stopOpacity="0.54" />
            <stop offset="50%" stopColor="#0E4031" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#062018" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id={`heroDeep-${uid}`} x1="15%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0E4031" stopOpacity="0.94" />
            <stop offset="60%" stopColor="#062018" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#041711" stopOpacity="1" />
          </linearGradient>
          <linearGradient id={`heroGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6BF5C" stopOpacity="0.2" />
            <stop offset="45%" stopColor="#C2922E" stopOpacity="0.8" />
            <stop offset="80%" stopColor="#E6BF5C" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#C2922E" stopOpacity="0.18" />
          </linearGradient>
          <filter id={`heroWaveShadow-${uid}`} x="-15%" y="-10%" width="130%" height="120%">
            <feDropShadow dx="-14" dy="14" stdDeviation="22" floodColor="#062018" floodOpacity="0.2" />
          </filter>
        </defs>

        <path
          d="M280,-30 C395,120 190,295 315,495 C415,655 245,785 430,930 L930,930 L930,-30 Z"
          fill={`url(#heroBack-${uid})`}
        />

        <path
          d="M395,-30 C495,135 280,315 415,515 C515,665 375,790 540,930 L930,930 L930,-30 Z"
          fill={`url(#heroMid-${uid})`}
        />

        <path
          d="M525,-30 C605,155 410,330 535,530 C625,675 510,805 660,930 L930,930 L930,-30 Z"
          fill={`url(#heroDeep-${uid})`}
        />

        <path
          d="M650,-30 C715,170 555,355 680,560 C755,685 685,815 790,930 L930,930 L930,-30 Z"
          fill="#1A614A"
          fillOpacity="0.46"
        />

        <path
          d="M395,-30 C495,135 280,315 415,515 C515,665 375,790 540,930"
          fill="none"
          stroke={`url(#heroGold-${uid})`}
          strokeWidth="2.3"
        />
        <path
          d="M525,-30 C605,155 410,330 535,530 C625,675 510,805 660,930"
          fill="none"
          stroke="#E6BF5C"
          strokeOpacity="0.48"
          strokeWidth="1.4"
        />
        <path
          d="M280,-30 C395,120 190,295 315,495 C415,655 245,785 430,930"
          fill="none"
          stroke="#C2922E"
          strokeOpacity="0.26"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
}

export default LiquidWaveBackdrop;
