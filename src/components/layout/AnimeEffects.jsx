import { useEffect, useRef, useState } from 'react';
import anime from 'animejs/lib/anime.es.js';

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
            duration: 1350,
            delay: 180,
            easing: 'cubicBezier(0.16, 1, 0.3, 1)',
          });
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -120px 0px' }
    );

    observer.observe(svg);

    return () => {
      observer.disconnect();
      if (anim) anim.pause();
    };
  }, []);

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

    items.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = `translateY(${distance}px)`;
      el.style.willChange = 'transform, opacity';
    });

    let anim;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          anim = anime({
            targets: items,
            translateY: [distance, 0],
            scale: [0.96, 1],
            opacity: [0, 1],
            duration: 1150,
            delay: anime.stagger(staggerMs + 35, { start: 180 }),
            easing: 'cubicBezier(0.16, 1, 0.3, 1)',
            complete: () => {
              items.forEach((el) => {
                el.style.willChange = 'auto';
              });
            },
          });
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -120px 0px' }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      if (anim) anim.pause();
    };
  }, [staggerMs, distance]);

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
  const rectRef = useRef(null);

  const handleMouseEnter = () => {
    if (prefersReducedMotion() || !ref.current) return;
    rectRef.current = ref.current.getBoundingClientRect();
  };

  const handleMouseMove = (e) => {
    if (prefersReducedMotion() || !ref.current) return;
    const rect = rectRef.current || ref.current.getBoundingClientRect();
    rectRef.current = rect;
    if (!rect.width || !rect.height) return;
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
    rectRef.current = null;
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
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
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
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );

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

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVisibility = () => setTabVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVisibility, { passive: true });
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const repeated = [...items, ...items];

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden whitespace-nowrap select-none ${className}`}
      aria-hidden="true"
    >
      <div
        style={{ animationPlayState: inView && tabVisible ? 'running' : 'paused' }}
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
