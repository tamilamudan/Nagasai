import { useEffect, useRef, useState } from 'react';
import anime from 'animejs/lib/anime.es.js';
import { useMobileRevealConfig } from './ScrollMotion';

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Orchestrated multi-stage Anime.js hero entrance timeline with
 * overlapping offsets, line-masked headline reveals, and custom bezier easing.
 */
export function useAnimeHeroTimeline(containerRef) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    if (prefersReducedMotion()) {
      root.querySelectorAll('[data-hero-anim]').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return undefined;
    }

    const tl = anime.timeline({
      easing: 'cubicBezier(0.22, 1, 0.36, 1)',
    });

    tl.add({
      targets: root.querySelectorAll('[data-hero-line]'),
      scaleX: [0, 1],
      opacity: [0, 1],
      duration: 360,
    })
      .add(
        {
          targets: root.querySelectorAll('[data-hero-eyebrow]'),
          translateY: [12, 0],
          opacity: [0, 1],
          duration: 360,
        },
        '-=240'
      )
      .add(
        {
          targets: root.querySelectorAll('[data-hero-headline-line]'),
          translateY: ['100%', '0%'],
          opacity: [0, 1],
          duration: 480,
          delay: anime.stagger(70),
        },
        '-=240'
      )
      .add(
        {
          targets: root.querySelectorAll('[data-hero-copy]'),
          translateY: [16, 0],
          opacity: [0, 1],
          duration: 420,
        },
        '-=300'
      )
      .add(
        {
          targets: root.querySelectorAll('[data-hero-cta]'),
          translateY: [14, 0],
          scale: [0.96, 1],
          opacity: [0, 1],
          duration: 400,
          delay: anime.stagger(60),
        },
        '-=280'
      )
      .add(
        {
          targets: root.querySelectorAll('[data-hero-bar]'),
          translateY: [10, 0],
          opacity: [0, 1],
          duration: 360,
        },
        '-=260'
      );

    // Subtle continuous float on the scroll indicator arrow
    const scrollArrow = root.querySelector('[data-hero-scroll-arrow]');
    let arrowAnim;
    if (scrollArrow) {
      arrowAnim = anime({
        targets: scrollArrow,
        translateY: [0, 6],
        duration: 1300,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
        delay: 1100,
      });
    }

    return () => {
      tl.pause();
      if (arrowAnim) arrowAnim.pause();
    };
  }, [containerRef]);
}

/**
 * Scroll-triggered SVG hairline divider that draws itself smoothly with Anime.js.
 */
export function AnimeDrawRule({ className = 'w-20 h-[2px]', color = '#C49A3A' }) {
  const ref = useRef(null);
  const mobileConfig = useMobileRevealConfig();

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return undefined;
    const path = svg.querySelector('path');
    if (!path) return undefined;

    if (prefersReducedMotion()) {
      path.style.strokeDashoffset = '0';
      return undefined;
    }

    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;

    let anim;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          anim = anime({
            targets: path,
            strokeDashoffset: [length, 0],
            duration: mobileConfig.isMobile ? mobileConfig.durationMs : 1350,
            delay: mobileConfig.isMobile ? mobileConfig.delayMs : 180,
            easing: mobileConfig.isMobile ? mobileConfig.cssEase : 'cubicBezier(0.16, 1, 0.3, 1)',
          });
          observer.disconnect();
        }
      },
      {
        threshold: mobileConfig.isMobile ? 0 : 0.15,
        rootMargin: mobileConfig.isMobile ? mobileConfig.rootMargin : '0px 0px -120px 0px',
      }
    );

    observer.observe(svg);

    return () => {
      observer.disconnect();
      if (anim) anim.pause();
    };
  }, [mobileConfig.isMobile, mobileConfig.durationMs, mobileConfig.delayMs, mobileConfig.cssEase, mobileConfig.rootMargin]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 120 4"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0 2H120"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Staggered scroll-triggered Anime.js reveal for editorial lists, metrics, and card rows.
 */
export function AnimeStagger({
  children,
  className = '',
  staggerMs = 110,
  distance = 28,
}) {
  const ref = useRef(null);
  const mobileConfig = useMobileRevealConfig();

  useEffect(() => {
    const container = ref.current;
    if (!container) return undefined;

    const items = Array.from(container.children);
    if (!items.length) return undefined;

    if (prefersReducedMotion()) {
      items.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return undefined;
    }

    const effectiveDistance = mobileConfig.isMobile ? mobileConfig.y : distance;

    items.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = `translateY(${effectiveDistance}px)`;
      el.style.willChange = 'transform, opacity';
    });

    let anim;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          anim = anime({
            targets: items,
            translateY: [effectiveDistance, 0],
            ...(mobileConfig.isMobile ? {} : { scale: [0.96, 1] }),
            opacity: [0, 1],
            duration: mobileConfig.isMobile ? mobileConfig.durationMs : 1150,
            delay: mobileConfig.isMobile
              ? anime.stagger(mobileConfig.staggerMs, { start: mobileConfig.delayMs })
              : anime.stagger(staggerMs + 35, { start: 180 }),
            easing: mobileConfig.isMobile ? mobileConfig.cssEase : 'cubicBezier(0.16, 1, 0.3, 1)',
            complete: () => {
              items.forEach((el) => {
                el.style.willChange = 'auto';
              });
            },
          });
          observer.disconnect();
        }
      },
      {
        threshold: mobileConfig.isMobile ? 0 : 0.1,
        rootMargin: mobileConfig.isMobile ? mobileConfig.rootMargin : '0px 0px -120px 0px',
      }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      if (anim) anim.pause();
    };
  }, [staggerMs, distance, mobileConfig.isMobile, mobileConfig.y, mobileConfig.durationMs, mobileConfig.staggerMs, mobileConfig.delayMs, mobileConfig.cssEase, mobileConfig.rootMargin]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Tactile spring-powered magnetic wrapper for primary CTAs.
 */
export function AnimeMagnetic({ children, strength = 0.22, className = 'inline-block' }) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (
      prefersReducedMotion() ||
      !ref.current ||
      window.matchMedia('(max-width: 767.98px)').matches
    ) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;

    anime.remove(ref.current);
    anime({
      targets: ref.current,
      translateX: x,
      translateY: y,
      duration: 240,
      easing: 'easeOutQuad',
    });
  };

  const handleMouseLeave = () => {
    if (prefersReducedMotion() || !ref.current) return;
    anime.remove(ref.current);
    anime({
      targets: ref.current,
      translateX: 0,
      translateY: 0,
      duration: 620,
      easing: 'spring(1, 75, 10, 0)',
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Seamless infinite editorial ticker strip (compositor CSS marquee, paused off-screen).
 */
export function AnimeTicker({ items, className = '' }) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '80px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const repeated = [...items, ...items];

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden whitespace-nowrap select-none ${className}`}
      aria-hidden="true"
    >
      <div
        style={{ animationPlayState: inView ? 'running' : 'paused' }}
        className="inline-flex items-center gap-10 animate-ticker-marquee transform-gpu"
      >
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-10 text-xs sm:text-sm font-semibold uppercase tracking-[0.22em]"
          >
            <span>{label}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-metallic/80" />
          </span>
        ))}
      </div>
    </div>
  );
}
