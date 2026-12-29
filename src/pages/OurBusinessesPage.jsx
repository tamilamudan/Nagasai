import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  ShieldCheck,
  Globe2,
  Ship,
  Handshake,
} from 'lucide-react';
import {
  PageSEO,
  Reveal,
  AnimatedCounter,
  AnimeDrawRule,
  AnimeMagnetic,
  InteractiveTilt3D,
  PerspectiveReveal3D,
  ScrollScale3D,
  StaggerGroup,
  StaggerItem,
  SubpageHero3D,
} from '../components/layout';
import { entities, globalCommitmentPillars, siteInfo } from '../data/companyData';

const AmbientShaderStage = lazy(() =>
  import('../components/three/AmbientShaderStage').then((m) => ({
    default: m.AmbientShaderStage,
  }))
);

const entityHighlights = {
  'nagasai-exim-corp': [
    'Established in 2020',
    'Main agricultural commodity import and export business',
    'Trusted sourcing',
    'Reliable supply',
    'International market connections',
  ],
  'nagasai-resources': [
    'Private limited company',
    'Supports international business operations',
    'Focuses on global trade and business expansion',
  ],
};

const commitmentIcons = {
  'quality-sourcing': ShieldCheck,
  'global-reach': Globe2,
  'reliable-logistics': Ship,
  'customer-service': Handshake,
};

const BUSINESS_ANCHORS = [
  { href: '#overview', label: 'Corporate Overview' },
  { href: '#corporate-directory', label: 'Entity Directory' },
  { href: '#shared-commitment', label: 'Shared Commitment' },
];

