import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  AnimeMagnetic,
  Reveal,
} from '../layout';

const WORKFLOW_STEPS = [
  {
    id: 'sourcing',
    num: '01',
    title: 'Origin Sourcing',
    detail:
      'Direct procurement across established Indian agricultural belts backed by a trusted network of growers and processing units.',
    metric: '27 Years Market Insight',
  },
  {
    id: 'inspection',
    num: '02',
    title: 'Quality Inspection',
    detail:
      'Structured pre-shipment checks aligned with listed food safety standards including HACCP, ISO 22000, FSSC, FSSAI, and GMP (TUV).',
    metric: 'Pre-Shipment Verified',
  },
  {
    id: 'packing',
    num: '03',
    title: 'Packing & Documentation',
    detail:
      'Tailored export packing designed around buyer specifications, paired with flexible payment solutions and clear compliance paperwork.',
    metric: 'Custom Buyer Specs',
  },
  {
    id: 'dispatch',
    num: '04',
    title: 'Global Dispatch',
    detail:
      'Containerised and break-bulk ocean freight coordinated from Salem to destination ports across Asia, the Middle East, and Africa.',
    metric: '900–1,000 Containers / Yr',
  },
];

const EDGE_PAD = 0.03;
const USABLE_SPAN = 1 - EDGE_PAD * 2;

function getStepIndex(normalized) {
  const clamped = Math.max(0, Math.min(0.9999, normalized));
  return Math.floor(clamped * WORKFLOW_STEPS.length);
}

/**
 * Per-tab continuous fill progress indicator driven by the shared 0..1 normalized progress.
 */
function StageTabProgress({ index, total, normalizedProgress, shouldReduceMotion }) {
  const start = index / total;
  const end = (index + 1) / total;
  const fillScale = useTransform(normalizedProgress, [start, end], [0, 1], {
    clamp: true,
  });

  if (shouldReduceMotion) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-4 bottom-2 h-[2px] overflow-hidden rounded-full bg-white/15"
    >
      <motion.span
        style={{ scaleX: fillScale }}
        className="block h-full w-full origin-left bg-gradient-to-r from-[#B89225] to-[#D4AF37]"
      />
    </span>
  );
}

/**
 * Sticky scroll-driven horizontal 4-stage export workflow rail with medium-paced 220vh
 * scroll runway, crisp spring dampening, subtle maritime dusk background photography,
 * and high-contrast charcoal glass cards with #D4AF37 gold accents.
 */
