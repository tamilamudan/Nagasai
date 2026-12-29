import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Info, Search, X } from 'lucide-react';
import {
  PageSEO,
  Reveal,
  AnimeDrawRule,
  AnimeMagnetic,
  AnimeTicker,
  InteractiveTilt3D,
  ParallaxMedia,
  PerspectiveReveal3D,
  ScrollScale3D,
  SubpageHero3D,
} from '../components/layout';
import {
  products,
  productCategories,
  productDisclaimer,
} from '../data/companyData';

const AmbientShaderStage = lazy(() =>
  import('../components/three/AmbientShaderStage').then((m) => ({
    default: m.AmbientShaderStage,
  }))
);

const PRODUCT_TICKER = [
  '1121 Basmati Steam Rice',
  'White & Amber Rice Selections',
  'Golden Grain Rice',
  'Aromatic Indian Turmeric',
  'Sun-Dried Red Chillies',
  'Sugar & Pulses',
  'Fresh Onions, Vegetables & Fruits',
  'Grains & Oilseeds',
];

const CHAPTER_ANCHORS = productCategories.map((cat) => ({
  href: `#${cat.id}`,
  label: cat.name,
}));

/**
 * Renders a standard commodity card inside either the horizontal track or the grid.
 */
function ProductCard({ product, horizontal = false }) {
  return (
    <article
      className={`group flex flex-col border-b border-borderSoft pb-4 sm:pb-5 ${horizontal
        ? 'w-[78vw] sm:w-[310px] lg:w-[315px] xl:w-[340px] shrink-0 max-lg:snap-start'
        : 'h-full'
        }`}
    >
      <InteractiveTilt3D maxTilt={6.5}>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-deep/5 shadow-sm">
          <ParallaxMedia
            src={product.image}
            alt={`${product.name} — ${product.category} sourced by Nagasai Resources`}
            speed={horizontal ? 10 : 16}
            kenBurns={false}
            imgClassName="transition-transform duration-700 ease-out group-hover:scale-105 select-none pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-deep/50 via-transparent to-transparent opacity-60 group-hover:opacity-35 transition-opacity duration-300"
          />
          <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.1em] bg-deep/90 text-metallic border border-gold/35 rounded-full backdrop-blur-sm">
            {product.category}
          </span>
        </div>
      </InteractiveTilt3D>

      <div className="flex-1 flex flex-col pt-3.5 sm:pt-4">
        <h3 className="font-sans text-lg font-bold text-deep group-hover:text-forest transition-colors">
          {product.name}
        </h3>
        <p className="mt-1.5 text-sm text-charcoal/80 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Optional Product Trade Specifications (hidden when empty) */}
        {(() => {
          const specs = [
            ['Grade', product.grade],
            ['Moisture', product.moisture],
            ['Packing', product.packing],
            ['Min. Order', product.minimumOrder],
            ['HS Code', product.hsCode],
          ].filter(([, val]) => Boolean(val && String(val).trim()));

          if (specs.length === 0) return null;

          return (
            <dl className="mt-3 pt-2.5 border-t border-borderSoft/70 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
              {specs.map(([label, val]) => (
                <div key={label} className="flex items-baseline gap-1 min-w-0">
                  <dt className="font-semibold text-forest shrink-0">{label}:</dt>
                  <dd className="text-charcoal/85 truncate">{val}</dd>
                </div>
              ))}
            </dl>
          );
        })()}

        <div className="mt-3.5 pt-2.5 flex items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-[0.1em] text-muted font-semibold">
            Buyer-Agreed Packing
          </span>
          <Link
            to={`/contact?product=${encodeURIComponent(product.name)}`}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-forest hover:text-gold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
          >
            <span>Request quote</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * Reusable chapter heading strip matching editorial Products page style.
 */
function ChapterHeader({ chapter, compact = false }) {
  return (
    <Reveal>
      <div
        className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-borderSoft ${compact ? 'pb-4 mb-4' : 'pb-6 mb-8'
          }`}
      >
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-gold">
            Chapter {chapter.num} &bull; {chapter.items.length}{' '}
            {chapter.items.length === 1 ? 'Commodity' : 'Commodities'}
          </p>
          <h2 className="text-[clamp(1.5rem,5.2vw,1.875rem)] md:text-[clamp(1.75rem,3.6vw,2.25rem)] lg:text-4xl font-semibold tracking-tight text-deep">
            {chapter.name}
          </h2>
          <AnimeDrawRule className="w-16 h-1" />
          <p className="text-sm sm:text-base text-muted leading-relaxed pt-0.5">
            {chapter.subtitle}
          </p>
        </div>

        <Link
          to={`/contact?product=${encodeURIComponent(chapter.name)}`}
          className="inline-flex w-fit items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-forest hover:text-gold transition-colors shrink-0"
        >
          <span>Enquire About {chapter.name}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </Reveal>
  );
}

/**
 * Sticky horizontal scroll showcase for wide product chapters (Rice, Other Commodities).
 */
function HorizontalStickyChapter({ chapter }) {
  const trackRef = useRef(null);
  const stickyRef = useRef(null);
  const viewportRef = useRef(null);
  const rowRef = useRef(null);
  const mobileBarRef = useRef(null);
  const mobileRafRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();
  const [maxTranslate, setMaxTranslate] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const prevVRef = useRef(0);
  const currentLeftRef = useRef(0);
  const isProgrammaticRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const suppressClickRef = useRef(false);

  const rawProgress = useMotionValue(0);
  const springProgress = useSpring(rawProgress, {
    stiffness: 100,
    damping: 24,
    mass: 0.5,
    restDelta: 0.0005,
  });
  const scrollProgress = shouldReduceMotion ? rawProgress : springProgress;

  const verticalDrivenX = useTransform(
    scrollProgress,
    [0.06, 0.94],
    [0, maxTranslate],
    { clamp: true }
  );
  const barScaleX = useMotionValue(0.2);

  const syncBar = useCallback(
    (left, total) => {
      if (total <= 0) {
        barScaleX.set(1);
        return;
      }
      const ratio = Math.max(0, Math.min(1, left / total));
      barScaleX.set(0.2 + 0.8 * ratio);
    },
    [barScaleX]
  );

  // Dynamically measure overflow width so final card lands flush at right edge
  useEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !rowRef.current) return;
      const overflow = Math.max(
        0,
        rowRef.current.scrollWidth - viewportRef.current.clientWidth
      );
      setMaxTranslate(overflow);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (rowRef.current) ro.observe(rowRef.current);
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [chapter.items.length]);

  useEffect(() => {
    let rafId = 0;
    let cachedTop = 0;
    let cachedScrollable = 0;
    let isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;

    const measureTrack = () => {
      const el = trackRef.current;
      const stickyEl = stickyRef.current;
      if (!el || !stickyEl || typeof window === 'undefined') return;
      isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) {
        cachedScrollable = 0;
        return;
      }
      const rect = el.getBoundingClientRect();
      cachedTop = window.scrollY + rect.top;
      cachedScrollable = el.offsetHeight - stickyEl.offsetHeight;
    };

    const updateProgress = () => {
      rafId = 0;
      if (!isDesktop) {
        rawProgress.set(0);
        return;
      }
      if (cachedScrollable <= 0) {
        rawProgress.set(0);
        return;
      }

      const pinTop = 84;
      const clamped = Math.max(0, Math.min(1, (window.scrollY + pinTop - cachedTop) / cachedScrollable));
      rawProgress.set(clamped);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    const handleResize = () => {
      measureTrack();
      scheduleUpdate();
    };

    measureTrack();
    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
      ro = new ResizeObserver(handleResize);
      ro.observe(trackRef.current);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
    };
  }, [rawProgress, maxTranslate, chapter.items.length]);

  // Proportionally blend vertical sticky scroll with any manual horizontal offset (desktop lg+ only)
  useMotionValueEvent(verticalDrivenX, 'change', (newV) => {
    const vp = viewportRef.current;
    const oldV = prevVRef.current;
    prevVRef.current = newV;
    if (!vp || maxTranslate <= 0 || window.innerWidth < 1024) return;

    const dv = newV - oldV;
    if (Math.abs(dv) < 0.01) return;

    const cur = currentLeftRef.current;
    let nextLeft = cur;

    if (dv > 0) {
      const denom = maxTranslate - oldV;
      const ratio = denom > 0.5 ? Math.max(0, (maxTranslate - cur) / denom) : 1;
      nextLeft = Math.min(maxTranslate, cur + dv * ratio);
    } else {
      const ratio = oldV > 0.5 ? Math.max(0, cur / oldV) : 1;
      nextLeft = Math.max(0, cur + dv * ratio);
    }

    currentLeftRef.current = nextLeft;
    isProgrammaticRef.current = true;
    vp.scrollLeft = nextLeft;
    syncBar(nextLeft, maxTranslate);

    window.requestAnimationFrame(() => {
      isProgrammaticRef.current = false;
    });
  });

  // Sync manual two-finger trackpad swipes & touch scrolls back into shared state
  const handleViewportScroll = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    if (isProgrammaticRef.current) {
      isProgrammaticRef.current = false;
      return;
    }
    const left = vp.scrollLeft;
    currentLeftRef.current = left;
    syncBar(left, maxTranslate);
  }, [maxTranslate, syncBar]);

  // Support Shift + Mouse Wheel cleanly via non-passive listener while leaving vertical wheel free
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return undefined;

    const handleWheel = (e) => {
      if (maxTranslate <= 0) return;

      if (e.shiftKey && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        e.preventDefault();
        const nextLeft = Math.max(0, Math.min(maxTranslate, vp.scrollLeft + e.deltaY));
        currentLeftRef.current = nextLeft;
        vp.scrollLeft = nextLeft;
        syncBar(nextLeft, maxTranslate);
      }
    };

    vp.addEventListener('wheel', handleWheel, { passive: false });
    return () => vp.removeEventListener('wheel', handleWheel);
  }, [maxTranslate, syncBar]);

  // Mobile/Tablet (< 1024px): sync progress indicator (0% -> 100%) to horizontal scrollLeft
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return undefined;

    const updateMobileBar = () => {
      mobileRafRef.current = 0;
      const bar = mobileBarRef.current;
      if (!bar) return;
      const maxScroll = vp.scrollWidth - vp.clientWidth;
      const pct =
        maxScroll > 0
          ? Math.max(0, Math.min(100, (vp.scrollLeft / maxScroll) * 100))
          : 0;
      bar.style.width = `${pct}%`;
    };

    const scheduleMobileBar = () => {
      if (!mobileRafRef.current) {
        mobileRafRef.current = window.requestAnimationFrame(updateMobileBar);
      }
    };

    updateMobileBar();
    vp.addEventListener('scroll', scheduleMobileBar, { passive: true });
    window.addEventListener('resize', scheduleMobileBar, { passive: true });
    window.addEventListener('orientationchange', scheduleMobileBar, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMobileBar);
      ro.observe(vp);
    }

    return () => {
      if (mobileRafRef.current) {
        window.cancelAnimationFrame(mobileRafRef.current);
      }
      vp.removeEventListener('scroll', scheduleMobileBar);
      window.removeEventListener('resize', scheduleMobileBar);
      window.removeEventListener('orientationchange', scheduleMobileBar);
      if (ro) ro.disconnect();
    };
  }, [chapter.items.length, maxTranslate]);

  // Mouse click-and-drag directly on the horizontal card row
  useEffect(() => {
    const handleWindowMouseMove = (e) => {
      if (!dragRef.current.active || !viewportRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      if (!dragRef.current.moved && Math.abs(dx) > 5) {
        dragRef.current.moved = true;
        setIsDragging(true);
      }
      if (dragRef.current.moved) {
        const nextLeft = Math.max(
          0,
          Math.min(maxTranslate, dragRef.current.startLeft - dx)
        );
        currentLeftRef.current = nextLeft;
        viewportRef.current.scrollLeft = nextLeft;
        syncBar(nextLeft, maxTranslate);
      }
    };

    const handleWindowMouseUp = () => {
      if (!dragRef.current.active) return;
      if (dragRef.current.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
      dragRef.current.active = false;
      dragRef.current.moved = false;
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [maxTranslate, syncBar]);

  const handleMouseDown = useCallback((e) => {
    if (e.button !== 0 || !viewportRef.current || maxTranslate <= 0) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startLeft: viewportRef.current.scrollLeft,
      moved: false,
    };
  }, [maxTranslate]);

  const handleClickCapture = useCallback((e) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  const runwayClass =
    maxTranslate <= 0
      ? 'py-4'
      : chapter.items.length >= 6
        ? 'lg:min-h-[310vh]'
        : 'lg:min-h-[230vh]';

  return (
    <div
      ref={trackRef}
      id={chapter.id}
      className={`relative scroll-mt-24 overflow-x-clip ${runwayClass}`}
    >
      <div
        ref={stickyRef}
        className={`${
          maxTranslate > 0
            ? 'lg:sticky lg:top-[84px] lg:h-[calc(100vh-84px)] lg:flex lg:flex-col lg:justify-center'
            : ''
        } py-4 sm:py-6`}
      >
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <ChapterHeader chapter={chapter} compact />

          {maxTranslate > 0 && (
            <>
              {/* Mobile/Tablet: horizontal-scroll-synced gold/green progress bar (0% -> 100%) */}
              <div
                aria-hidden="true"
                className="lg:hidden relative h-[3px] w-full bg-borderSoft mb-5 overflow-hidden rounded-full"
              >
                <div
                  ref={mobileBarRef}
                  style={{ width: '0%' }}
                  className="h-full bg-gradient-to-r from-forest via-gold to-metallic rounded-full transition-[width] duration-75 ease-out"
                />
              </div>
              {/* Desktop: scroll-linked animated gold/green progress bar */}
              <div className="hidden lg:block relative h-[3px] w-full bg-borderSoft mb-5 overflow-hidden rounded-full">
                <motion.div
                  aria-hidden="true"
                  style={{ scaleX: barScaleX }}
                  className="absolute inset-0 origin-left bg-gradient-to-r from-forest via-gold to-metallic will-change-transform"
                />
              </div>
            </>
          )}

          {/* Direct horizontal scroll container: trackpad deltaX, Shift+Wheel, touch & mouse drag; scrollbar hidden */}
          <div
            ref={viewportRef}
            onScroll={handleViewportScroll}
            onMouseDown={handleMouseDown}
            onClickCapture={handleClickCapture}
            onDragStart={(e) => e.preventDefault()}
            style={{ touchAction: 'pan-x pan-y', WebkitOverflowScrolling: 'touch' }}
            className={`w-full overflow-x-auto scrollbar-none max-lg:snap-x max-lg:snap-mandatory select-none ${
              maxTranslate > 0
                ? isDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : ''
            }`}
          >
            <div
              ref={rowRef}
              className="flex flex-nowrap gap-6 w-max"
            >
              {chapter.items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  horizontal
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Mobile-only (< 640px / sm:hidden) horizontal carousel for Spices with
 * RAF-synced progress bar (0% -> 100%) and pan-x pan-y native touch scrolling.
 */
function MobileSpicesCarousel({ items }) {
  const scrollerRef = useRef(null);
  const barRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const el = scrollerRef.current;
    const bar = barRef.current;
    if (!el || !bar) return undefined;

    const updateProgress = () => {
      rafRef.current = 0;
      const maxScroll = el.scrollWidth - el.clientWidth;
      const pct =
        maxScroll > 0
          ? Math.max(0, Math.min(100, (el.scrollLeft / maxScroll) * 100))
          : 0;
      bar.style.width = `${pct}%`;
    };

    const scheduleUpdate = () => {
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    el.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('orientationchange', scheduleUpdate, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleUpdate);
      ro.observe(el);
    }

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
      el.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('orientationchange', scheduleUpdate);
      if (ro) ro.disconnect();
    };
  }, [items.length]);

  return (
    <div className="sm:hidden">
      {/* Progress indicator synced to scrollLeft / (scrollWidth - clientWidth) */}
      <div
        aria-hidden="true"
        className="relative h-[3px] w-full bg-borderSoft mb-5 overflow-hidden rounded-full"
      >
        <div
          ref={barRef}
          style={{ width: '0%' }}
          className="h-full bg-gradient-to-r from-forest via-gold to-metallic rounded-full transition-[width] duration-75 ease-out"
        />
      </div>

      {/* Horizontal carousel allowing both vertical page scroll (pan-y) and horizontal swipe (pan-x) */}
      <div
        ref={scrollerRef}
        style={{ touchAction: 'pan-x pan-y', WebkitOverflowScrolling: 'touch' }}
        className="w-full overflow-x-auto scrollbar-none snap-x snap-mandatory select-none"
      >
        <div className="flex flex-nowrap gap-6 w-max">
          {items.map((product) => (
            <div key={product.id} className="snap-start shrink-0">
              <ProductCard product={product} horizontal />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('');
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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const chapters = useMemo(() => {
    return productCategories
      .map((category, idx) => {
        const items = products.filter((item) => {
          if (item.categoryId !== category.id) return false;
          if (!normalizedQuery) return true;
          return (
            item.name.toLowerCase().includes(normalizedQuery) ||
            item.description.toLowerCase().includes(normalizedQuery) ||
            item.category.toLowerCase().includes(normalizedQuery)
          );
        });
        return {
          ...category,
          num: String(idx + 1).padStart(2, '0'),
          items,
        };
      })
      .filter((chapter) => chapter.items.length > 0);
  }, [normalizedQuery]);

  const totalVisible = useMemo(
    () => chapters.reduce((acc, ch) => acc + ch.items.length, 0),
    [chapters]
  );

  return (
    <>
      <PageSEO
        title="Products | Nagasai Resources India Private Limited"
        description="Explore Indian agricultural commodities sourced by Nagasai Resources India Private Limited and Nagasai Exim Corp, including Rice, Spices, Sugar, Pulses, Vegetables, Onions, Fruits, Grains, and Oilseeds."
      />

      {/* Cinematic 3D Shader + Parallax Hero (Anchor Navigation Instead of Tabs) */}
      <SubpageHero3D
        eyebrow="PRODUCT PORTFOLIO"
        titleLight="Indian Agricultural"
        titleBold="Commodities."
        description="A focused portfolio of Indian rice selections, authentic spices, and essential agricultural commodities sourced for global wholesale, foodservice, and retail markets."
        imageSrc="/images/hero/hero-products-commodities.webp"
        imageAlt="Golden 1121 Basmati rice, whole turmeric, dried red chillies, and pulses framed on dark charcoal slate"
        anchors={CHAPTER_ANCHORS}
        metaRight={`${products.length} Core Commodities`}
        showOverlay={false}
        imageClassName="object-right"
        bgClassName="bg-[#141918]"
        shaderOpacityClass="opacity-45"
      />

      {/* Subtle Category Strip Separator */}
      <div className="bg-deep text-ivory/90 border-b border-gold/30 py-2.5">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 text-xs font-medium tracking-wide flex flex-wrap items-center justify-between gap-2">
          <span>Indian Rice Selections &bull; Authentic Spices &bull; Essential Agro Commodities</span>
          <span className="text-metallic font-semibold">{products.length} Core Commodities</span>
        </div>
      </div>

      {/* Inline Search & Representative Notice Bar (No Tabs) */}
      <section className="bg-white border-b border-borderSoft py-6">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm font-medium text-charcoal/80">
              <span>
                Showing <strong className="text-deep">{totalVisible}</strong> of{' '}
                <strong className="text-deep">{products.length}</strong> commodities
              </span>
              <span className="hidden sm:inline text-borderSoft">|</span>
              <div className="flex overflow-x-auto scrollbar-none sm:flex-wrap items-center gap-2 sm:gap-4 pb-0.5 sm:pb-0">
                {productCategories.map((cat) => (
                  <a
                    key={cat.id}
                    href={`#${cat.id}`}
                    className="inline-flex min-h-[38px] items-center rounded-full border border-forest/20 bg-ivory px-3.5 py-1.5 shrink-0 sm:min-h-0 sm:border-0 sm:bg-transparent sm:p-0 sm:rounded-none text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-forest hover:text-gold transition-colors whitespace-nowrap"
                  >
                    {cat.name}
                  </a>
                ))}
              </div>
            </div>

            <div className="relative w-full md:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter rice, spices, pulses..."
                aria-label="Filter agricultural commodities"
                className="w-full min-h-[46px] rounded-full border border-borderSoft bg-ivory/70 pl-10 pr-9 py-2 text-base lg:text-sm text-charcoal placeholder:text-muted focus:border-gold focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search filter"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-deep"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div
            role="note"
            aria-label="Product specification disclaimer"
            className="flex items-start gap-3 border-l-2 border-gold pl-4 py-1 text-sm text-charcoal/85"
          >
            <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-forest">Trade &amp; Sourcing Notice: </strong>
              {productDisclaimer}
            </p>
          </div>
        </div>
      </section>

      {/* Open Continuous Editorial Chapters with Sticky Horizontal Scroll & 3D Tilt Photography */}
      <section className="mob-section bg-ivory py-10 sm:py-14 overflow-x-clip">
        <div className="space-y-12 sm:space-y-16">
          {chapters.length === 0 ? (
            <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="py-16 text-center space-y-4 border-y border-borderSoft">
                <p className="text-lg font-semibold text-deep">
                  No commodities match &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="rounded-full bg-deep px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest transition-colors"
                >
                  Show All {products.length} Commodities
                </button>
              </div>
            </div>
          ) : (
            chapters.map((chapter) => {
              const useHorizontalTrack =
                chapter.id === 'rice' || chapter.id === 'other-commodities';

              if (useHorizontalTrack) {
                return (
                  <HorizontalStickyChapter key={chapter.id} chapter={chapter} />
                );
              }

              return (
                <div
                  key={chapter.id}
                  id={chapter.id}
                  className="scroll-mt-24 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10"
                >
                  <ChapterHeader chapter={chapter} />

                  {/* Mobile Horizontal Carousel for Spices (0% -> 100% synced progress + pan-x pan-y) */}
                  <MobileSpicesCarousel items={chapter.items} />

                  {/* Tablet & Desktop 4-Column 3D Tilt Grid for compact chapters (Spices) */}
                  <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
                    {chapter.items.map((product, idx) => (
                      <ScrollScale3D key={product.id} className="h-full">
                        <PerspectiveReveal3D
                          delay={(idx % 4) * 0.06}
                          rotateX={10}
                          className="h-full"
                        >
                          <ProductCard product={product} />
                        </PerspectiveReveal3D>
                      </ScrollScale3D>
                    ))}
                  </div>
                </div>
              );
            })
          )}

          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
            <p className="pt-4 text-center text-xs text-muted tracking-wide">
              {productDisclaimer}
            </p>
          </div>
        </div>
      </section>

      {/* Closing Full-Width CTA Band with 3D Ambient Shader */}
      <section
        onPointerMove={handleCtaPointerMove}
        onPointerLeave={handleCtaPointerLeave}
        className="mob-section relative bg-deep text-ivory py-14 md:py-16 border-t border-gold/25 overflow-hidden"
      >
        <Suspense fallback={null}>
          <AmbientShaderStage pointerRef={ctaPointerRef} className="opacity-75" />
        </Suspense>
        <PerspectiveReveal3D rotateX={8} className="relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-metallic mb-2">
                SOURCING &amp; SUPPLY ENQUIRIES
              </p>
              <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-tight">
                Looking for a Reliable Commodity Supplier?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-ivory/95 leading-relaxed">
                Share your commodity requirements, target destination, and
                preferred packing format with our trade desk in Salem, Tamil
                Nadu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <AnimeMagnetic>
                <Link
                  to="/contact?type=Export+Supply"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-metallic hover:bg-white text-deep text-sm font-bold tracking-wide rounded-full shadow-lg transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </AnimeMagnetic>
              <Link
                to="/quality-logistics"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-ivory/35 hover:border-metallic text-ivory hover:text-metallic text-sm font-semibold tracking-wide rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>Quality &amp; Logistics</span>
              </Link>
            </div>
          </div>
        </PerspectiveReveal3D>
      </section>
    </>
  );
}
