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
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import {
  PageSEO,
  AnimeDrawRule,
  AnimeMagnetic,
  PerspectiveReveal3D,
  SubpageHero3D,
} from '../components/layout';
import { InteractiveCorridorMap } from '../components/trade/InteractiveCorridorMap';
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
const IMPORT_COUNT = globalTradeData.importSourcing.length;
const ALL_MARKETS = [
  ...globalTradeData.exportMarkets,
  ...globalTradeData.importSourcing,
];

export default function GlobalTradePage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef(null);
  const manualLockUntilRef = useRef(0);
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
    if (Date.now() < manualLockUntilRef.current) return;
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
    let cachedTop = 0;
    let cachedScrollable = 0;
    let isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;

    const measure = () => {
      const trackEl = trackRef.current;
      if (!trackEl || typeof window === 'undefined') return;
      isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) return;
      const rect = trackEl.getBoundingClientRect();
      const stickyOffset = 84;
      cachedTop = window.scrollY + rect.top;
      cachedScrollable = rect.height - (window.innerHeight - stickyOffset);
    };

    const updateFromScroll = () => {
      rafId = 0;
      if (!isDesktop || !Number.isFinite(cachedScrollable) || cachedScrollable <= 0) {
        return;
      }
      const stickyOffset = 84;
      const raw = (window.scrollY + stickyOffset - cachedTop) / cachedScrollable;
      rawProgress.set(Math.max(0, Math.min(1, raw)));
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    const handleResize = () => {
      measure();
      handleScroll();
    };

    const clearManualLock = () => {
      manualLockUntilRef.current = 0;
    };

    measure();
    updateFromScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('wheel', clearManualLock, { passive: true });
    window.addEventListener('touchstart', clearManualLock, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
      ro = new ResizeObserver(handleResize);
      ro.observe(trackRef.current);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('wheel', clearManualLock);
      window.removeEventListener('touchstart', clearManualLock);
      if (ro) ro.disconnect();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [rawProgress]);

  const scrollToMarketIndex = (idx) => {
    manualLockUntilRef.current = Date.now() + 1500;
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
        imageSrc="/images/hero/hero-global-trade.webp"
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
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,45%)_minmax(0,1fr)] gap-5 lg:gap-8 xl:gap-12 items-center">
              {/* Mobile Header & Segmented Tabs Above Map */}
              <div className="lg:hidden space-y-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-sage">
                    Global Trade Corridors
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-deep">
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
                </div>

                <div
                  role="tablist"
                  aria-label="Mobile Trade Corridor Categories"
                  className="grid grid-cols-2 p-1 rounded-full bg-ivory border border-borderSoft shadow-sm"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePhase === 'export'}
                    onClick={() => scrollToMarketIndex(0)}
                    className={`min-h-[44px] rounded-full px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                      activePhase === 'export'
                        ? 'bg-deep text-white shadow-sm'
                        : 'text-charcoal/75 hover:text-deep'
                    }`}
                  >
                    01 Export ({EXPORT_COUNT})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePhase === 'import'}
                    onClick={() => scrollToMarketIndex(EXPORT_COUNT)}
                    className={`min-h-[44px] rounded-full px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                      activePhase === 'import'
                        ? 'bg-deep text-white shadow-sm'
                        : 'text-charcoal/75 hover:text-deep'
                    }`}
                  >
                    02 Import ({IMPORT_COUNT})
                  </button>
                </div>
              </div>

              {/* Left Column (~45% desktop): Interactive World Map */}
              <aside
                aria-label="Selected trade corridor map"
                className="w-full"
              >
                <InteractiveCorridorMap
                  origin={globalTradeData.origin}
                  markets={ALL_MARKETS}
                  selectedMarket={selectedMarket}
                  onSelectMarket={(market) => {
                    const idx = ALL_MARKETS.findIndex((m) => m.id === market.id);
                    if (idx !== -1) scrollToMarketIndex(idx);
                  }}
                />
              </aside>

              {/* Right Column: Export/Import Pills, Progress & Synchronized Market List */}
              <div className="w-full min-w-0">
                {/* Desktop Pinned Sequential View */}
                <div className="hidden lg:block">
                  {/* Pill-Shaped Phase Switcher with Smooth Active Indicator */}
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center justify-between gap-4 pb-3 border-b border-borderSoft mb-4"
                  >
                    <div className="inline-flex items-center rounded-full bg-ivory p-1 border border-borderSoft">
                      <button
                        type="button"
                        onClick={() => scrollToMarketIndex(0)}
                        className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                          activePhase === 'export'
                            ? 'text-white'
                            : 'text-forest hover:text-gold'
                        }`}
                      >
                        {activePhase === 'export' && (
                          <motion.span
                            layoutId="trade-phase-pill"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0.01 }
                                : { type: 'spring', stiffness: 320, damping: 30 }
                            }
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full bg-deep shadow-sm"
                          />
                        )}
                        <ArrowUpRight className="relative z-10 w-3.5 h-3.5 text-metallic" aria-hidden="true" />
                        <span className="relative z-10">01 Export Markets (6)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => scrollToMarketIndex(EXPORT_COUNT)}
                        className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                          activePhase === 'import'
                            ? 'text-white'
                            : 'text-forest hover:text-gold'
                        }`}
                      >
                        {activePhase === 'import' && (
                          <motion.span
                            layoutId="trade-phase-pill"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0.01 }
                                : { type: 'spring', stiffness: 320, damping: 30 }
                            }
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full bg-deep shadow-sm"
                          />
                        )}
                        <ArrowDownLeft className="relative z-10 w-3.5 h-3.5 text-metallic" aria-hidden="true" />
                        <span className="relative z-10">02 Import Sourcing (5)</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono font-semibold text-muted">
                      <span>
                        {String(phaseStepNumber).padStart(2, '0')} /{' '}
                        {String(currentPhaseItems.length).padStart(2, '0')}
                      </span>
                      <span className="hidden xl:inline text-xs font-sans uppercase tracking-[0.12em]">
                        Scroll to step
                      </span>
                    </div>
                  </motion.div>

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
                                className={`group relative w-full text-left py-3 xl:py-3.5 px-4 flex items-center justify-between gap-4 transition-colors duration-250 ${
                                  isSelected ? '' : 'hover:bg-ivory/85'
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
                                    <ArrowUpRight className={`w-3.5 h-3.5 transition-transform duration-200 ${isSelected ? 'translate-x-0.5 -translate-y-0.5' : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'}`} aria-hidden="true" />
                                  ) : (
                                    <ArrowDownLeft className={`w-3.5 h-3.5 transition-transform duration-200 ${isSelected ? '-translate-x-0.5 translate-y-0.5' : 'group-hover:-translate-x-0.5 group-hover:translate-y-0.5'}`} aria-hidden="true" />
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

                {/* Mobile / Tablet Fallback: Selected Country Card + Scrollable Chips + Compact List */}
                <div className="lg:hidden space-y-4 pt-1">
                  {/* Selected Country Information Card */}
                  {selectedMarket && (
                    <div className="rounded-2xl border border-borderSoft bg-ivory/80 p-4 space-y-2 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] ${
                            isExport ? 'text-gold' : 'text-forest'
                          }`}
                        >
                          {isExport ? (
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                          )}
                          {isExport ? 'Export Destination' : 'Import Sourcing'}
                        </span>
                        <span className="font-mono text-xs font-semibold text-forest">
                          {formatCoordinate(selectedMarket.lat, 'N', 'S')},{' '}
                          {formatCoordinate(selectedMarket.lng, 'E', 'W')}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-deep leading-snug">
                        {selectedMarket.name}
                      </h3>
                      <p className="text-sm text-charcoal/80">
                        {selectedMarket.focus} &bull; Coordinated via{' '}
                        <strong className="text-deep">Salem, Tamil Nadu</strong>
                      </p>
                    </div>
                  )}

                  {/* Horizontally Scrollable Country Selector Chips */}
                  <div
                    role="listbox"
                    aria-label="Quick select destination"
                    className="flex overflow-x-auto scrollbar-none gap-2 pb-1"
                  >
                    {(activePhase === 'export'
                      ? globalTradeData.exportMarkets
                      : globalTradeData.importSourcing
                    ).map((market, index) => {
                      const globalIdx =
                        activePhase === 'export' ? index : EXPORT_COUNT + index;
                      const isSelected = activeIndex === globalIdx;
                      return (
                        <button
                          key={`chip-${market.id}`}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => scrollToMarketIndex(globalIdx)}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                            isSelected
                              ? 'bg-deep text-white border-deep shadow-sm'
                              : 'bg-white text-charcoal border-borderSoft hover:border-forest/40'
                          }`}
                        >
                          <span className={isSelected ? 'text-metallic' : 'text-sage'}>
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{market.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Country List */}
                  <div className="divide-y divide-borderSoft border-y border-borderSoft">
                    {(activePhase === 'export'
                      ? globalTradeData.exportMarkets
                      : globalTradeData.importSourcing
                    ).map((market, index) => {
                      const globalIdx =
                        activePhase === 'export' ? index : EXPORT_COUNT + index;
                      const isSelected = activeIndex === globalIdx;
                      return (
                        <button
                          key={market.id}
                          type="button"
                          onClick={() => scrollToMarketIndex(globalIdx)}
                          className={`relative w-full min-h-[56px] text-left py-3 px-3.5 flex items-center justify-between gap-4 transition-colors ${
                            isSelected
                              ? activePhase === 'export'
                                ? 'bg-amberSoft/70'
                                : 'bg-mist/85'
                              : 'hover:bg-ivory'
                          }`}
                        >
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className={`absolute left-0 top-0 bottom-0 w-1 ${
                                activePhase === 'export' ? 'bg-gold' : 'bg-forest'
                              }`}
                            />
                          )}
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span
                              className={`font-editorial text-xl w-7 shrink-0 ${
                                isSelected
                                  ? activePhase === 'export'
                                    ? 'text-gold'
                                    : 'text-forest'
                                  : 'text-sage/80'
                              }`}
                            >
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-base font-bold text-deep truncate">
                                {market.name}
                              </h3>
                              <p className="text-xs text-muted">{market.focus}</p>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                              isSelected ? 'text-deep' : 'text-forest'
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
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Clean Bottom CTA with 3D Perspective Reveal */}
      <section className="mob-section bg-mist py-14 sm:py-16">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 text-center">
          <PerspectiveReveal3D rotateX={8} className="space-y-5">
            <h2 className="text-[clamp(1.5rem,5.2vw,1.875rem)] md:text-[clamp(1.75rem,3.6vw,2.25rem)] lg:text-4xl font-semibold tracking-tight text-deep">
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