export default function OurBusinessesPage() {
  const commitmentPointerRef = useRef({ x: 0, y: 0 });
  const commitmentRectRef = useRef(null);

  const handlePointerMove = (event) => {
    const rect = commitmentRectRef.current || event.currentTarget.getBoundingClientRect();
    commitmentRectRef.current = rect;
    if (!rect.width || !rect.height) return;
    commitmentPointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  const handlePointerLeave = () => {
    commitmentRectRef.current = null;
    commitmentPointerRef.current = { x: 0, y: 0 };
  };

  return (
    <>
      <PageSEO
        title="Business | Nagasai Resources India Private Limited"
        description="One shared vision. Two focused entities: Nagasai Exim Corp and Nagasai Resources India Private Limited, based in Salem, Tamil Nadu, India."
      />

      {/* Cinematic 3D Shader + Parallax Hero */}
      <SubpageHero3D
        eyebrow="OUR BUSINESS"
        titleLight="One Shared Vision."
        titleBold="Two Focused Entities."
        description="Building on Nagasai Exim Corp's established agricultural commodity import and export foundation since 2020, and expanding international operations through Nagasai Resources India Private Limited."
        imageSrc="/images/hero/hero-shipping-port.webp"
        imageAlt="Container port terminal and global agricultural commodity logistics at twilight"
        anchors={BUSINESS_ANCHORS}
        metaRight="Salem, Tamil Nadu · Est. 2020"
        showOverlay={false}
        imageClassName="object-right"
        bgClassName="bg-[#141918]"
        shaderOpacityClass="opacity-45"
      />

      {/* Corporate Overview & Animated Telemetry Strip */}
      <section
        id="overview"
        className="relative z-20 bg-white border-y border-forest/10 scroll-mt-[84px]"
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 py-8 lg:py-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 border-l-2 border-gold pl-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                  Corporate Structure
                </p>
                <p className="mt-1 text-xl font-bold uppercase tracking-tight text-deep">
                  {siteInfo.subTagline}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Dual-entity operational structure uniting established sourcing heritage
                  with dedicated private-limited global expansion.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-3 divide-x divide-borderSoft border-y sm:border-y-0 border-borderSoft py-4 sm:py-0">
                <div className="px-2 min-[375px]:px-3 sm:px-6">
                  <span className="block text-xl min-[375px]:text-2xl sm:text-3xl font-extrabold text-deep tabular-nums">
                    <AnimatedCounter value="2020" />
                  </span>
                  <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-muted">
                    Founded in Salem
                  </span>
                </div>
                <div className="px-2 min-[375px]:px-3 sm:px-6">
                  <span className="block text-xl min-[375px]:text-2xl sm:text-3xl font-extrabold text-deep tabular-nums">
                    <AnimatedCounter value="2" />
                  </span>
                  <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-muted">
                    Focused Entities
                  </span>
                </div>
                <div className="px-3 sm:px-6">
                  <span className="block text-2xl sm:text-3xl font-extrabold text-deep tabular-nums">
                    <AnimatedCounter value="27 Years" />
                  </span>
                  <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    Founder Insight
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Side-by-Side 3D Tilt Entity Directory (No Website URLs) */}
      <section
        id="corporate-directory"
        className="mob-section bg-template-canvas bg-ivory py-14 sm:py-18 scroll-mt-[84px]"
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <Reveal className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold mb-2">
              Corporate Directory
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-deep">
              Two Pillars.{' '}
              <span className="font-editorial text-[1.12em] text-forest">
                One Heritage.
              </span>
            </h2>
            <AnimeDrawRule className="w-20 h-1 mt-3" />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            {entities.map((entity, index) => {
              const highlights = entityHighlights[entity.id] || [];
              return (
                <ScrollScale3D key={entity.id} className="h-full">
                  <PerspectiveReveal3D delay={index * 0.12} rotateX={10} className="h-full">
                    <InteractiveTilt3D maxTilt={4.5} className="h-full">
                      <article className="group h-full flex flex-col justify-between rounded-2xl border border-forest/15 border-t-4 border-t-forest bg-white/90 p-6 sm:p-8 shadow-sm transition-shadow duration-300 hover:shadow-card-overlap space-y-6">
                        <div className="space-y-6">
                          {/* Clean Logo Lockup */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-borderSoft">
                            <div className="flex h-20 sm:h-24 w-56 sm:w-64 items-center justify-start">
                              <img
                                src={entity.logo}
                                alt={`${entity.name} official logo`}
                                loading="eager"
                                decoding="async"
                                className="h-full w-full object-contain object-left transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </div>
                            <div className="flex sm:flex-col sm:items-end justify-between gap-1">
                              <span className="inline-block rounded-full bg-amberSoft/80 border border-gold/45 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.12em] text-forest">
                                {entity.role}
                              </span>
                              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                                Est. {entity.established}
                              </p>
                            </div>
                          </div>

                          {/* Entity Body */}
                          <div>
                            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-deep">
                              {entity.name}
                            </h3>
                            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-charcoal/85">
                              {entity.description}
                            </p>

                            {/* Focus Points */}
                            <StaggerGroup
                              stagger={0.08}
                              className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-borderSoft pt-5"
                            >
                              {highlights.map((item) => (
                                <StaggerItem key={item} y={14}>
                                  <div className="flex items-start gap-2.5 text-sm text-charcoal/90 transition-transform duration-200 hover:translate-x-1">
                                    <CheckCircle2
                                      className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                                      aria-hidden="true"
                                    />
                                    <span>{item}</span>
                                  </div>
                                </StaggerItem>
                              ))}
                            </StaggerGroup>
                          </div>
                        </div>

                        {/* Salem Address & Clickable Contact Links + CTA (No Website URLs) */}
                        <div className="border-t border-borderSoft pt-5 space-y-4 text-sm">
                          <div className="flex items-start gap-3 text-charcoal/90">
                            <MapPin
                              className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                              aria-hidden="true"
                            />
                            <address className="not-italic leading-relaxed">
                              {entity.address}
                            </address>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                            <div className="flex items-center gap-2.5">
                              <Phone
                                className="h-4 w-4 shrink-0 text-forest"
                                aria-hidden="true"
                              />
                              <div className="flex flex-wrap gap-x-3">
                                {entity.phones.map((num) => (
                                  <a
                                    key={num}
                                    href={`tel:${num.replace(/\s+/g, '')}`}
                                    className="font-semibold text-forest transition-colors hover:text-gold"
                                  >
                                    {num}
                                  </a>
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <Mail
                                className="h-4 w-4 shrink-0 text-forest"
                                aria-hidden="true"
                              />
                              <a
                                href={`mailto:${entity.email}`}
                                className="font-semibold text-forest transition-colors hover:text-gold break-all"
                              >
                                {entity.email}
                              </a>
                            </div>
                          </div>

                          {/* Optional Statutory & Export Registrations (hidden when empty) */}
                          {(() => {
                            const regLabels = [
                              ['CIN', entity.registrations?.cin],
                              ['GSTIN', entity.registrations?.gstin],
                              ['IEC', entity.registrations?.iec],
                              ['APEDA', entity.registrations?.apeda],
                              ['Spices Board', entity.registrations?.spicesBoard],
                            ].filter(([, val]) => Boolean(val && String(val).trim()));

                            if (regLabels.length === 0) return null;

                            return (
                              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-borderSoft pt-4 text-xs">
                                {regLabels.map(([label, val]) => (
                                  <div key={label} className="flex items-baseline gap-2">
                                    <dt className="font-bold uppercase tracking-wider text-forest">
                                      {label}:
                                    </dt>
                                    <dd className="font-mono text-charcoal/90">{val}</dd>
                                  </div>
                                ))}
                              </dl>
                            );
                          })()}

                          <div className="pt-2">
                            <Link
                              to={`/contact?entity=${entity.id}`}
                              className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-ivory px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-forest transition-all duration-200 hover:bg-deep hover:text-white hover:border-deep"
                            >
                              <span>Enquire with {entity.name}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    </InteractiveTilt3D>
                  </PerspectiveReveal3D>
                </ScrollScale3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shared Commitment Strip with Ambient 3D Wave */}
      <section
        id="shared-commitment"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="mob-section relative bg-deep text-ivory py-12 sm:py-16 overflow-hidden scroll-mt-[84px]"
      >
        <Suspense fallback={null}>
          <AmbientShaderStage pointerRef={commitmentPointerRef} className="opacity-75" />
        </Suspense>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-ivory/15 pb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-metallic">
                  Shared Commitment
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl tracking-tight text-white">
                  <span className="font-light uppercase">Quality. </span>
                  <span className="font-extrabold uppercase">Trust. Reach.</span>
                </h2>
              </div>

              <AnimeMagnetic>
                <Link
                  to="/contact"
                  className="inline-flex w-fit items-center gap-2.5 rounded-full bg-metallic px-7 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-deep shadow-lg transition-all duration-300 hover:bg-white hover:-translate-y-0.5"
                >
                  Contact Our Team
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </AnimeMagnetic>
            </div>
          </Reveal>

          <StaggerGroup
            stagger={0.08}
            className="mob-swipe-track-dark mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {globalCommitmentPillars.map((pillar) => {
              const Icon = commitmentIcons[pillar.id] || ShieldCheck;
              return (
                <StaggerItem key={pillar.id} y={18}>
                  <PerspectiveReveal3D rotateX={8}>
                    <div className="group border-t border-metallic/35 pt-5 h-full transition-transform duration-300 hover:-translate-y-1">
                      <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-metallic/15 text-metallic transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm text-ivory/90 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </PerspectiveReveal3D>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}
