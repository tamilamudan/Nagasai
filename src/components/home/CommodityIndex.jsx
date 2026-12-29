import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  AnimeDrawRule,
  InteractiveTilt3D,
  Reveal,
  useMobileRevealConfig,
} from '../layout';

const INDEX_ITEMS = [
  {
    id: 'rice',
    num: '01',
    title: 'Rice Selections',
    subtitle: 'Export Core',
    varieties: '1121 Basmati Steam • White • Amber • Golden Grain',
    summary:
      'Cleanly milled Indian rice varieties selected for consistent grain length, cooking performance, and tailored international retail or bulk packing.',
    image: '/images/commodities/rice-white-selection.jpg',
    alt: 'High-resolution Indian white and Basmati rice grain selection',
    to: '/products?category=rice',
  },
  {
    id: 'spices',
    num: '02',
    title: 'Authentic Spices',
    subtitle: 'Origin Direct',
    varieties: 'Whole Turmeric • Dried Red Chillies',
    summary:
      'Bold, aromatic Indian spices procured directly from established growing belts and inspected for colour, moisture, and export readiness prior to dispatch.',
    image: '/images/commodities/turmeric.jpg',
    alt: 'Indian whole turmeric and spice selection',
    to: '/products?category=spices',
  },
  {
    id: 'other-commodities',
    num: '03',
    title: 'Agro Commodities',
    subtitle: 'Global Supply',
    varieties: 'Sugar • Pulses • Onions • Vegetables • Fruits • Grains • Oilseeds',
    summary:
      'Broad agricultural portfolio traded across both Indian export markets and international import sourcing corridors to meet agreed buyer specifications.',
    image: '/images/commodities/pulses.jpg',
    alt: 'Assorted agricultural pulses and commodities',
    to: '/products?category=other-commodities',
  },
];

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const listContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const listRowVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: EASE_OUT_EXPO,
    },
  },
};

/**
 * Tight, richly detailed interactive commodity index with smooth list, preview, and scroll-reveal animations.
 */
