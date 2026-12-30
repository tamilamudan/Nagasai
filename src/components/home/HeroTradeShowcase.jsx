import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  AnimeMagnetic,
  useAnimeHeroTimeline,
} from '../layout';
import { siteInfo } from '../../data/companyData';

const AmbientShaderStage = lazy(() =>
  import('../three/AmbientShaderStage').then((m) => ({
    default: m.AmbientShaderStage,
  }))
);

const HERO_SLIDES = [
  {
    src: '/images/hero/hero-pulses-slate.jpg',
    label: 'Pulses & Lentils',
    alt: 'Bowls of Indian pulses, chickpeas, mung beans, and lentils aligned on the right of dark slate',
  },
  {
    src: '/images/hero/hero-chillies-turmeric.jpg',
    label: 'Turmeric & Chillies',
    alt: 'Dried red chillies and golden turmeric aligned on the right side of dark charcoal slate',
  },
  {
    src: '/images/hero/hero-basmati-slate.jpg',
    label: 'Basmati Rice',
    alt: 'Indian 1121 Basmati rice spilling from burlap on the right half of matte dark stone',
  },
  {
    src: '/images/hero/hero-spices-slate.jpg',
    label: 'Whole Spices',
    alt: 'Turmeric, peppercorns, cardamom, and cinnamon arranged on the right side of dark basalt',
  },
  {
    src: '/images/hero/hero-shipping-port.jpg',
    label: 'Shipping & Logistics',
    alt: 'Container port cranes and export shipping containers framed on the right at twilight',
  },
];

/**
 * Clean split-composition editorial hero with a 5-slide auto-scrolling (2.5s)
 * high-res right-aligned background slideshow, stationary typography over dark
 * negative space on the left, zero overlays or cards, and 3D WebGL accent field.
 */
