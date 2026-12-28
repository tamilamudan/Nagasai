import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { entities, siteInfo } from '../../data/companyData';
import { LiquidWaveBackdrop } from './LiquidWaveBackdrop';
import { StaggerGroup, StaggerItem } from './ScrollMotion';

const EXPLORE_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/business', label: 'Business' },
  { path: '/products', label: 'Products' },
  { path: '/global-trade', label: 'Global Trade' },
  { path: '/quality-logistics', label: 'Logistics' },
  { path: '/contact', label: 'Contact Us' },
];

/**
 * Distinct obsidian corporate footer separated cleanly from every page's closing band,
 * maintaining visual unity with emerald/gold wave accents and tab-matched Explore links.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const [openEntityIds, setOpenEntityIds] = useState({});

  const toggleEntity = (id) => {
    setOpenEntityIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <footer className="relative bg-[#050D0A] text-ivory border-t-2 border-metallic/75 overflow-hidden">
      <LiquidWaveBackdrop variant="footer" className="opacity-85" />
      <div className="mob-footer-inner relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 pt-20 pb-20 sm:pb-10 lg:pt-24 lg:pb-10">
        <StaggerGroup
          stagger={0.11}
          margin="0px 0px -30px 0px"
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
        >
          {/* Left Column: Larger Fitted Logo Badge & Mission */}
          <StaggerItem y={16} className="mob-footer-brand lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="mob-footer-logo-wrap inline-flex w-full max-w-[330px] items-center justify-center rounded-2xl bg-white px-4 py-3 shadow-card-overlap border border-metallic/35 transition-transform duration-300 hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <img
                src="/logos/nagasai-resources-navbar.png"
                alt="Nagasai Resources India Private Limited"
                className="mob-footer-logo-img h-16 sm:h-20 w-full object-contain"
              />
            </Link>

            <p className="mob-footer-mission text-sm sm:text-base leading-relaxed text-ivory/90 max-w-md">
              {siteInfo.mission}
            </p>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-metallic hover:text-white transition-colors"
            >
              <span>Let&apos;s work together</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </StaggerItem>

          {/* Explore Links — Exact Match with Top Navigation Tabs */}
          <StaggerItem y={16} className="lg:col-span-2">
            <h2 className="text-xs font-bold tracking-[0.16em] text-metallic uppercase mb-4">
              Explore
            </h2>
            <ul className="mob-footer-explore-list grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-2.5">
              {EXPLORE_LINKS.map((route) => (
                <li key={route.path}>
                  <Link
                    to={route.path}
                    className="inline-flex min-h-[36px] sm:min-h-0 items-center text-sm font-medium text-ivory/90 hover:text-metallic transition-colors"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Get in Touch — Both Entities */}
          <StaggerItem y={16} className="lg:col-span-6 space-y-4">
            <h2 className="text-xs font-bold tracking-[0.16em] text-metallic uppercase">
              Get in Touch
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-6">
              {entities.map((entity) => {
                const isOpen = Boolean(openEntityIds[entity.id]);
                const panelId = `footer-entity-panel-${entity.id}`;

                return (
                  <div
                    key={entity.id}
                    className="mob-footer-entity space-y-2.5 pt-4 border-t border-white/15"
                  >
                    {/* Mobile (< 768px) Tap-to-Open Row */}
                    <button
                      type="button"
                      onClick={() => toggleEntity(entity.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="md:hidden mob-footer-entity-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
                    >
                      <span className="text-sm font-bold text-white leading-snug">
                        {entity.name}
                      </span>
                      <ChevronDown
                        className="mob-footer-entity-chevron h-4 w-4 text-metallic shrink-0"
                        aria-hidden="true"
                      />
                    </button>

                    {/* Desktop & Tablet (>= 768px) Always-Visible Heading */}
                    <div className="hidden md:block">
                      <h3 className="text-base font-bold text-white leading-snug">
                        {entity.name}
                      </h3>
                      <p className="mt-0.5 text-xs uppercase tracking-[0.12em] text-ivory/85">
                        {entity.role}
                      </p>
                    </div>

                    {/* Collapsible on Mobile (< 768px), Always Open on Desktop/Tablet (>= 768px) */}
                    <div
                      id={panelId}
                      data-open={isOpen ? 'true' : 'false'}
                      className="mob-footer-entity-panel md:!block md:!opacity-100 md:!transform-none"
                    >
                      <div className="mob-footer-entity-panel-inner space-y-2 text-xs sm:text-sm text-ivory/95">
                        <p className="md:hidden text-xs uppercase tracking-[0.12em] text-metallic/90 pb-1">
                          {entity.role}
                        </p>
                        <div className="flex items-start gap-2.5">
                          <MapPin className="h-4 w-4 text-metallic shrink-0 mt-1" aria-hidden="true" />
                          <span className="leading-relaxed">{entity.address}</span>
                        </div>

                        {entity.phones.map((phone) => (
                          <a
                            key={phone}
                            href={`tel:${phone.replace(/\s+/g, '')}`}
                            className="flex min-h-[40px] sm:min-h-0 items-center gap-2.5 text-ivory/95 hover:text-metallic transition-colors"
                          >
                            <Phone className="h-4 w-4 text-metallic shrink-0" aria-hidden="true" />
                            <span>{phone}</span>
                          </a>
                        ))}

                        <a
                          href={`mailto:${entity.email}`}
                          className="flex min-h-[40px] sm:min-h-0 items-center gap-2.5 text-ivory/95 hover:text-metallic transition-colors break-all"
                        >
                          <Mail className="h-4 w-4 text-metallic shrink-0" aria-hidden="true" />
                          <span>{entity.email}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </StaggerItem>
        </StaggerGroup>

        {/* Bottom Copyright Bar */}
        <div className="mob-footer-copyright mt-14 pt-7 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 sm:pr-14 text-sm sm:text-base text-silver">
          <p className="text-center sm:text-left">
            &copy; {currentYear} Nagasai Resources India Private Limited &amp; Nagasai Exim Corp. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5 text-ivory/85 font-medium">
            <Link
              to="/privacy-policy"
              className="hover:text-metallic transition-colors underline underline-offset-4 decoration-white/25"
            >
              Privacy Policy (Draft)
            </Link>
            <span>Salem, Tamil Nadu, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
