import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { AnimeDrawRule, Reveal } from '../layout';

/**
 * Minimal editorial Export Process section header with bidirectional scroll-linked
 * vertical drift and scale/opacity settle (no cards rendered).
 */
export function ExportJourneyRail() {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.45,
  });

  const headerY = useTransform(smoothProgress, [0, 0.5, 1], [14, 0, -14]);
  const headerOpacity = useTransform(
    smoothProgress,
    [0, 0.18, 0.82, 1],
    [0.72, 1, 1, 0.72]
  );
  const headerScale = useTransform(
    smoothProgress,
    [0, 0.45, 0.55, 1],
    [0.98, 1, 1, 0.98]
  );

  return (
    <section
      ref={sectionRef}
      className="bg-ivory py-12 sm:py-16 border-b border-borderSoft overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : {
                  y: headerY,
                  opacity: headerOpacity,
                  scale: headerScale,
                  transformOrigin: '50% 50%',
                }
          }
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 will-change-transform"
        >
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
        </motion.div>
      </div>
    </section>
  );
}

export default ExportJourneyRail;
