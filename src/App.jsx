import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from './components/layout';
import HomePage from './pages/HomePage';
import AboutUsPage from './pages/AboutUsPage';
import OurBusinessesPage from './pages/OurBusinessesPage';
import ProductsPage from './pages/ProductsPage';
import GlobalTradePage from './pages/GlobalTradePage';
import QualityLogisticsPage from './pages/QualityLogisticsPage';
import ContactUsPage from './pages/ContactUsPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

export default function App() {
  const location = useLocation();

  return (
    <Layout>
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutUsPage />} />
        <Route path="/business" element={<OurBusinessesPage />} />
        <Route path="/businesses" element={<Navigate to="/business" replace />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/global-trade" element={<GlobalTradePage />} />
        <Route path="/quality-logistics" element={<QualityLogisticsPage />} />
        <Route path="/contact" element={<ContactUsPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
