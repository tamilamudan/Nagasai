import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Hotel,
  UtensilsCrossed,
  ShoppingBag,
  CheckCircle2,
  Quote,
} from 'lucide-react';
import {
  PageSEO,
  Reveal,
  AnimatedCounter,
  AnimeDrawRule,
  AnimeMagnetic,
  InteractiveTilt3D,
  ParallaxMedia,
  PerspectiveReveal3D,
  ScrollScale3D,
  StaggerGroup,
  StaggerItem,
  SubpageHero3D,
} from '../components/layout';
import { aboutContent, entities, siteInfo } from '../data/companyData';

const AmbientShaderStage = lazy(() =>
  import('../components/three/AmbientShaderStage').then((m) => ({
    default: m.AmbientShaderStage,
  }))
);

const segmentIcons = {
  Wholesalers: Building2,
  Hotels: Hotel,
  Caterers: UtensilsCrossed,
  Supermarkets: ShoppingBag,
};

const expertiseAreas = [
  'Production cycles',
  'Stock availability',
  'Government policies',
  'International trade notifications',
  'Market behaviour',
];

const ABOUT_ANCHORS = [
  { href: '#journey', label: 'Our Journey' },
  { href: '#experience', label: 'Founder Expertise' },
  { href: '#sourcing', label: 'Partnerships' },
  { href: '#vision', label: 'Vision & Mission' },
];

