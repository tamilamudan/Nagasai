import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Mail, Menu, Phone, X } from 'lucide-react';
import { preloadRoute } from '../../App';
import { entities, siteInfo } from '../../data/companyData';

const CENTER_NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/business', label: 'Business' },
  { path: '/products', label: 'Products' },
  { path: '/global-trade', label: 'Global Trade' },
  { path: '/quality-logistics', label: 'Logistics' },
];

const MOBILE_NAV_ITEMS = siteInfo.routes.map((route) => ({
  ...route,
  displayLabel: route.path === '/contact' ? 'Contact Us' : route.label,
}));

/**
 * Clean executive navbar inspired by modern editorial layouts:
 * crisp brand logo on the left, larger floating pill menu in the center
 * with an animated active indicator, and a prominent dark-green CTA on the right.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const toggleButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY >= 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpenRef.current) {
        toggleButtonRef.current?.focus();
      }
      wasOpenRef.current = false;
      return undefined;
    }

    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const primaryEntity = entities[1] || entities[0];

  return (
    <>
      <motion.header
        initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transform-gpu transition-colors duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-borderSoft shadow-[0_8px_28px_-16px_rgba(16,40,32,0.16)]'
            : 'bg-white/95 backdrop-blur-md border-b border-borderSoft/70'
        }`}
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-6 xl:px-10">
          <div className="flex h-[70px] sm:h-[76px] lg:h-[84px] items-center justify-between gap-3 xl:gap-4">
            {/* Left Brand Logo */}
            <Link
              to="/"
              className="group flex items-center gap-2 sm:gap-3.5 lg:gap-2.5 xl:gap-3.5 shrink-0 rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              aria-label="Nagasai Resources India Private Limited — Home"
            >
              <img
                src="/logos/nagasai-resources-emblem.png"
                alt=""
                aria-hidden="true"
                className="h-9 min-[375px]:h-10 sm:h-12 lg:h-11 xl:h-14 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="h-7 min-[375px]:h-8 sm:h-10 lg:h-9 xl:h-12 w-[1.5px] bg-charcoal/80 shrink-0"
              />
              <span className="flex flex-col justify-center leading-none">
                <span className="text-[12.5px] min-[375px]:text-[14px] sm:text-[17px] lg:text-[15px] xl:text-[21px] font-bold tracking-[0.03em] sm:tracking-[0.04em] text-charcoal uppercase whitespace-nowrap">
                  Nagasai Resources
                </span>
                <span className="mt-1 sm:mt-1.5 text-[11px] min-[375px]:text-xs sm:text-[12.5px] lg:text-xs xl:text-[14.5px] font-semibold tracking-[0.06em] sm:tracking-[0.08em] text-charcoal/90 uppercase whitespace-nowrap">
                  India Pvt Ltd
                </span>
              </span>
            </Link>

            {/* Center Open Horizontal Navigation (Desktop — Zero Pill Container) */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-6 xl:gap-8"
            >
              {CENTER_NAV_ITEMS.map((item) => {
                const isActive =
                  item.path === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.path);

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onMouseEnter={() => preloadRoute(item.path)}
                    onFocus={() => preloadRoute(item.path)}
                    className={`group relative py-2 whitespace-nowrap text-xs xl:text-sm font-semibold tracking-[0.02em] transition-colors duration-[250ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 rounded-sm ${
                      isActive
                        ? 'text-deep'
                        : 'text-charcoal/75 hover:text-gold'
                    }`}
                  >
                    <span className="relative z-10">{item.label}</span>

                    {/* Left-to-right hover underline on inactive links */}
                    {!isActive && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-gold origin-left scale-x-0 transition-transform duration-[250ms] ease-out group-hover:scale-x-100"
                      />
                    )}

                    {/* Sliding active underline indicator (Framer Motion layoutId) */}
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0.01 }
                            : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
                        }
                        className="pointer-events-none absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-deep via-gold to-gold"
                        aria-hidden="true"
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* Right Prominent CTA Button (Desktop) */}
            <div className="hidden lg:flex items-center shrink-0">
              <Link
                to="/contact"
                onMouseEnter={() => preloadRoute('/contact')}
                onFocus={() => preloadRoute('/contact')}
                className={`group inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 xl:px-6 py-2.5 text-xs xl:text-sm font-semibold transform-gpu transition-all duration-[250ms] ease-out shadow-pill-green hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 ${
                  pathname === '/contact'
                    ? 'bg-gold text-deep'
                    : 'bg-deep text-white hover:bg-forest'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    pathname === '/contact' ? 'bg-deep' : 'bg-metallic'
                  }`}
                  aria-hidden="true"
                />
                <span>Contact Us</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-[250ms] ease-out group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Mobile / Tablet Menu Trigger */}
            <button
              ref={toggleButtonRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden inline-flex items-center justify-center rounded-full h-11 w-11 bg-deep text-white hover:bg-forest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            >
              {mobileOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-[60] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-deep/70 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.aside
              id="mobile-nav-drawer"
              initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-deep text-ivory border-l border-white/10 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between px-5 h-[76px] border-b border-white/10">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <img
                      src="/logos/nagasai-resources-emblem.png"
                      alt="Nagasai Resources Emblem"
                      className="h-10 w-10 object-contain"
                    />
                    <div className="flex flex-col leading-none">
                      <span className="text-sm font-bold tracking-[0.12em] text-white uppercase">
                        Nagasai Resources
                      </span>
                      <span className="mt-1 text-xs font-medium tracking-[0.14em] text-metallic uppercase">
                        India Pvt Ltd
                      </span>
                    </div>
                  </Link>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="rounded-full p-2.5 text-ivory/90 hover:text-metallic hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <X className="h-6 w-6" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile Navigation Links" className="px-6 py-6 flex flex-col gap-1">
                  {MOBILE_NAV_ITEMS.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      onTouchStart={() => preloadRoute(item.path)}
                      onFocus={() => preloadRoute(item.path)}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between py-4 px-4 rounded-xl text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                          isActive
                            ? 'text-deep bg-metallic font-semibold'
                            : 'text-ivory/90 hover:text-white hover:bg-white/10'
                        }`
                      }
                    >
                      <span>{item.displayLabel}</span>
                      <ArrowUpRight className="h-4 w-4 opacity-70" aria-hidden="true" />
                    </NavLink>
                  ))}
                </nav>
              </div>

              {primaryEntity && (
                <div className="px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-forest/35 space-y-3">
                  <p className="text-xs font-semibold tracking-[0.18em] text-metallic uppercase">
                    Direct Trade Desk
                  </p>
                  <p className="text-sm text-ivory/85 leading-relaxed">
                    {primaryEntity.name}
                    <br />
                    {primaryEntity.location}
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {primaryEntity.phones?.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="flex min-h-[44px] items-center gap-3 text-[15px] text-ivory hover:text-metallic transition-colors"
                      >
                        <Phone className="h-4 w-4 text-metallic shrink-0" aria-hidden="true" />
                        <span>{phone}</span>
                      </a>
                    ))}
                    <a
                      href={`mailto:${primaryEntity.email}`}
                      className="flex min-h-[44px] items-center gap-3 text-[15px] text-ivory hover:text-metallic transition-colors break-all"
                    >
                      <Mail className="h-4 w-4 text-metallic shrink-0" aria-hidden="true" />
                      <span>{primaryEntity.email}</span>
                    </a>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
