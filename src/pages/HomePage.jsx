import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import {
  PageSEO,
  Reveal,
  AnimatedCounter,
  AnimeDrawRule,
  AnimeMagnetic,
  AnimeTicker,
  InteractiveTilt3D,
  ParallaxMedia,
  PerspectiveReveal3D,
  ScrollScale3D,
  StaggerGroup,
  StaggerItem,
} from '../components/layout';
import { HeroTradeShowcase } from '../components/home/HeroTradeShowcase';
import { CommodityIndex } from '../components/home/CommodityIndex';
import { ExportJourneyRail } from '../components/home/ExportJourneyRail';
import {
  companyStats,
  entities,
  globalTradeData,
} from '../data/companyData';

const AmbientShaderStage = lazy(() =>
  import('../components/three/AmbientShaderStage').then((m) => ({
    default: m.AmbientShaderStage,
  }))
);

const TICKER_ITEMS = [
  '1121 Basmati Steam Rice',
  'Authentic Indian Spices',
  'Turmeric & Red Chillies',
  'Pulses & Oilseeds',
  'Salem, Tamil Nadu',
  '900–1,000 Containers / Year',
  'Containerised & Break-Bulk',
  'Global Export & Import',
];

const LEDGER_METRICS = [
  ...companyStats,
  {
    id: 'corridors',
    value: `${globalTradeData.exportMarkets.length + globalTradeData.importSourcing.length}`,
    label: 'Active Trade Corridors',
    detail: '6 export markets & 5 import sourcing regions',
  },
];

