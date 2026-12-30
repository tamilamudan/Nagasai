import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { AnimeDrawRule, useAnimeHeroTimeline } from './AnimeEffects';
import { ParallaxMedia } from './ScrollMotion';

const AmbientShaderStage = lazy(() =>
  import('../three/AmbientShaderStage').then((m) => ({
    default: m.AmbientShaderStage,
  }))
);

/**
 * Seamless cinematic subpage hero with scroll-linked parallax photography,
 * transparent 3D GLSL shader wave overlay, Anime.js staggered headline entrance,
 * and optional bottom anchor/metric bar (zero boxed cards).
 */
export function SubpageHero3D({
  eyebrow,
  titleLight,
  titleBold,
  description,
  imageSrc,
  imageAlt,
  anchors = [],
  metaRight = null,
  showOverlay = true,
  imageClassName = 'object-center',
  bgClassName = 'bg-deep',
  shaderOpacityClass = 'opacity-100',
}) {
  const heroRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();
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
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 31]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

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
      className={`relative ${bgClassName} text-white pt-[70px] sm:pt-[76px] lg:pt-[84px] overflow-hidden`}
    >
      {/* Parallax Photography Layer + Ambient Ken Burns */}
      <ParallaxMedia
        src={imageSrc}
        alt={imageAlt}
        speed={showOverlay ? 40 : 20}
        eager
        kenBurns={showOverlay}
        kenBurnsSlow
        imgClassName={
          imageClassName === 'object-right'
            ? 'object-[75%_center] md:object-right'
            : imageClassName
        }
      />

      {/* Directional Deep Botanical Gradient (optional — omitted on natural dark-slate desktop heroes) */}
      {showOverlay ? (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#071812]/95 via-[#0B231B]/85 to-[#0B231B]/55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#071812]/90 via-[#071812]/25 to-[#071812]/40"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] md:hidden bg-gradient-to-b from-black/75 via-black/65 to-black/55"
        />
      )}

      {/* Seamless Transparent 3D GLSL Wave & Gold Particle Field (deferred past first paint) */}
      {shadersReady && (
        <Suspense fallback={null}>
          <AmbientShaderStage
            pointerRef={pointerRef}
            speedMultiplier={0.7}
            className={`absolute inset-0 z-[1] ${shaderOpacityClass}`}
          />
        </Suspense>
      )}

      <motion.div
        style={shouldReduceMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 py-11 sm:py-18 lg:py-22 will-change-transform"
      >
        <div className="max-w-3xl space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-3">
            <span
              data-hero-line
              data-hero-anim
              className="h-[2px] w-8 origin-left bg-metallic opacity-0 shrink-0"
              aria-hidden="true"
            />
            <p
              data-hero-eyebrow
              data-hero-anim
              className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-metallic opacity-0"
            >
              {eyebrow}
            </p>
          </div>

          <h1 className="text-[clamp(1.85rem,6.5vw,2.25rem)] md:text-[clamp(2.25rem,4.6vw,2.75rem)] lg:text-6xl font-semibold tracking-tight leading-[1.06] text-white [text-shadow:0_2px_18px_rgba(6,20,15,0.65)]">
            <span className="block overflow-hidden pb-0.5">
              <span
                data-hero-headline-line
                data-hero-anim
                className="block font-light opacity-0 will-change-transform"
              >
                {titleLight}
              </span>
            </span>
            <span className="block overflow-hidden pb-0.5">
              <span
                data-hero-headline-line
                data-hero-anim
                className="block font-editorial text-[1.12em] font-medium text-metallic leading-[1.04] opacity-0 will-change-transform"
              >
                {titleBold}
              </span>
            </span>
          </h1>

          <div data-hero-copy data-hero-anim className="opacity-0">
            <AnimeDrawRule className="w-20 h-1 mb-4" color="#F0D478" duration={1760} delay={235} />
            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-ivory/95 font-normal [text-shadow:0_1px_12px_rgba(6,20,15,0.6)]">
              {description}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Bottom Frosted Anchor & Telemetry Strip */}
      {(anchors.length > 0 || metaRight) && (
        <div
          data-hero-bar
          data-hero-anim
          className={`relative z-10 border-t border-white/20 backdrop-blur-md opacity-0 ${showOverlay ? 'bg-[#071812]/80' : 'bg-[#0E1311]/85'
            }`}
        >
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <nav
              aria-label="Section anchors"
              className="flex overflow-x-auto scrollbar-none sm:flex-wrap items-center gap-2 sm:gap-x-6 sm:gap-y-2 w-full sm:w-auto pb-0.5 sm:pb-0"
            >
              {anchors.map((anchor, idx) => (
                <a
                  key={anchor.href}
                  href={anchor.href}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 sm:p-0 sm:bg-transparent sm:border-0 sm:rounded-none text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-ivory/95 hover:text-metallic transition-colors"
                >
                  <span className="text-metallic/85 font-mono">
                    0{idx + 1}
                  </span>
                  <span>{anchor.label}</span>
                </a>
              ))}
            </nav>

            {metaRight && (
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-metallic">
                {metaRight}
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default SubpageHero3D;

