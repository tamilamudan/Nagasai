import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from './components/layout';
import HomePage from './pages/HomePage';

const routeLoaders = {
  '/about': () => import('./pages/AboutUsPage'),
  '/business': () => import('./pages/OurBusinessesPage'),
  '/products': () => import('./pages/ProductsPage'),
  '/global-trade': () => import('./pages/GlobalTradePage'),
  '/quality-logistics': () => import('./pages/QualityLogisticsPage'),
  '/contact': () => import('./pages/ContactUsPage'),
};

const prefetched = new Set();
export function preloadRoute(path) {
  const loader = routeLoaders[path];
  if (loader && !prefetched.has(path)) {
    prefetched.add(path);
    loader();
  }
}

const AboutUsPage = lazy(routeLoaders['/about']);
const OurBusinessesPage = lazy(routeLoaders['/business']);
const ProductsPage = lazy(routeLoaders['/products']);
const GlobalTradePage = lazy(routeLoaders['/global-trade']);
const QualityLogisticsPage = lazy(routeLoaders['/quality-logistics']);
const ContactUsPage = lazy(routeLoaders['/contact']);

export default function App() {
  const location = useLocation();

  // Idle-prefetch subpage chunks after initial paint so navigation has no blank gap
  useEffect(() => {
    const prefetchAll = () => {
      Object.keys(routeLoaders).forEach((path) => {
        if (path !== location.pathname) preloadRoute(path);
      });
    };
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetchAll, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(prefetchAll, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Layout>
      <Suspense fallback={<div className="min-h-screen bg-ivory" aria-hidden="true" />}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/business" element={<OurBusinessesPage />} />
          <Route path="/businesses" element={<Navigate to="/business" replace />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/global-trade" element={<GlobalTradePage />} />
          <Route path="/quality-logistics" element={<QualityLogisticsPage />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