export default function HomePage() {
  const primaryEntity = entities[1] || entities[0];
  const ctaPointerRef = useRef({ x: 0, y: 0 });

  const handleCtaPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    ctaPointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  const handleCtaPointerLeave = () => {
    ctaPointerRef.current = { x: 0, y: 0 };
  };

  return (
    <>
      <PageSEO
        title="Nagasai Resources India Private Limited | Global Agricultural Commodity Trade"
        description="Connecting India's agricultural excellence with international markets through trusted sourcing, consistent quality and reliable global trade."
      />

      {/* 1. Clean Full-Bleed Parallax Hero */}
      <HeroTradeShowcase />

      {/* Slim Infinite Commodity Ticker Strip */}
      <div className="bg-forest text-ivory/95 border-b border-gold/30 py-3">
        <AnimeTicker items={TICKER_ITEMS} />
      </div>

      {/* 2. Open Typographic 4-Column Trade Ledger Strip (No Card Boxes) */}
      <section
        id="trade-ledger"
        className="mob-section bg-ivory py-12 sm:py-16 border-b border-borderSoft"
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <StaggerGroup
            stagger={0.09}
            className="mob-stats-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-borderSoft border-y border-borderSoft"
          >
            {LEDGER_METRICS.map((metric, idx) => (
              <StaggerItem
                key={metric.id}
                y={22}
                className="group py-6 sm:py-8 sm:px-6 first:sm:pl-0 last:sm:pr-0 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="mob-stats-num flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-sage">
                    0{idx + 1}
                  </span>
                  <span className="h-px w-8 bg-gold/60 transition-all duration-300 group-hover:w-12 group-hover:bg-gold" aria-hidden="true" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold tracking-tight text-deep tabular-nums leading-tight group-hover:text-forest transition-colors">
                  <AnimatedCounter value={metric.value} />
                </div>
                <p className="mt-2 text-sm sm:text-base font-bold text-charcoal leading-snug">
                  {metric.label}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-muted leading-relaxed">
                  {metric.detail}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 3. Interactive Commodity Index + Preview Plate */}
      <CommodityIndex />

      {/* 4. Horizontal 4-Stage Interactive Export Workflow Rail */}
      <ExportJourneyRail />

      {/* 5. Open Editorial Two-Entities Structure (Hairline-Divided Rows, Minimal Cards) */}
      <section className="mob-section bg-white py-14 sm:py-20 border-b border-borderSoft">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10 pb-6 border-b border-borderSoft">
            <Reveal className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-sage">
                Corporate Structure
              </p>
              <h2 className="text-[clamp(1.5rem,5.2vw,1.875rem)] md:text-[clamp(1.75rem,3.6vw,2.25rem)] lg:text-4xl font-semibold tracking-tight leading-tight text-deep">
                Two Entities.{' '}
                <span className="font-editorial text-[1.12em] text-forest">
                  One Trade Vision.
                </span>
              </h2>
              <AnimeDrawRule className="w-20 h-1" />
            </Reveal>

            <Link
              to="/business"
              className="group inline-flex w-fit min-h-[42px] items-center gap-2 rounded-full bg-deep px-5 py-2.5 text-sm font-semibold text-white shadow-pill-green transition-colors hover:bg-forest"
            >
              <span>Explore Our Business</span>
              <ArrowUpRight
                className="h-4 w-4 text-metallic shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="mob-entities-photo lg:col-span-4">
              <ScrollScale3D>
                <PerspectiveReveal3D rotateX={12}>
                  <InteractiveTilt3D maxTilt={5}>
                    <div className="relative aspect-[4/3] lg:aspect-[5/4] overflow-hidden rounded-lg bg-deep shadow-card-overlap">
                      <ParallaxMedia
                        src="/images/commodities/grains.jpg"
                        alt="High-resolution Indian grains and agricultural export commodities"
                        speed={26}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-deep/80 via-transparent to-transparent"
                      />
                      <p className="absolute bottom-4 left-4 text-xs font-semibold uppercase tracking-[0.18em] text-metallic">
                        Salem, Tamil Nadu &bull; Est. 2020
                      </p>
                    </div>
                  </InteractiveTilt3D>
                </PerspectiveReveal3D>
              </ScrollScale3D>
            </div>

            <StaggerGroup
              stagger={0.12}
              className="mob-swipe-track lg:col-span-8 divide-y divide-borderSoft border-y border-borderSoft"
            >
              {entities.map((entity) => (
                <StaggerItem
                  key={entity.id}
                  y={20}
                  className="py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-colors duration-200 hover:bg-white/50 px-2 rounded-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                    <div className="flex h-20 sm:h-24 w-48 sm:w-60 shrink-0 items-center justify-start">
                      <img
                        src={entity.logo}
                        alt={`${entity.name} official logo`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain object-left transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-gold">
                        {entity.role} &bull; Est. {entity.established}
                      </p>
                      <h3 className="text-xl font-bold text-deep leading-snug">
                        {entity.name}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted max-w-xl">
                        {entity.description}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/contact?entity=${entity.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold transition-colors shrink-0"
                  >
                    <span>Enquire</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* 6. Full-Width B2B Trade Desk Band with 3D Ambient Shader */}
      <section
        onPointerMove={handleCtaPointerMove}
        onPointerLeave={handleCtaPointerLeave}
        className="mob-section relative bg-deep text-white py-12 sm:py-16 border-b border-gold/25 overflow-hidden"
      >
        <Suspense fallback={null}>
          <AmbientShaderStage pointerRef={ctaPointerRef} className="opacity-75" />
        </Suspense>
        <PerspectiveReveal3D rotateX={8} className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-metallic">
                Direct Trade Desk
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight leading-tight text-white">
                Ready to Discuss Specifications?
              </h2>
              <p className="text-sm sm:text-base text-ivory/95 max-w-2xl leading-relaxed">
                Reach our Salem headquarters directly for commodity quotes, custom
                packing options, and international container schedules.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col items-stretch sm:items-start lg:items-end gap-3.5">
              <AnimeMagnetic className="block sm:inline-block">
                <Link
                  to="/contact"
                  className="group inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2 rounded-full bg-metallic px-7 py-3 text-sm sm:text-base font-semibold text-deep shadow-lg transition-colors duration-300 hover:bg-white"
                >
                  <span>Start an Enquiry</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </AnimeMagnetic>

              {primaryEntity && (
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-medium text-ivory/90">
                  <a
                    href={`tel:${primaryEntity.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 hover:text-metallic transition-colors"
                  >
                    <Phone className="h-4 w-4 text-metallic shrink-0" aria-hidden="true" />
                    <span>{primaryEntity.phone}</span>
                  </a>
                  <a
                    href={`mailto:${primaryEntity.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-metallic transition-colors break-all"
                  >
                    <Mail className="h-4 w-4 text-metallic shrink-0" aria-hidden="true" />
                    <span>{primaryEntity.email}</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </PerspectiveReveal3D>
      </section>
    </>
  );
}
