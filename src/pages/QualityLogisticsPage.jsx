import { Link } from 'react-router-dom';
import {
  Anchor,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  FileText,
  Package,
  Scale,
  ShieldCheck,
  Ship,
  SlidersHorizontal,
  Truck,
  Users,
} from 'lucide-react';
import {
  PageSEO,
  Reveal,
  AnimatedCounter,
  AnimeDrawRule,
  AnimeMagnetic,
  AnimeStagger,
  AnimeTicker,
  InteractiveTilt3D,
  ParallaxMedia,
  PerspectiveReveal3D,
  ScrollScale3D,
  SubpageHero3D,
} from '../components/layout';
import { qualityLogisticsData } from '../data/companyData';

const COMMITMENT_ICONS = {
  'quality-assurance': ShieldCheck,
  'trusted-suppliers': Users,
  'competitive-pricing': DollarSign,
  transparency: Scale,
  'efficient-logistics': Truck,
  'tailored-sourcing': SlidersHorizontal,
};

const LOGISTICS_TICKER = [
  '900–1,000 Annual Containers',
  'Containerised Ocean Freight',
  'Break-Bulk Cargo Capability',
  'Tailored Buyer Packing',
  'HACCP · ISO 22000 · FSSC 22000 · FSSAI · GMP (TUV)',
  'Pre-Shipment Quality Inspection',
];

const LOGISTICS_ANCHORS = [
  { href: '#volume', label: 'Maritime Volume' },
  { href: '#freight', label: 'Shipping Capability' },
  { href: '#commitments', label: 'Quality Commitment' },
  { href: '#standards', label: 'Food Safety Standards' },
];