export function ExportJourneyRail() {
  const trackRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const rawProgress = useMotionValue(0);
  // Crisp overdamped spring (~280ms settle) for responsive medium-paced scroll smoothing
  const springProgress = useSpring(rawProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
    restDelta: 0.0005,
  });
  const scrollProgress = shouldReduceMotion ? rawProgress : springProgress;

  // Single normalized 0..1 progress state driving bar fill, tab underlines, and active step
  const normalizedProgress = useTransform(
    scrollProgress,
    [EDGE_PAD, 1 - EDGE_PAD],
    [0, 1],
    { clamp: true }
  );

  useEffect(() => {
    let rafId = 0;
    let isFirstMeasure = true;

    const updateProgress = () => {
      rafId = 0;
      const el = trackRef.current;
      if (!el) return;

      const pinTop = window.innerWidth >= 1024 ? 84 : 76;
      const stickyHeight = window.innerHeight - pinTop;
      const scrollable = el.offsetHeight - stickyHeight;
      if (scrollable <= 0) return;

      const rect = el.getBoundingClientRect();
      const clamped = Math.max(0, Math.min(1, (pinTop - rect.top) / scrollable));

      if (isFirstMeasure) {
        isFirstMeasure = false;
        rawProgress.jump(clamped);
        springProgress.jump(clamped);
        setActiveStep(getStepIndex((clamped - EDGE_PAD) / USABLE_SPAN));
        return;
      }

      rawProgress.set(clamped);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [rawProgress, springProgress]);

  useMotionValueEvent(normalizedProgress, 'change', (latest) => {
    const next = getStepIndex(latest);
    setActiveStep((prev) => (prev === next ? prev : next));
  });

  const handleTabClick = useCallback(
    (index) => {
      const el = trackRef.current;
      if (!el) return;

      const pinTop = window.innerWidth >= 1024 ? 84 : 76;
      const stickyHeight = window.innerHeight - pinTop;
      const scrollable = el.offsetHeight - stickyHeight;
      if (scrollable <= 0) return;

      const trackStartY = window.scrollY + el.getBoundingClientRect().top - pinTop;
      const stepCenter = (index + 0.5) / WORKFLOW_STEPS.length;
      const targetProgress = EDGE_PAD + stepCenter * USABLE_SPAN;
      const targetScrollY = trackStartY + targetProgress * scrollable;

      window.scrollTo({
        top: Math.max(0, targetScrollY),
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    },
    [shouldReduceMotion]
  );

  const current = WORKFLOW_STEPS[activeStep];

  return (
    <section
      ref={trackRef}
      id="export-journey-track"
      className="relative min-h-[205vh] lg:min-h-[220vh] bg-[#121614] text-white border-y border-white/10 overflow-x-clip"
    >
      <div className="sticky top-[76px] lg:top-[84px] h-[calc(100vh-76px)] lg:h-[calc(100vh-84px)] flex items-center overflow-hidden">
        {/* Subtle soft-focus maritime container port photography with dark charcoal tint */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/hero/hero-shipping-port.jpg"
            alt=""
            loading="eager"
            fetchPriority="low"
            decoding="async"
            className="h-full w-full object-cover object-center scale-105 blur-[1.5px] brightness-[0.84] saturate-[0.9]"
          />
          <div className="absolute inset-0 bg-[#121614]/50" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1210]/45 via-transparent to-[#0E1210]/60" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_78%_22%,rgba(212,175,55,0.10),transparent_70%)]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 py-6 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
            <Reveal className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#D4AF37]">
                Salem to Destination Port
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">
                How Every Shipment{' '}
                <span className="font-editorial text-[1.12em] text-[#D4AF37]">
                  Moves.
                </span>
              </h2>
            </Reveal>

            <Reveal delay={0.08} className="flex items-center gap-4">
              <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-white/75 tabular-nums">
                0{activeStep + 1} / 0{WORKFLOW_STEPS.length} &bull; Scroll to Step
              </span>
              <AnimeMagnetic>
                <Link
                  to="/quality-logistics"
                  className="group inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#141816]/75 backdrop-blur-md px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[#D4AF37] hover:text-[#111513] hover:border-[#D4AF37]"
                >
                  <span>Quality &amp; Logistics</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[#D4AF37] transition-transform duration-200 group-hover:text-[#111513] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </AnimeMagnetic>
            </Reveal>
          </div>

          {/* Scroll-Linked Horizontal Progress Track (compositor scaleX only) */}
          <div className="relative h-[3px] w-full bg-white/15 mb-6 overflow-hidden rounded-full">
            <motion.div
              aria-hidden="true"
              style={{ scaleX: normalizedProgress }}
              className="absolute inset-0 origin-left bg-gradient-to-r from-[#B89225] to-[#D4AF37] transform-gpu"
            />
          </div>

          {/* 4 Interactive Dark Glass Stage Tabs synced directly to normalizedProgress */}
          <div
            role="tablist"
            aria-label="Agricultural export process stages"
            className="grid grid-cols-2 lg:grid-cols-4 items-stretch gap-3 sm:gap-5"
          >
            {WORKFLOW_STEPS.map((step, index) => {
              const isActive = index === activeStep;
              const isCompleted = index < activeStep;
              return (
                <button
                  key={step.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => handleTabClick(index)}
                  className={`relative h-full w-full text-left rounded-xl min-h-[84px] p-4 pb-6 border backdrop-blur-md transition-[border-color,background-color,color,box-shadow] duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isActive
                      ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/50 bg-[#161C19]/95 text-white shadow-[0_14px_36px_-12px_rgba(0,0,0,0.75)]'
                      : isCompleted
                        ? 'border-white/25 bg-[#121614]/75 text-white/90 hover:bg-[#181E1B]/85 hover:border-[#D4AF37]/60'
                        : 'border-white/15 bg-[#121614]/65 text-white/75 hover:bg-[#171C19]/80 hover:border-white/30 hover:text-white'
                  }`}
                >
                  <span
                    className={`relative z-10 block font-editorial tabular-nums text-2xl sm:text-3xl leading-none font-normal transition-colors duration-75 ease-out ${
                      isActive ? 'text-[#D4AF37]' : isCompleted ? 'text-[#D4AF37]/80' : 'text-white/40'
                    }`}
                  >
                    {step.num}
                  </span>
                  <span className="relative z-10 mt-1.5 block text-sm sm:text-base font-bold leading-snug">
                    {step.title}
                  </span>
                  <StageTabProgress
                    index={index}
                    total={WORKFLOW_STEPS.length}
                    normalizedProgress={normalizedProgress}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Stage Readout with locked max-height sizer and interrupt-safe 240ms transition */}
          <div
            aria-live="polite"
            className="mt-6 rounded-2xl border border-white/20 bg-[#121614]/85 backdrop-blur-md p-6 sm:p-8 shadow-[0_22px_50px_-18px_rgba(0,0,0,0.68)]"
          >
            <div className="relative grid grid-cols-1">
              {WORKFLOW_STEPS.map((step) => (
                <div
                  key={`sizer-${step.id}`}
                  aria-hidden="true"
                  className="col-start-1 row-start-1 invisible pointer-events-none select-none grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center"
                >
                  <div className="lg:col-span-8">
                    <p className="text-base sm:text-lg lg:text-xl leading-relaxed font-normal">
                      {step.detail}
                    </p>
                  </div>
                  <div className="lg:col-span-4 lg:text-right">
                    <span className="inline-flex rounded-full border px-5 py-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]">
                      {step.metric}
                    </span>
                  </div>
                </div>
              ))}

              <motion.div
                key={current.id}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="col-start-1 row-start-1 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center transform-gpu"
              >
                <div className="lg:col-span-8">
                  <p className="text-base sm:text-lg lg:text-xl leading-relaxed text-white/95 font-normal">
                    {current.detail}
                  </p>
                </div>
                <div className="lg:col-span-4 lg:text-right">
                  <span className="inline-flex rounded-full border border-[#D4AF37]/55 bg-[#D4AF37]/15 px-5 py-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                    {current.metric}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ExportJourneyRail;
