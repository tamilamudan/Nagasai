import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Jumps the window synchronously to top before paint on route change,
 * overriding CSS `scroll-behavior: smooth` so scroll-triggered animations
 * on the destination page do not fire during a bottom-to-top sweep.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) return;

    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    root.scrollTop = 0;
    document.body.scrollTop = 0;

    root.style.scrollBehavior = prevBehavior;
  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
