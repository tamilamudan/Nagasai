import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, MapPin } from 'lucide-react';
import {
  PageSEO,
  AnimeDrawRule,
  AnimeMagnetic,
  InteractiveTilt3D,
  PerspectiveReveal3D,
  SubpageHero3D,
} from '../components/layout';
import { globalTradeData } from '../data/companyData';

function formatCoordinate(value, positiveDir, negativeDir) {
  const direction = value >= 0 ? positiveDir : negativeDir;
  return `${Math.abs(value).toFixed(2)}° ${direction}`;
}

const TRADE_ANCHORS = [
  { href: '#corridor-inspector', label: 'Corridor Inspector' },
  { href: '#export-markets', label: 'Export Markets (6)' },
  { href: '#import-sourcing', label: 'Import Sourcing (5)' },
];

const EXPORT_COUNT = globalTradeData.exportMarkets.length;
const ALL_MARKETS = [
  ...globalTradeData.exportMarkets,
  ...globalTradeData.importSourcing,
];

export default function GlobalTradePage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { hash } = useLocation();

  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 95,
    damping: 24,
    mass: 0.6,
    restDelta: 0.0005,
  });
  const barScaleX = useTransform(smoothProgress, [0, 1], [0.06, 1]);
  const stageDriftY = useTransform(smoothProgress, [0, 0.5, 1], [8, 0, -8]);

  const selectedMarket = ALL_MARKETS[activeIndex] || ALL_MARKETS[0];
  const isExport = selectedMarket?.type === 'export';
  const activePhase = activeIndex < EXPORT_COUNT ? 'export' : 'import';

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) return;
    const stepped = Math.max(0, Math.min(1, (latest - 0.05) / 0.9));
    const nextIdx = Math.min(
      ALL_MARKETS.length - 1,
      Math.floor(stepped * ALL_MARKETS.length)
    );
    if (Number.isFinite(nextIdx)) {
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
    }
  });

  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const trackEl = trackRef.current;
      if (!trackEl || typeof window === 'undefined' || window.innerWidth < 1024) {
        return;
      }
      const rect = trackEl.getBoundingClientRect();
      const stickyOffset = 84;
      const scrollable = rect.height - (window.innerHeight - stickyOffset);
      if (!Number.isFinite(scrollable) || scrollable <= 0) {
        return;
      }
      const raw = (stickyOffset - rect.top) / scrollable;
      const clampedProgress = Math.max(0, Math.min(1, raw));
      rawProgress.set(clampedProgress);
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [rawProgress]);

  const scrollToMarketIndex = (idx) => {
    setActiveIndex(idx);
    if (typeof window === 'undefined' || window.innerWidth < 1024 || !trackRef.current) {
      return;
    }
    const trackEl = trackRef.current;
    const rect = trackEl.getBoundingClientRect();
    const startY = window.scrollY + rect.top - 84;
    const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight + 84);
    const stepFraction = (idx + 0.5) / ALL_MARKETS.length;
    const targetProgress = 0.05 + stepFraction * 0.9;
    window.scrollTo({
      top: startY + targetProgress * scrollable,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    if (hash === '#export-markets') {
      scrollToMarketIndex(0);
    } else if (hash === '#import-sourcing') {
      scrollToMarketIndex(EXPORT_COUNT);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);

  const currentPhaseItems = useMemo(
    () =>
      activePhase === 'export'
        ? globalTradeData.exportMarkets
        : globalTradeData.importSourcing,
    [activePhase]
  );

  const phaseOffset = activePhase === 'export' ? 0 : EXPORT_COUNT;
  const phaseStepNumber = activeIndex - phaseOffset + 1;

  return (
    <>
      <PageSEO
        title="Global Trade | Nagasai Resources India Private Limited"
        description={globalTradeData.summary}
      />

      {/* Cinematic 3D Shader + Parallax Hero */}
      <SubpageHero3D
        eyebrow={globalTradeData.eyebrow}
        titleLight="Across Borders."
        titleBold="Closer to Markets."
        description={globalTradeData.summary}
        imageSrc="/images/hero/hero-global-trade.jpg"
        imageAlt="Brass and slate world globe, compass, and agricultural commodity sample jars framed on dark slate"
        anchors={TRADE_ANCHORS}
        metaRight="6 Export Markets · 5 Import Regions"
        showOverlay={false}
        imageClassName="object-right"
        bgClassName="bg-[#141918]"
        shaderOpacityClass="opacity-45"
      />

      {/* Pinned Stepped-Scroll Corridor Inspector (Extended 440vh Runway + Spring Momentum) */}
      <section
        ref={trackRef}
        id="corridor-inspector"
        className="relative bg-white border-b border-borderSoft scroll-mt-[84px] lg:min-h-[440vh]"
      >
        <div
          aria-hidden="true"
          id="export-markets"
          className="pointer-events-none absolute top-[84px]"
        />
        <div
          aria-hidden="true"
          id="import-sourcing"
          className="pointer-events-none absolute top-[240vh]"
        />

        <div className="lg:sticky lg:top-[84px] lg:h-[calc(100vh-84px)] lg:flex lg:items-center py-8 sm:py-10 lg:py-4">
          <motion.div
            style={shouldReduceMotion ? undefined : { y: stageDriftY }}
            className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-center">
              {/* Left Column: Pinned Dynamic Market Inspection Card */}
              <aside
                aria-label="Selected trade corridor details"
                className="lg:col-span-5 space-y-3"
              >
                <InteractiveTilt3D maxTilt={4}>
                  <div className="overflow-hidden rounded-xl bg-deep text-white shadow-card-overlap border border-gold/25">
                    <div className="relative h-44 sm:h-52 lg:h-44 xl:h-52 overflow-hidden bg-deep">
                      <AnimatePresence initial={false}>
                        <motion.img
                          key={selectedMarket.id}
                          src={selectedMarket.image || '/images/logistics/break-bulk-cargo.jpg'}
                          alt={`${selectedMarket.name} — ${selectedMarket.focus} corridor`}
                          decoding="async"
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 0, scale: 1.05 }
                          }
                          animate={{ opacity: 1, scale: 1 }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0 }
                          }
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      </AnimatePresence>
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-deep via-deep/45 to-transparent"
                      />
                      <div className="relative z-10 h-full flex flex-col justify-end p-4 xl:p-5">
                        <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.18em] text-metallic font-semibold">
                          <span className="inline-flex items-center gap-2 truncate">
                            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{selectedMarket.name}</span>
                          </span>
                          <span className="font-mono text-ivory/90 whitespace-nowrap">
                            {formatCoordinate(selectedMarket.lat, 'N', 'S')},{' '}
                            {formatCoordinate(selectedMarket.lng, 'E', 'W')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 xl:p-6 space-y-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-metallic mb-1">
                          Origin &amp; Operations Hub
                        </p>
                        <h2 className="text-xl xl:text-2xl font-bold text-white leading-snug">
                          {globalTradeData.origin.name}
                        </h2>
                        <p className="mt-1.5 text-xs xl:text-sm leading-relaxed text-ivory/95">
                          Headquarters coordinating Indian agricultural commodity exports
                          and international pulse &amp; spice imports.
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-white/15" aria-live="polite">
                        <div className="relative min-h-[82px]">
                          <AnimatePresence initial={false}>
                            {selectedMarket && (
                              <motion.div
                                key={selectedMarket.id}
                                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, position: 'absolute', inset: 0 }}
                                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                                className="space-y-2"
                              >
                              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-metallic">
                                {isExport ? (
                                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                <span>
                                  {isExport ? 'Export Destination' : 'Import Sourcing Region'}
                                </span>
                              </div>

                              <div className="flex items-baseline justify-between gap-4">
                                <h3 className="text-xl xl:text-2xl font-bold text-white">
                                  {selectedMarket.name}
                                </h3>
                                <span className="text-xs font-mono text-ivory/85 whitespace-nowrap">
                                  {formatCoordinate(selectedMarket.lat, 'N', 'S')},{' '}
                                  {formatCoordinate(selectedMarket.lng, 'E', 'W')}
                                </span>
                              </div>

                              <p className="text-xs xl:text-sm text-ivory/95">
                                Trade focus:{' '}
                                <span className="text-metallic font-semibold">
                                  {selectedMarket.focus}
                                </span>
                              </p>
                            </motion.div>
                          )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>
                  </div>
                </InteractiveTilt3D>

                <p className="text-xs leading-relaxed text-muted">
                  All international operations are managed from Salem, Tamil Nadu, India.
                  Listed regions represent active export destinations and import sourcing
                  partners rather than physical branch offices.
                </p>
              </aside>

              {/* Right Column: Desktop Stepped Scroll Phase Stage (Export -> Import) */}
              <div className="lg:col-span-7">
                {/* Desktop Pinned Sequential View */}
                <div className="hidden lg:block">
                  {/* Phase Switcher & Stepped Scroll Progress Indicator */}
                  <div className="flex items-center justify-between gap-4 pb-3 border-b border-borderSoft mb-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => scrollToMarketIndex(0)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] transition-all ${
                          activePhase === 'export'
                            ? 'bg-deep text-white shadow-sm'
                            : 'bg-ivory text-forest hover:bg-mist'
                        }`}
                      >
                        <ArrowUpRight className="w-3.5 h-3.5 text-metallic" aria-hidden="true" />
                        <span>01 Export Markets (6)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => scrollToMarketIndex(EXPORT_COUNT)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] transition-all ${
                          activePhase === 'import'
                            ? 'bg-deep text-white shadow-sm'
                            : 'bg-ivory text-forest hover:bg-mist'
                        }`}
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5 text-metallic" aria-hidden="true" />
                        <span>02 Import Sourcing (5)</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono font-semibold text-muted">
                      <span>
                        {String(phaseStepNumber).padStart(2, '0')} /{' '}
                        {String(currentPhaseItems.length).padStart(2, '0')}
                      </span>
                      <span className="hidden xl:inline text-[11px] font-sans uppercase tracking-[0.14em]">
                        Scroll to step
                      </span>
                    </div>
                  </div>

                  {/* Stepped Scroll Progress Track (Spring-Interpolated GPU ScaleX) */}
                  <div className="relative h-1 w-full bg-borderSoft/70 rounded-full overflow-hidden mb-5">
                    <motion.div
                      style={
                        shouldReduceMotion
                          ? { scaleX: (activeIndex + 1) / ALL_MARKETS.length }
                          : { scaleX: barScaleX }
                      }
                      className="h-full w-full origin-left bg-gradient-to-r from-forest via-gold to-metallic transform-gpu"
                    />
                  </div>

                  {/* Overlapping Fluid Crossfade + Slide Phase Stage */}
                  <div className="relative overflow-hidden">
                    <AnimatePresence initial={false}>
                      <motion.div
                        key={activePhase}
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 24 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -24, position: 'absolute', inset: 0, width: '100%' }
                        }
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="pb-3.5 border-b border-borderSoft">
                          <p
                            className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] ${
                              activePhase === 'export' ? 'text-gold' : 'text-forest'
                            }`}
                          >
                            {activePhase === 'export' ? (
                              <>
                                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                                Export Markets (6)
                              </>
                            ) : (
                              <>
                                <ArrowDownLeft className="w-4 h-4 text-gold" aria-hidden="true" />
                                Import Sourcing (5)
                              </>
                            )}
                          </p>
                          <h2 className="mt-1 text-2xl xl:text-3xl font-semibold text-deep">
                            {activePhase === 'export' ? (
                              <>
                                Indian Agro{' '}
                                <span className="font-editorial text-[1.12em] text-forest">
                                  Commodities.
                                </span>
                              </>
                            ) : (
                              <>
                                Pulses &amp;{' '}
                                <span className="font-editorial text-[1.12em] text-forest">
                                  Spices.
                                </span>
                              </>
                            )}
                          </h2>
                          <AnimeDrawRule className="w-16 h-1 mt-2" />
                        </div>

                        <div className="divide-y divide-borderSoft border-b border-borderSoft">
                          {currentPhaseItems.map((market, index) => {
                            const globalIdx = phaseOffset + index;
                            const isSelected = activeIndex === globalIdx;
                            return (
                              <button
                                key={market.id}
                                type="button"
                                onClick={() => scrollToMarketIndex(globalIdx)}
                                className={`group relative w-full text-left py-2.5 xl:py-3 px-3 flex items-center justify-between gap-4 transition-colors duration-300 ${
                                  isSelected ? '' : 'hover:bg-ivory/75'
                                }`}
                              >
                                {isSelected && (
                                  <motion.span
                                    layoutId={`corridor-active-row-${activePhase}`}
                                    transition={
                                      shouldReduceMotion
                                        ? { duration: 0.01 }
                                        : { type: 'spring', stiffness: 220, damping: 28 }
                                    }
                                    aria-hidden="true"
                                    className={`absolute inset-0 ${
                                      activePhase === 'export' ? 'bg-amberSoft/70' : 'bg-mist'
                                    }`}
                                  />
                                )}
                                {isSelected && (
                                  <motion.span
                                    layoutId={`corridor-active-rail-${activePhase}`}
                                    transition={
                                      shouldReduceMotion
                                        ? { duration: 0.01 }
                                        : { type: 'spring', stiffness: 220, damping: 28 }
                                    }
                                    aria-hidden="true"
                                    className={`absolute left-0 top-0 bottom-0 w-1 ${
                                      activePhase === 'export' ? 'bg-gold' : 'bg-forest'
                                    }`}
                                  />
                                )}
                                <div className="relative z-10 flex items-center gap-4 min-w-0">
                                  <span
                                    className={`font-editorial text-xl xl:text-2xl w-7 shrink-0 transition-colors duration-300 ${
                                      isSelected
                                        ? activePhase === 'export'
                                          ? 'text-gold'
                                          : 'text-forest'
                                        : 'text-sage/75'
                                    }`}
                                  >
                                    {String(index + 1).padStart(2, '0')}
                                  </span>
                                  <div className="min-w-0">
                                    <h3 className="text-base xl:text-lg font-bold text-deep truncate">
                                      {market.name}
                                    </h3>
                                    <p className="text-xs text-muted">{market.focus}</p>
                                  </div>
                                </div>

                                <span
                                  className={`relative z-10 inline-flex items-center gap-1 text-xs font-semibold shrink-0 transition-colors duration-300 ${
                                    isSelected
                                      ? 'text-deep'
                                      : 'text-forest group-hover:text-gold'
                                  }`}
                                >
                                  {activePhase === 'export' ? (
                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : (
                                    <ArrowDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                  <span>{isSelected ? 'Selected' : 'Inspect'}</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Mobile / Tablet Fallback: Full Stacked Lists Below Card */}
                <div className="lg:hidden space-y-10 pt-2">
                  <div>
                    <div className="pb-4 border-b border-borderSoft">
                      <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-gold">
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        Export Markets (6)
                      </p>
                      <h2 className="mt-1.5 text-2xl font-semibold text-deep">
                        Indian Agro{' '}
                        <span className="font-editorial text-[1.12em] text-forest">
                          Commodities.
                        </span>
                      </h2>
                    </div>
                    <div className="divide-y divide-borderSoft border-b border-borderSoft">
                      {globalTradeData.exportMarkets.map((market, index) => {
                        const isSelected = activeIndex === index;
                        return (
                          <button
                            key={market.id}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            className={`relative w-full text-left py-3.5 px-3 flex items-center justify-between gap-4 ${
                              isSelected ? 'bg-amberSoft/60' : 'hover:bg-ivory'
                            }`}
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <span className="font-editorial text-2xl text-gold/80 w-7 shrink-0">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <div className="min-w-0">
                                <h3 className="text-base font-bold text-deep truncate">
                                  {market.name}
                                </h3>
                                <p className="text-xs text-muted">{market.focus}</p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-forest shrink-0">
                              {isSelected ? 'Selected' : 'Inspect'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="pb-4 border-b border-borderSoft">
                      <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-forest">
                        <ArrowDownLeft className="w-4 h-4 text-gold" aria-hidden="true" />
                        Import Sourcing (5)
                      </p>
                      <h2 className="mt-1.5 text-2xl font-semibold text-deep">
                        Pulses &amp;{' '}
                        <span className="font-editorial text-[1.12em] text-forest">
                          Spices.
                        </span>
                      </h2>
                    </div>
                    <div className="divide-y divide-borderSoft border-b border-borderSoft">
                      {globalTradeData.importSourcing.map((market, index) => {
                        const globalIdx = EXPORT_COUNT + index;
                        const isSelected = activeIndex === globalIdx;
                        return (
                          <button
                            key={market.id}
                            type="button"
                            onClick={() => setActiveIndex(globalIdx)}
                            className={`relative w-full text-left py-3.5 px-3 flex items-center justify-between gap-4 ${
                              isSelected ? 'bg-mist' : 'hover:bg-ivory'
                            }`}
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <span className="font-editorial text-2xl text-sage/80 w-7 shrink-0">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <div className="min-w-0">
                                <h3 className="text-base font-bold text-deep truncate">
                                  {market.name}
                                </h3>
                                <p className="text-xs text-muted">{market.focus}</p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-forest shrink-0">
                              {isSelected ? 'Selected' : 'Inspect'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Clean Bottom CTA with 3D Perspective Reveal */}
      <section className="bg-mist py-14 sm:py-16">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 text-center">
          <PerspectiveReveal3D rotateX={8} className="space-y-5">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-deep">
              Planning a Cross-Border Shipment?
            </h2>
            <p className="mx-auto max-w-2xl text-base sm:text-lg text-muted leading-relaxed">
              Coordinate containerised or break-bulk shipments directly with our Salem
              exports and imports team.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <AnimeMagnetic>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2 rounded-full bg-deep px-8 py-3.5 text-sm sm:text-base font-semibold text-white shadow-pill-green transition-colors duration-200 hover:bg-forest"
                >
                  <span>Request Trade Quote</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-metallic transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </AnimeMagnetic>
              <Link
                to="/quality-logistics"
                className="inline-flex items-center gap-2 rounded-full border border-forest/30 bg-white px-8 py-3.5 text-sm sm:text-base font-semibold text-deep transition-all duration-200 hover:border-deep hover:bg-ivory"
              >
                <span>Shipping Capabilities</span>
              </Link>
            </div>
          </PerspectiveReveal3D>
        </div>
      </section>
    </>
  );
}
