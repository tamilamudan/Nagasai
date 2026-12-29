import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  ClipboardCheck,
  PackageCheck,
  Ship,
  Sprout,
} from 'lucide-react';
import { AnimeDrawRule, Reveal } from '../layout';

const WORKFLOW_STEPS = [
  {
    id: 'sourcing',
    icon: Sprout,
    title: 'Origin Sourcing',
    description:
      'Direct procurement across established Indian agricultural belts backed by a trusted network of growers and processing units.',
    highlight: '27 years of market insight',
  },
  {
    id: 'inspection',
    icon: ClipboardCheck,
    title: 'Quality Inspection',
    description:
      'Structured pre-shipment checks aligned with listed food safety standards including HACCP, ISO 22000, FSSC, FSSAI, and GMP (TUV).',
    highlight: 'Checked before shipment',
  },
  {
    id: 'packing',
    icon: PackageCheck,
    title: 'Packing & Documentation',
    description:
      'Tailored export packing designed around buyer specifications, paired with flexible payment solutions and clear compliance paperwork.',
    highlight: 'Packed to buyer specifications',
  },
  {
    id: 'dispatch',
    icon: Ship,
    title: 'Global Dispatch',
    description:
      'Containerised and break-bulk ocean freight coordinated from Salem to destination ports across Asia, the Middle East, and Africa.',
    highlight: '900–1,000 containers a year',
  },
];

/**
 * Interactive 3D stage cell with gentle desktop pointer tilt, translateZ lift,
 * cursor-following sheen, and zero opacity gating so cards are always visible.
 */
function StageCard({ step, shouldReduceMotion }) {
  const cellRef = useRef(null);
  const innerRef = useRef(null);
  const sheenRef = useRef(null);
  const rectRef = useRef(null);
  const rafRef = useRef(0);
  const Icon = step.icon;

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerEnter = (e) => {
    if (shouldReduceMotion || e.pointerType !== 'mouse' || !cellRef.current) return;
    rectRef.current = cellRef.current.getBoundingClientRect();
  };

  const handlePointerMove = (e) => {
    if (shouldReduceMotion || e.pointerType !== 'mouse' || !cellRef.current || !innerRef.current) {
      return;
    }
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      if (!cellRef.current || !innerRef.current) return;
      const rect = rectRef.current || cellRef.current.getBoundingClientRect();
      rectRef.current = rect;
      if (!rect.width || !rect.height) return;

      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const maxTilt = 5.5;
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;

      innerRef.current.style.transition = 'transform 100ms ease-out';
      innerRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      if (sheenRef.current) {
        sheenRef.current.style.opacity = '1';
        sheenRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(240, 212, 120, 0.16), transparent 60%)`;
      }
    });
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    if (innerRef.current) {
      innerRef.current.style.transition = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';
      innerRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cellRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={shouldReduceMotion ? undefined : { perspective: '1000px' }}
      className="group relative flex flex-col p-6 sm:p-8 bg-white transition-colors duration-200 hover:bg-mist/70 border-b sm:border-b lg:border-b-0 sm:[&:nth-child(n+3)]:border-b-0 [&:last-child]:border-b-0 sm:odd:border-r lg:border-r lg:[&:last-child]:border-r-0 border-borderSoft"
    >
      {!shouldReduceMotion && (
        <div
          ref={sheenRef}
          aria-hidden="true"
          style={{ opacity: 0, transition: 'opacity 240ms ease' }}
          className="pointer-events-none absolute inset-0 z-0"
        />
      )}

      <div
        ref={innerRef}
        style={
          shouldReduceMotion
            ? undefined
            : {
              transformStyle: 'preserve-3d',
              transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            }
        }
        className="relative z-10 flex flex-1 flex-col"
      >
        <div
          style={shouldReduceMotion ? undefined : { transform: 'translateZ(18px)' }}
          className="mb-5"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-deep text-metallic shadow-sm">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <div
          style={shouldReduceMotion ? undefined : { transform: 'translateZ(10px)' }}
          className="space-y-2.5"
        >
          <h3 className="text-lg sm:text-xl font-bold text-deep leading-snug">
            {step.title}
          </h3>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            {step.description}
          </p>
        </div>

        <div
          style={shouldReduceMotion ? undefined : { transform: 'translateZ(10px)' }}
          className="mt-auto pt-6"
        >
          <span
            aria-hidden="true"
            className="block h-[2px] w-10 bg-gold transition-all duration-300 group-hover:w-16"
          />
          <p className="mt-2.5 text-sm font-semibold text-gold">
            {step.highlight}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Editorial 4-stage export workflow panel matching CommodityIndex rhythm,
 * with bidirectional scroll-linked 3D depth and zero opacity trapping.
 */
export function ExportJourneyRail() {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const disableMotion = shouldReduceMotion || isMobile;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.45,
  });

  const railY = useTransform(smoothProgress, [0, 0.5, 1], [14, 0, -14]);
  const railRotateX = useTransform(smoothProgress, [0, 0.5, 1], [3.5, 0, -3.5]);
  const railScale = useTransform(smoothProgress, [0, 0.45, 0.55, 1], [0.985, 1, 1, 0.985]);

  return (
    <section
      ref={sectionRef}
      className="mob-section bg-ivory py-12 sm:py-16 border-b border-borderSoft overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <Reveal className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sage">
              Export Process
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-deep">
              How Every Shipment{' '}
              <span className="font-editorial text-[1.12em] text-forest">
                Moves.
              </span>
            </h2>
            <AnimeDrawRule className="w-20 h-1" />
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              to="/quality-logistics"
              className="group inline-flex min-h-[42px] items-center gap-2 rounded-full border border-forest/25 bg-mist px-5 py-2 text-sm font-semibold text-deep transition-colors duration-200 hover:bg-deep hover:text-white hover:border-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            >
              <span>Quality &amp; Logistics</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>

        {/* Single rounded-xl white panel with bidirectional scroll-linked 3D depth */}
        <div style={disableMotion ? undefined : { perspective: '1200px' }}>
          <motion.div
            style={
              disableMotion
                ? undefined
                : {
                  y: railY,
                  rotateX: railRotateX,
                  scale: railScale,
                  transformOrigin: '50% 50%',
                }
            }
            className="mob-swipe-panel rounded-xl border border-borderSoft bg-white shadow-sm will-change-transform"
          >
            <div className="mob-swipe-track grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step) => (
                <StageCard
                  key={step.id}
                  step={step}
                  shouldReduceMotion={disableMotion}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default ExportJourneyRail;
