import { useReducedMotion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { BackToTopButton, ScrollProgressBar } from './ScrollMotion';
import { ScrollToTop } from './ScrollToTop';

/**
 * Shared application shell: scroll progress bar, skip-to-content link,
 * floating pill navbar, reliable animated main content area, editorial footer,
 * and floating back-to-top button.
 */
export function Layout({ children }) {
  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <ScrollToTop />
      <ScrollProgressBar />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-full focus:bg-gold focus:px-5 py-2.5 focus:text-sm focus:font-semibold focus:text-deep focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 overflow-x-clip focus:outline-none"
      >
        <div
          key={pathname}
          className={shouldReduceMotion ? '' : 'animate-page-enter'}
        >
          {children ?? <Outlet />}
        </div>
      </main>

      <Footer />
      <a
        href="https://wa.me/919443143390?text=Hello%20Nagasai%20Resources%2C%20I%20would%20like%20to%20enquire%20about%20agricultural%20commodities."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Nagasai Resources on WhatsApp (+91 94431 43390)"
        className="fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-40 inline-flex h-11 w-11 sm:w-auto sm:px-4 items-center justify-center gap-2 rounded-full bg-forest text-white border border-metallic/55 shadow-card-overlap transition-colors duration-200 hover:bg-deep hover:text-metallic focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
      >
        <MessageCircle className="h-5 w-5 text-metallic shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">
          WhatsApp
        </span>
      </a>
      <BackToTopButton />
    </div>
  );
}

export default Layout;