export function HeroTradeShowcase() {
  const heroRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const [shadersReady, setShadersReady] = useState(false);
  useAnimeHeroTimeline(heroRef);

  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth < 768) return undefined;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setShadersReady(true));
    });
    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 34]);
  const bgY = useTransform(scrollYProgress, [0, 1], [-13, 25]);

  useEffect(() => {
    const isMobile =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(max-width: 767.98px)').matches;
    const nextIdx = (activeSlide + 1) % HERO_SLIDES.length;
    const { src } = HERO_SLIDES[nextIdx];
    const img = new window.Image();
    if (isMobile && src.startsWith('/images/')) {
      const dotIdx = src.lastIndexOf('.');
      img.src = dotIdx !== -1 ? `${src.slice(0, dotIdx)}-640w.webp` : src;
    } else {
      img.src = src;
    }
  }, [activeSlide]);

  useEffect(() => {
    if (shouldReduceMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3300);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, activeSlide]);

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  return (
    <section
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[calc(100svh-16px)] lg:min-h-[680px] flex flex-col justify-between bg-[#141918] text-white pt-[70px] sm:pt-[76px] lg:pt-[84px] overflow-hidden"
    >
      {/* High-resolution right-aligned background slideshow (2.5s auto-advance, zero overlays) */}
      <div className="absolute inset-0 overflow-hidden bg-[#141918]">
        <motion.div
          style={shouldReduceMotion ? undefined : { y: bgY, scale: 1.04 }}
          className="relative h-full w-full transform-gpu"
        >
          <AnimatePresence initial={false}>
            <motion.img
              key={HERO_SLIDES[activeSlide].src}
              src={HERO_SLIDES[activeSlide].src}
              srcSet={
                typeof window !== 'undefined' &&
                window.matchMedia &&
                window.matchMedia('(max-width: 767.98px)').matches
                  ? `${HERO_SLIDES[activeSlide].src.replace(/\.[^.]+$/, '-640w.webp')} 640w, ${HERO_SLIDES[activeSlide].src} 1600w`
                  : undefined
              }
              sizes="(max-width: 767px) 100vw, 1600px"
              alt={HERO_SLIDES[activeSlide].alt}
              loading="eager"
              decoding="async"
              initial={shouldReduceMotion ? false : { opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -20 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover object-[76%_center] md:object-right will-change-transform"
            />
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Mobile readability dark gradient overlay (< 768px) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] md:hidden bg-gradient-to-b from-black/75 via-black/65 to-black/55"
      />

      {/* Interactive Transparent 3D GLSL Wave & Gold Particle Field (deferred past first paint) */}
      {shadersReady && (
        <Suspense fallback={null}>
          <AmbientShaderStage
            pointerRef={pointerRef}
            speedMultiplier={0.7}
            className="absolute inset-0 z-[2] opacity-75"
          />
        </Suspense>
      )}

      <motion.div
        style={shouldReduceMotion ? undefined : { y: copyY }}
        className="relative z-10 mx-auto w-full max-w-[1600px] flex-1 flex items-center px-4 sm:px-6 lg:px-10 py-5 sm:py-8 lg:py-10 will-change-transform"
      >
        <div className="max-w-xl lg:max-w-[680px] space-y-3.5 sm:space-y-5">
          <div className="inline-flex items-center gap-3">
            <span
              data-hero-line
              data-hero-anim
              className="h-[2px] w-8 sm:w-10 origin-left bg-metallic opacity-0 shrink-0"
              aria-hidden="true"
            />
            <p
              data-hero-eyebrow
              data-hero-anim
              className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-metallic opacity-0 leading-snug"
            >
              {siteInfo.brandName}
            </p>
          </div>

          <h1 className="text-[clamp(1.85rem,6.5vw,2.25rem)] md:text-[clamp(2.25rem,4.6vw,2.75rem)] lg:text-[3.25rem] xl:text-[3.75rem] font-semibold tracking-tight leading-[1.08] text-white space-y-0.5">
            <span className="block overflow-hidden pb-0.5">
              <span
                data-hero-headline-line
                data-hero-anim
                className="block opacity-0 will-change-transform"
              >
                India&apos;s Finest
              </span>
            </span>
            <span className="block overflow-hidden py-0.5">
              <span
                data-hero-headline-line
                data-hero-anim
                className="block font-editorial text-[1.12em] font-medium text-metallic leading-[1.04] opacity-0 will-change-transform"
              >
                Agricultural Trade
              </span>
            </span>
            <span className="block overflow-hidden pt-0.5 pb-1">
              <span
                data-hero-headline-line
                data-hero-anim
                className="block opacity-0 will-change-transform"
              >
                Delivered Worldwide.
              </span>
            </span>
          </h1>

          <p
            data-hero-copy
            data-hero-anim
            className="max-w-lg text-base sm:text-lg leading-relaxed text-ivory/95 font-normal opacity-0 will-change-transform"
          >
            Connecting India&apos;s agricultural excellence with international markets
            through trusted sourcing, consistent quality, and reliable global logistics.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-1">
            <div data-hero-cta data-hero-anim className="w-full sm:w-auto opacity-0 will-change-transform">
              <AnimeMagnetic className="block sm:inline-block">
                <Link
                  to="/contact"
                  className="group inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full bg-metallic px-7 py-3 text-sm sm:text-base font-semibold text-deep shadow-[0_14px_34px_-10px_rgba(240,212,120,0.45)] transition-colors duration-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-metallic focus-visible:ring-offset-2 focus-visible:ring-offset-deep"
                >
                  <span>Enquire Now</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </AnimeMagnetic>
            </div>

            <div data-hero-cta data-hero-anim className="w-full sm:w-auto opacity-0 will-change-transform">
              <Link
                to="/products"
                className="group inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/65 bg-transparent px-7 py-3 text-sm sm:text-base font-semibold text-white transition-all duration-300 hover:bg-white hover:text-deep hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-deep"
              >
                <span>Explore Products</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Bottom Bar */}
      <div
        data-hero-bar
        data-hero-anim
        className="relative z-10 border-t border-white/15 bg-[#0A1310]/85 opacity-0"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 pr-16 sm:pr-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ivory/95">
          <span>EST. 2020 &bull; SALEM, TAMIL NADU, INDIA</span>
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-0.5" role="group" aria-label="Hero slideshow navigation">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show ${slide.label} slide`}
                  aria-pressed={idx === activeSlide}
                  className="min-h-[24px] min-w-[24px] flex items-center justify-center p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-metallic rounded-full"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${idx === activeSlide
                      ? 'w-6 bg-metallic'
                      : 'w-2 bg-white/45 hover:bg-white/80'
                      }`}
                  />
                </button>
              ))}
            </div>
            <a
              href="#trade-ledger"
              className="inline-flex items-center gap-2 text-metallic hover:text-white transition-colors"
            >
              <span>Discover More</span>
              <span data-hero-scroll-arrow className="inline-flex">
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroTradeShowcase;