export default function QualityLogisticsPage() {
  const {
    annualContainerHandling,
    shippingCapabilities,
    shippingSummary,
    commitmentEyebrow,
    commitmentHeadline,
    commitmentSummary,
    qualityCommitments,
    foodSafetyStandards,
    standardsNote,
  } = qualityLogisticsData;

  const featuredShipping = shippingCapabilities.filter((item) => item.image);
  const tailoredPacking = shippingCapabilities.find(
    (item) => item.id === 'tailored-packing'
  );
  const tradeSupport = shippingCapabilities.find(
    (item) => item.id === 'trade-support'
  );

  const supportCapabilities = [
    {
      id: 'tailored-packing',
      title: tailoredPacking?.title || 'Tailored Packing',
      description:
        tailoredPacking?.description ||
        'Packing options designed around product and buyer requirements.',
      icon: Package,
    },
    {
      id: 'trade-support',
      title: tradeSupport?.title || 'Trade Support',
      description:
        'Flexible payment solutions and timely dispatch coordinated across international trade corridors.',
      icon: Anchor,
    },
    {
      id: 'professional-documentation',
      title: 'Professional Documentation',
      description:
        'Dependable export and trade documentation support prepared accurately from sourcing through shipment.',
      icon: FileText,
    },
  ];

  return (
    <>
      <PageSEO
        title="Quality & Logistics | Nagasai Resources India Private Limited"
        description="Scale with certainty through containerised and break-bulk shipping capability, 900–1,000 annual container handling, tailored packing, trade documentation support, and listed food safety standards."
      />

      {/* Cinematic 3D Shader + Parallax Maritime Hero */}
      <SubpageHero3D
        eyebrow="SHIPPING & QUALITY"
        titleLight="Scale With"
        titleBold="Certainty."
        description={shippingSummary}
        imageSrc="/images/hero/hero-logistics-freight.webp"
        imageAlt="Deep-sea containerised ocean freight vessel steaming across calm dark water at twilight"
        anchors={LOGISTICS_ANCHORS}
        metaRight="900–1,000 Containers / Year"
        showOverlay={false}
        imageClassName="object-right"
        bgClassName="bg-[#141918]"
        shaderOpacityClass="opacity-45"
      />

      {/* Subtle Maritime Scale Strip */}
      <div className="bg-deep text-ivory/90 border-b border-gold/30 py-2.5">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 text-xs font-medium tracking-wide flex flex-wrap items-center justify-between gap-2">
          <span>Containerised &amp; Break-Bulk Ocean Freight &bull; Tailored Packing &amp; Documentation</span>
          <span className="text-metallic font-semibold">HACCP &middot; ISO 22000 &middot; FSSC 22000 &middot; FSSAI &middot; GMP (TUV)</span>
        </div>
      </div>

      {/* Annual Container Volume Band */}
      <section id="volume" className="bg-white border-b border-borderSoft py-10 lg:py-12 scroll-mt-24">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <PerspectiveReveal3D rotateX={7}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 border-l-2 border-gold pl-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                {annualContainerHandling.label}
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-sans text-3xl sm:text-5xl font-extrabold text-deep tracking-tight tabular-nums whitespace-nowrap">
                  <AnimatedCounter value={annualContainerHandling.value} />
                </span>
                <span className="text-xs uppercase tracking-[0.16em] text-muted font-semibold">
                  {annualContainerHandling.unit}
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Reveal delay={0.08}>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-gold mb-1.5">
                  PROVEN MARITIME VOLUME
                </p>
                <h2 className="font-sans text-2xl sm:text-3xl font-bold text-deep leading-snug">
                  Coordinated Ocean Freight &amp; Trade Execution
                </h2>
                <p className="mt-2 text-sm sm:text-base text-charcoal/80 leading-relaxed max-w-2xl">
                  From containerised agricultural exports to break-bulk
                  consignments, our operations coordinate packing, port
                  handling, timely dispatch, and documentation across
                  international trade lanes.
                </p>
              </Reveal>
            </div>
          </div>
          </PerspectiveReveal3D>
        </div>
      </section>

      {/* SHIPPING CAPABILITY Section (3D Tilt Photography + Open Support Columns) */}
      <section id="freight" className="mob-section bg-ivory text-charcoal py-14 md:py-20 scroll-mt-24">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold mb-2">
                SHIPPING CAPABILITY
              </p>
              <h2 className="font-sans text-[clamp(1.5rem,5.2vw,1.875rem)] md:text-[clamp(1.75rem,3.6vw,2.25rem)] lg:text-4xl font-semibold text-deep leading-tight">
                Structured Freight &amp;{' '}
                <span className="font-editorial text-[1.12em] text-forest">
                  Trade Execution.
                </span>
              </h2>
              <AnimeDrawRule className="w-20 h-1 mt-3 mb-3" />
              <p className="text-base text-charcoal/80 leading-relaxed">
                Every shipment is supported by flexible cargo modes,
                buyer-agreed packaging, and clear documentation.
              </p>
            </div>
          </Reveal>

          {/* Featured Visual Logistics Columns with ScrollScale3D + 3D Tilt + Parallax */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {featuredShipping.map((item, idx) => (
              <ScrollScale3D key={item.id}>
                <PerspectiveReveal3D delay={idx * 0.09} rotateX={10}>
                  <article className="group flex flex-col border-b border-borderSoft pb-6">
                    <InteractiveTilt3D maxTilt={5}>
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-deep/10 shadow-card-overlap">
                        <ParallaxMedia
                          src={item.image}
                          alt={`${item.title} — Nagasai Resources global maritime logistics`}
                          speed={22}
                          imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-deep/55 via-transparent to-transparent"
                        />
                        <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3 py-1 bg-deep/90 text-metallic text-xs font-bold uppercase tracking-[0.12em] border border-gold/35 rounded-full">
                          <Ship className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Maritime Freight</span>
                        </span>
                      </div>
                    </InteractiveTilt3D>

                    <div className="pt-5">
                      <h3 className="font-sans text-xl sm:text-2xl font-bold text-deep">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-base text-charcoal/80 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </article>
                </PerspectiveReveal3D>
              </ScrollScale3D>
            ))}
          </div>

          {/* Open 3-Column Support Capabilities Strip */}
          <AnimeStagger
            staggerMs={75}
            distance={16}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2"
          >
            {supportCapabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.id} className="border-t-2 border-forest/25 pt-5 flex flex-col">
                  <div className="flex items-center gap-3 mb-2.5">
                    <Icon className="w-5 h-5 text-gold shrink-0" aria-hidden="true" />
                    <h3 className="font-sans text-lg font-bold text-deep">
                      {cap.title}
                    </h3>
                  </div>
                  <p className="text-sm text-charcoal/80 leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              );
            })}
          </AnimeStagger>
        </div>
      </section>

      {/* QUALITY COMMITMENT Section */}
      <section id="commitments" className="mob-section bg-white text-charcoal py-14 md:py-20 border-t border-borderSoft scroll-mt-24">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold mb-2">
                {commitmentEyebrow}
              </p>
              <h2 className="font-sans text-[clamp(1.5rem,5.2vw,1.875rem)] md:text-[clamp(1.75rem,3.6vw,2.25rem)] lg:text-4xl font-semibold text-deep leading-tight">
                {commitmentHeadline}
              </h2>
              <AnimeDrawRule className="w-20 h-1 mt-3 mb-3" />
              <p className="text-base text-charcoal/80 leading-relaxed">
                {commitmentSummary}
              </p>
            </div>
          </Reveal>

          <AnimeStagger
            staggerMs={65}
            distance={16}
            className="mob-swipe-track grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8 border-t border-borderSoft pt-8"
          >
            {qualityCommitments.map((item, idx) => {
              const Icon = COMMITMENT_ICONS[item.id] || ClipboardCheck;
              return (
                <div key={item.id} className="group border-b border-borderSoft pb-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className="w-5 h-5 text-gold shrink-0"
                        aria-hidden="true"
                      />
                      <h3 className="font-sans text-lg font-bold text-deep">
                        {item.title}
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-muted font-bold">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="text-sm text-charcoal/80 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </AnimeStagger>
        </div>
      </section>

      {/* FOOD SAFETY & QUALITY STANDARDS Section */}
      <section id="standards" className="mob-section bg-deep text-ivory py-14 md:py-20 border-t border-gold/25 scroll-mt-24">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-metallic mb-2">
                  FOOD SAFETY &amp; QUALITY STANDARDS
                </p>
                <h2 className="font-sans text-[clamp(1.5rem,5.2vw,1.875rem)] md:text-[clamp(1.75rem,3.6vw,2.25rem)] lg:text-4xl font-semibold text-white leading-tight">
                  Standards &amp;{' '}
                  <span className="font-editorial text-[1.12em] text-metallic">
                    Certifications.
                  </span>
                </h2>
                <p className="mt-3 text-base text-ivory/95 leading-relaxed">
                  {standardsNote}
                </p>
              </div>

              <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wide text-metallic self-start lg:self-end">
                <Award className="w-4 h-4 text-metallic shrink-0" aria-hidden="true" />
                <span>{standardsNote}</span>
              </div>
            </div>
          </Reveal>

          <AnimeStagger
            staggerMs={65}
            distance={14}
            className="mob-swipe-track-dark grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 border-t border-metallic/25 pt-8"
          >
            {foodSafetyStandards.map((standard) => (
              <div key={standard.id} className="border-l-2 border-metallic/65 pl-4 py-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-metallic shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-xs uppercase tracking-[0.12em] text-ivory/85 font-semibold">
                    Standard
                  </span>
                </div>
                <h3 className="font-sans text-lg font-bold text-white leading-snug">
                  {standard.name}
                </h3>
                <p className="mt-1.5 text-xs text-ivory/90 leading-relaxed">
                  {standard.detail}
                </p>
                {standard.certificateNumber && (
                  <p className="mt-2 text-xs font-mono text-metallic">
                    Cert. No: {standard.certificateNumber}
                  </p>
                )}
              </div>
            ))}
          </AnimeStagger>

          {/* Closing Action Strip */}
          <PerspectiveReveal3D delay={0.1} rotateX={8}>
            <div className="mt-12 pt-10 border-t border-metallic/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <p className="text-sm sm:text-base text-ivory/95 max-w-2xl">
                Need containerised dispatch schedules, tailored packaging
                options, or export documentation details? Connect with our trade
                team.
              </p>
              <AnimeMagnetic>
                <Link
                  to="/contact?type=Bulk+%2F+Containerised+Order"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-metallic hover:bg-white text-deep text-sm font-bold tracking-wide rounded-full shadow-lg transition-colors duration-200 self-start sm:self-auto shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Discuss Logistics &amp; Supply</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </AnimeMagnetic>
            </div>
          </PerspectiveReveal3D>
        </div>
      </section>
    </>
  );
}