export default function AboutUsPage() {
  const missionPointerRef = useRef({ x: 0, y: 0 });
  const missionRectRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const handleMissionPointerMove = (event) => {
    const rect = missionRectRef.current || event.currentTarget.getBoundingClientRect();
    missionRectRef.current = rect;
    if (!rect.width || !rect.height) return;
    missionPointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  const handleMissionPointerLeave = () => {
    missionRectRef.current = null;
    missionPointerRef.current = { x: 0, y: 0 };
  };

  return (
    <>
      <PageSEO
        title="About Us | Nagasai Resources India Private Limited"
        description="Established in 2020 in Salem, Tamil Nadu, India, Nagasai Exim Corp and Nagasai Resources India Private Limited bring 27 years of founder expertise to global agricultural commodity trade."
      />

      {/* Cinematic 3D Shader + Parallax Hero (Unified Across All Subpages) */}
      <SubpageHero3D
        eyebrow={aboutContent.eyebrow}
        titleLight="Rooted in India."
        titleBold="Built for the World."
        description={aboutContent.lead}
        imageSrc="/images/hero/hero-about-heritage.webp"
        imageAlt="Indian golden paddy stalks, burlap sacks of Basmati rice, and brass scoop framed on dark slate"
        anchors={ABOUT_ANCHORS}
        metaRight="Est. 2020 · 27 Years Expertise"
        showOverlay={false}
        imageClassName="object-right"
        bgClassName="bg-[#141918]"
        shaderOpacityClass="opacity-45"
      />

      {/* Editorial Intro Strip */}
      <section className="relative z-20 bg-white border-y border-forest/10">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="lg:w-4/12 border-l-2 border-gold pl-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                Est. 2020 &middot; Salem
              </p>
              <p className="mt-1 text-lg font-bold uppercase tracking-tight text-deep">
                Tamil Nadu, India
              </p>
            </div>

            <div className="lg:w-8/12">
              <p className="text-base sm:text-lg leading-relaxed text-charcoal/85">
                Uniting 27 years of founder insight in Indian agricultural sourcing,
                market behaviour, and export compliance with dependable global supply
                from Salem, Tamil Nadu.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 1: Company Background & Our Journey (Warm Ivory) */}
      <section id="journey" className="mob-section bg-template-canvas bg-ivory py-12 sm:py-16 scroll-mt-[84px]">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                  Company Background &amp; Journey
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.08]">
                  <span className="font-light uppercase text-charcoal">From Salem&apos;s Heartland </span>
                  <span className="font-extrabold uppercase text-deep">to Global Trade</span>
                </h2>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="space-y-4 text-base leading-relaxed text-charcoal/85">
                  <p>
                    <strong className="font-semibold text-forest">Nagasai Exim Corp</strong>{' '}
                    was established in <strong className="font-semibold text-forest">2020</strong>{' '}
                    in Salem, Tamil Nadu, India, specialising in agricultural commodity imports
                    and exports, trusted sourcing, and reliable international supply.
                  </p>
                  <p>
                    Building on this established foundation,{' '}
                    <strong className="font-semibold text-forest">
                      Nagasai Resources India Private Limited
                    </strong>{' '}
                    serves as our private limited company for international business operations—created
                    to support the next phase of global trade and business expansion.
                  </p>
                </div>
              </Reveal>

              <StaggerGroup
                stagger={0.1}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-borderSoft"
              >
                {entities.map((entity) => (
                  <StaggerItem key={entity.id} y={18}>
                    <div className="border-l-2 border-gold pl-4 transition-transform duration-300 hover:translate-x-1">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold">
                        {entity.role}
                      </p>
                      <p className="mt-1 text-base font-bold text-deep">
                        {entity.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{entity.location}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>

            <div className="lg:col-span-6">
              <ScrollScale3D>
                <PerspectiveReveal3D delay={0.08} rotateX={10}>
                  <InteractiveTilt3D maxTilt={4.5}>
                    <figure className="overflow-hidden rounded-2xl border border-forest/15 bg-white p-3 shadow-sm">
                      <div className="relative overflow-hidden rounded-xl aspect-[4/3] bg-forest">
                        <ParallaxMedia
                          src={aboutContent.images.backdrop}
                          alt="Lush green and golden rice paddy fields, coconut palms, and misty hills in Salem, Tamil Nadu, India"
                          imgClassName="object-center"
                          speed={28}
                          eager
                        />
                      </div>
                      <figcaption className="mt-3 flex items-center justify-between px-2 text-xs uppercase tracking-[0.18em] text-charcoal/65">
                        <span>Salem, Tamil Nadu, India</span>
                        <span className="text-gold font-bold">Est. 2020</span>
                      </figcaption>
                    </figure>
                  </InteractiveTilt3D>
                </PerspectiveReveal3D>
              </ScrollScale3D>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Founder's Industry Experience (Pure White) */}
      <section id="experience" className="mob-section bg-white py-12 sm:py-16 border-y border-forest/10 scroll-mt-[84px]">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <ScrollScale3D>
                <PerspectiveReveal3D delay={0.08} rotateX={10}>
                  <InteractiveTilt3D maxTilt={4.5}>
                    <figure className="overflow-hidden rounded-2xl border border-forest/15 bg-ivory p-3 shadow-sm">
                      <div className="relative overflow-hidden rounded-xl aspect-[4/3] bg-ivory">
                        <ParallaxMedia
                          src={aboutContent.images.leadership}
                          alt="Overhead 7-bowl honeycomb arrangement of Indian Basmati rice, golden-amber rice, turmeric powder, dried red chillies, pulses, cereal grains, and oilseeds on warm ivory stone"
                          imgClassName="object-center"
                          speed={28}
                        />
                      </div>
                      <figcaption className="mt-3 flex items-center justify-between px-2 text-xs uppercase tracking-[0.18em] text-charcoal/65">
                        <span>Market &amp; Sourcing Intelligence</span>
                        <span className="text-forest font-bold">27 Years Experience</span>
                      </figcaption>
                    </figure>
                  </InteractiveTilt3D>
                </PerspectiveReveal3D>
              </ScrollScale3D>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                  {aboutContent.storyTitle} &amp; Leadership
                </p>
                <div className="mt-3 flex items-baseline gap-4 flex-wrap">
                  <span className="mob-experience-stat text-5xl sm:text-6xl font-extrabold text-deep tabular-nums">
                    <AnimatedCounter value="27 Years" />
                  </span>
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-charcoal/70">
                    Founder&apos;s Industry Experience
                  </span>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="space-y-4 text-base leading-relaxed text-charcoal/85">
                  <p>{aboutContent.storyParagraphs[0]}</p>
                  <p>{aboutContent.storyParagraphs[1]}</p>
                </div>
              </Reveal>

              <Reveal delay={0.14}>
                <div className="pt-4 border-t border-borderSoft">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest mb-3">
                    Core Areas of Market Expertise
                  </p>
                  <StaggerGroup
                    stagger={0.07}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6"
                  >
                    {expertiseAreas.map((area) => (
                      <StaggerItem key={area} y={12}>
                        <div className="flex items-center gap-2.5 text-sm font-medium text-charcoal transition-transform duration-200 hover:translate-x-1">
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-gold"
                            aria-hidden="true"
                          />
                          <span>{area}</span>
                        </div>
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Sourcing Expertise & Customer Relationships (Warm Ivory) */}
      <section id="sourcing" className="mob-section bg-template-canvas bg-ivory py-12 sm:py-16 scroll-mt-[84px]">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                  Sourcing Expertise &amp; Partnerships
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.08]">
                  <span className="font-light uppercase text-charcoal">Tailored Sourcing. </span>
                  <span className="font-extrabold uppercase text-deep">Dependable Supply.</span>
                </h2>
              </Reveal>

              <Reveal delay={0.08}>
                <p className="text-base leading-relaxed text-charcoal/85">
                  {aboutContent.storyParagraphs[2]} Every buyer channel brings distinct
                  requirements around consistency, packing, and dispatch timing—and our
                  sourcing relationships are structured to respond reliably.
                </p>
              </Reveal>

              <StaggerGroup
                stagger={0.08}
                className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-4 border-t border-borderSoft"
              >
                {aboutContent.customerSegments.map((segment) => {
                  const Icon = segmentIcons[segment] || Building2;
                  return (
                    <StaggerItem key={segment} y={14}>
                      <div className="group flex items-center gap-3 py-2">
                        <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest text-gold transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="text-sm sm:text-base font-bold text-deep">
                          {segment}
                        </span>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>

            <div className="lg:col-span-6">
              <ScrollScale3D>
                <PerspectiveReveal3D delay={0.08} rotateX={10}>
                  <InteractiveTilt3D maxTilt={4.5}>
                    <figure className="overflow-hidden rounded-2xl border border-forest/15 bg-white p-3 shadow-sm">
                      <div className="relative overflow-hidden rounded-xl aspect-[4/3] bg-forest">
                        <ParallaxMedia
                          src={aboutContent.images.riceSpoon}
                          alt="Fine Indian rice grain selection displayed in a wooden spoon"
                          speed={28}
                        />
                      </div>
                      <figcaption className="mt-3 flex items-center justify-between px-2 text-xs uppercase tracking-[0.18em] text-charcoal/65">
                        <span>Consistent Quality Standards</span>
                        <span className="text-gold font-bold">Global Trade</span>
                      </figcaption>
                    </figure>
                  </InteractiveTilt3D>
                </PerspectiveReveal3D>
              </ScrollScale3D>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Business Vision & Mission Block (Deep Green + Ambient 3D Wave) */}
      <section
        id="vision"
        onPointerMove={handleMissionPointerMove}
        onPointerLeave={handleMissionPointerLeave}
        className="mob-section relative bg-deep text-ivory py-14 sm:py-18 overflow-hidden scroll-mt-[84px]"
      >
        <Suspense fallback={null}>
          <AmbientShaderStage
            pointerRef={missionPointerRef}
            className="opacity-75"
          />
        </Suspense>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 text-center">
          <PerspectiveReveal3D rotateX={8}>
            <Quote className="mx-auto h-8 w-8 text-metallic/90" aria-hidden="true" />
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-metallic">
              Business Vision &amp; Mission
            </p>
            <AnimeDrawRule className="mx-auto w-20 h-1 mt-4" color="#F0D478" />
            <blockquote className="mt-6 font-serif text-2xl sm:text-3xl lg:text-4xl font-medium italic leading-relaxed text-white">
              &ldquo;{siteInfo.mission}&rdquo;
            </blockquote>
            <p className="mt-6 text-xs sm:text-sm uppercase tracking-[0.22em] text-silver">
              {siteInfo.subTagline} &bull; {siteInfo.motto}
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <AnimeMagnetic>
                <Link
                  to="/business"
                  className="inline-flex items-center gap-2 rounded-full bg-metallic px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-deep shadow-lg transition-all duration-300 hover:bg-white hover:-translate-y-0.5"
                >
                  Explore Our Business
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </AnimeMagnetic>
              <AnimeMagnetic>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/60 px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-white transition-all duration-300 hover:border-metallic hover:text-metallic"
                >
                  View Product Portfolio
                </Link>
              </AnimeMagnetic>
            </div>
          </PerspectiveReveal3D>
        </div>
      </section>
    </>
  );
}