export function CommodityIndex() {
  const [activeId, setActiveId] = useState(INDEX_ITEMS[0].id);
  const mobileConfig = useMobileRevealConfig();
  const shouldReduceMotion = mobileConfig.shouldReduceMotion;
  const activeItem =
    INDEX_ITEMS.find((item) => item.id === activeId) || INDEX_ITEMS[0];

  const containerVariants = mobileConfig.isMobile
    ? {
        hidden: {},
        visible: {
          transition: {
            staggerChildren: mobileConfig.stagger,
            delayChildren: mobileConfig.delay,
          },
        },
      }
    : listContainerVariants;

  const rowVariants = mobileConfig.isMobile
    ? {
        hidden: { opacity: 0, y: mobileConfig.y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: mobileConfig.duration,
            ease: mobileConfig.ease,
          },
        },
      }
    : listRowVariants;

  return (
    <section className="mob-section bg-white py-12 sm:py-16 border-b border-borderSoft overflow-x-clip">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <Reveal className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sage">
              Commodity Index
            </p>
            <h2 className="text-[clamp(1.5rem,5.2vw,1.875rem)] md:text-[clamp(1.75rem,3.6vw,2.25rem)] lg:text-4xl font-semibold tracking-tight leading-tight text-deep">
              What We{' '}
              <span className="font-editorial text-[1.12em] text-forest">
                Source &amp; Ship.
              </span>
            </h2>
            <AnimeDrawRule className="w-20 h-1" />
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              to="/products"
              className="group inline-flex min-h-[42px] items-center gap-2 rounded-full border border-forest/25 bg-mist px-5 py-2 text-sm font-semibold text-deep transition-colors duration-200 hover:bg-deep hover:text-white hover:border-deep"
            >
              <span>View All 14 Commodities</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>

        <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Staggered Scroll-Reveal Interactive Ledger Rows */}
          <motion.div
            variants={shouldReduceMotion ? undefined : containerVariants}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView={shouldReduceMotion ? undefined : 'visible'}
            viewport={
              mobileConfig.isMobile
                ? mobileConfig.viewport
                : { once: true, amount: 'some', margin: '0px 0px -80px 0px' }
            }
            className="w-full lg:col-span-6 flex flex-col justify-between divide-y divide-borderSoft border border-borderSoft bg-ivory/60 rounded-xl overflow-hidden shadow-sm"
          >
            {INDEX_ITEMS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <motion.div
                  key={item.id}
                  variants={shouldReduceMotion ? undefined : rowVariants}
                  className="flex-1 flex"
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={() => setActiveId(item.id)}
                    onClick={() => setActiveId(item.id)}
                    className={`group relative flex-1 w-full text-left py-5 sm:py-6 px-5 sm:px-7 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset ${isActive
                      ? 'bg-gradient-to-r from-mist to-white'
                      : 'bg-white/70 hover:bg-mist/60'
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="commodity-active-rail"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0.01 }
                            : { duration: 0.42, ease: EASE_OUT_EXPO }
                        }
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-forest via-gold to-forest"
                      />
                    )}

                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-editorial tabular-nums text-3xl sm:text-4xl lg:text-5xl leading-none font-normal transition-colors duration-200 ${isActive ? 'text-gold' : 'text-sage/60 group-hover:text-forest'
                            }`}
                        >
                          {item.num}
                        </span>
                        <div>
                          <span className="inline-block rounded-full bg-forest/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.12em] text-forest">
                            {item.subtitle}
                          </span>
                          <h3 className="mt-1.5 text-xl sm:text-2xl lg:text-[1.7rem] font-bold text-deep leading-snug">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-sm sm:text-base text-muted leading-relaxed">
                            {item.varieties}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${isActive
                          ? 'bg-deep border-deep text-metallic'
                          : 'border-borderSoft text-sage group-hover:bg-forest group-hover:border-forest group-hover:text-white'
                          }`}
                      >
                        <ArrowUpRight
                          className={`h-5 w-5 transition-transform duration-200 ease-out ${isActive
                            ? 'translate-x-[2px] -translate-y-[2px]'
                            : 'group-hover:translate-x-[2px] group-hover:-translate-y-[2px]'
                            }`}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Right (Top on Mobile): Interactive 3D Tilt Preview Plate with Smooth Scroll Reveal */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some', margin: '0px 0px -80px 0px' }}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="mob-commodity-preview w-full lg:col-span-6"
          >
            <InteractiveTilt3D className="h-full" maxTilt={4.5}>
              <div className="flex h-full flex-col overflow-hidden rounded-xl bg-deep text-white shadow-card-overlap border border-gold/25">
                <div className="relative h-[220px] sm:h-[260px] lg:h-[280px] overflow-hidden">
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={activeItem.id}
                      src={activeItem.image}
                      alt={activeItem.alt}
                      decoding="async"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 1.06 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="absolute inset-0 h-full w-full object-cover will-change-transform"
                    />
                  </AnimatePresence>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-deep via-deep/25 to-transparent"
                  />
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={activeItem.id}
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                      className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-deep/75 backdrop-blur-md border border-metallic/35 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-metallic tabular-nums"
                    >
                      {activeItem.num} &bull; {activeItem.subtitle}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <div className="flex-1 flex flex-col justify-between p-6 sm:p-8 gap-4 bg-gradient-to-br from-deep to-forest">
                  <div className="relative grid grid-cols-1">
                    {INDEX_ITEMS.map((item) => (
                      <div
                        key={`sizer-${item.id}`}
                        aria-hidden="true"
                        className="col-start-1 row-start-1 invisible pointer-events-none select-none space-y-3"
                      >
                        <h3 className="text-2xl sm:text-3xl font-bold">
                          {item.title}
                        </h3>
                        <p className="text-sm sm:text-base lg:text-lg leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    ))}

                    <AnimatePresence initial={false}>
                      <motion.div
                        key={activeItem.id}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0, position: 'absolute', inset: 0 }
                            : { opacity: 0, y: -8, position: 'absolute', inset: 0 }
                        }
                        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                        className="col-start-1 row-start-1 space-y-3"
                      >
                        <h3 className="text-2xl sm:text-3xl font-bold text-white">
                          {activeItem.title}
                        </h3>
                        <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-ivory/95">
                          {activeItem.summary}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-4">
                    <span className="text-xs uppercase tracking-[0.18em] text-ivory/80">
                      High-Grade Export Supply
                    </span>
                    <motion.div
                      key={activeItem.id}
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                    >
                      <Link
                        to={activeItem.to}
                        className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-metallic px-5 py-2.5 text-sm font-semibold text-deep transition-colors hover:bg-white"
                      >
                        <span>Explore</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </div>
            </InteractiveTilt3D>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default CommodityIndex;
