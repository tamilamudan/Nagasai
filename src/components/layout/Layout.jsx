import { useReducedMotion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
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
      <BackToTopButton />
    </div>
  );
}

export default Layout;
