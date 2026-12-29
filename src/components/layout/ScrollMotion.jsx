import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767.98px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mql = window.matchMedia('(max-width: 767.98px)');
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export const MOBILE_REVEAL_VIEWPORT = {
  once: true,
  amount: 'some',
  margin: '0px 0px -20% 0px',
};

export function useMobileRevealConfig() {
  const isMobile = useIsMobileViewport();
  const shouldReduceMotion = useReducedMotion();

  return {
    isMobile,
    shouldReduceMotion,
    viewport: MOBILE_REVEAL_VIEWPORT,
    delay: 0.15,
    delayMs: 150,
    duration: 0.6,
    durationMs: 600,
    y: 24,
    stagger: 0.1,
    staggerMs: 100,
    ease: [0, 0, 0.2, 1],
    cssEase: 'easeOutQuad',
    rootMargin: '0px 0px -20% 0px',
  };
}

/**
 * Refined top scroll progress hairline synchronized with vertical scroll.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (shouldReduceMotion || isMobile) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-forest via-gold to-metallic pointer-events-none"
    />
  );
}

/**
 * Floating dark-green back-to-top button appearing after scrolling down.
 */
export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={handleClick}
          aria-label="Back to top of page"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mob-hide-btt fixed bottom-[4.25rem] right-4 lg:bottom-[4.75rem] lg:right-6 z-40 inline-flex h-11 w-11 lg:h-12 lg:w-12 items-center justify-center rounded-full bg-deep text-ivory border border-gold/30 shadow-card-overlap transition-colors duration-200 hover:bg-forest hover:text-metallic focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/**
 * Scroll-linked vertical parallax & subtle Ken Burns depth layer for banners and feature images.
 */
export function ParallaxMedia({
  src,
  alt,
  className = '',
  imgClassName = '',
  speed = 48,
  eager = false,
  kenBurns = true,
}) {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const disableMotion = shouldReduceMotion || isMobile;
  const isInView = useInView(containerRef, { margin: '100px 0px' });
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(
    useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 }),
    [0, 1],
    [-speed, speed]
  );
  const scale = useTransform(
    useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 }),
    [0, 0.5, 1],
    [1.15, 1.1, 1.05]
  );

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden ${className}`}
    >
      <motion.div
        style={disableMotion ? undefined : { y, scale }}
        className="h-full w-full transform-gpu"
      >
        <img
          src={src}
          alt={alt}
          width={800}
          height={600}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          style={
            kenBurns && !disableMotion
              ? { animationPlayState: isInView ? 'running' : 'paused' }
              : undefined
          }
          className={`h-full w-full object-cover transform-gpu ${
            kenBurns && !disableMotion ? 'animate-banner-kenburns' : ''
          } ${imgClassName}`}
        />
      </motion.div>
    </div>
  );
}

/**
 * Scroll-scrubbed depth wrapper that smoothly lifts and scales content with scroll progress.
 */
export function ScrollScale3D({ children, className = '' }) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.45,
  });

  const scale = useTransform(smoothProgress, [0, 0.32, 0.8, 1], [0.96, 1, 1, 0.985]);
  const y = useTransform(smoothProgress, [0, 0.35, 0.85, 1], [24, 0, 0, -14]);

  if (shouldReduceMotion || isMobile) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{ scale, y, transformOrigin: '50% 50%' }}
        className="h-full transform-gpu"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * GPU-accelerated CSS 3D perspective reveal on scroll (rotateX + translateZ depth).
 */
export function PerspectiveReveal3D({
  children,
  className = '',
  delay = 0,
  rotateX = 12,
  y = 22,
  margin = '0px 0px -40px 0px',
}) {
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();

  if (shouldReduceMotion || isMobile) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1200px' }} className={className}>
      <motion.div
        initial={{ opacity: 0, rotateX, y, scale: 0.97 }}
        whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 'some', margin }}
        transition={{
          duration: 0.62,
          delay: 0.04 + delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ transformOrigin: '50% 100%', transformStyle: 'preserve-3d' }}
        className="h-full transform-gpu"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Tactile 3D tilt container with direct GPU DOM transforms (zero React re-renders on hover).
 */
export function InteractiveTilt3D({ children, className = '', maxTilt = 5.5 }) {
  const ref = useRef(null);
  const cardRef = useRef(null);
  const sheenRef = useRef(null);
  const rafRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const disableTilt = shouldReduceMotion || isMobile;

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMove = (e) => {
    if (disableTilt || !ref.current || !cardRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      if (!ref.current || !cardRef.current) return;
      const rect = ref.current.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;

      cardRef.current.style.transition = 'transform 90ms ease-out';
      cardRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
      if (sheenRef.current) {
        sheenRef.current.style.opacity = '1';
        sheenRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(227, 195, 108, 0.2), transparent 56%)`;
      }
    });
  };

  const handleLeave = () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)';
      cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={disableTilt ? undefined : { perspective: '1100px' }}
      className={className}
    >
      <div
        ref={cardRef}
        style={
          disableTilt
            ? undefined
            : {
                transformStyle: 'preserve-3d',
                transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
        }
        className="relative h-full w-full transform-gpu rounded-2xl overflow-hidden"
      >
        {children}
        {!disableTilt && (
          <div
            ref={sheenRef}
            aria-hidden="true"
            style={{
              opacity: 0,
              transition: 'opacity 260ms ease',
            }}
            className="pointer-events-none absolute inset-0 z-20"
          />
        )}
      </div>
    </div>
  );
}

/**
 * Staggered scroll-reveal container for clean typographic lists and minimal card rows.
 */
export function StaggerGroup({
  children,
  className = '',
  stagger = 0.07,
  delayChildren = 0.05,
  margin = '0px 0px -40px 0px',
  ...rest
}) {
  const { isMobile, shouldReduceMotion, viewport, delay: mobileDelay, stagger: mobileStagger } =
    useMobileRevealConfig();

  if (shouldReduceMotion) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={isMobile ? viewport : { once: true, amount: 'some', margin }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: isMobile ? mobileStagger : stagger,
            delayChildren: isMobile ? mobileDelay : delayChildren,
          },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '', y = 26, rotateX = 8 }) {
  const { isMobile, shouldReduceMotion, duration: mobileDuration, y: mobileY, ease: mobileEase } =
    useMobileRevealConfig();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  if (isMobile) {
    return (
      <motion.div
        variants={{
          hidden: { opacity: 0, y: mobileY },
          visible: {
            opacity: 1,
            y: 0,
            transition: {
              duration: mobileDuration,
              ease: mobileEase,
            },
          },
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      style={{ perspective: '900px', transformStyle: 'preserve-3d' }}
      variants={{
        hidden: { opacity: 0, y, rotateX, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          transition: {
            duration: 1.0,
            ease: [0.16, 1, 0.3, 1],
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
