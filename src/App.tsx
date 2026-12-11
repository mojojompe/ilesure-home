import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

const HomePage = lazy(() => import('./pages/HomePage').then(module => ({ default: module.HomePage })));
const ChatbotPage = lazy(() => import('./pages/ChatbotPage').then(module => ({ default: module.ChatbotPage })));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage').then(module => ({ default: module.DiscoverPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(module => ({ default: module.AboutPage })));
const AgentsPage = lazy(() => import('./pages/AgentsPage').then(module => ({ default: module.AgentsPage })));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage').then(module => ({ default: module.ReviewsPage })));
const ReviewEditPage = lazy(() => import('./pages/ReviewEditPage').then(module => ({ default: module.ReviewEditPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then(module => ({ default: module.FaqPage })));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage').then(module => ({ default: module.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage').then(module => ({ default: module.TermsOfServicePage })));
const CookiePolicyPage = lazy(() => import('./pages/CookiePolicyPage').then(module => ({ default: module.CookiePolicyPage })));
const SupportPage = lazy(() => import('./pages/SupportPage').then(module => ({ default: module.SupportPage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then(module => ({ default: module.BlogPage })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then(module => ({ default: module.BlogPostPage })));
const CareerDetailPage = lazy(() => import('./pages/CareerDetailPage').then(module => ({ default: module.CareerDetailPage })));
const CareersPage = lazy(() => import('./pages/CareersPage').then(module => ({ default: module.CareersPage })));
const PressPage = lazy(() => import('./pages/PressPage').then(module => ({ default: module.PressPage })));
const ContactUsPage = lazy(() => import('./pages/ContactUsPage').then(module => ({ default: module.ContactUsPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(module => ({ default: module.NotFoundPage })));

import { CookieConsentModal } from './components/layout/CookieConsentModal';
import { DisclaimerModal } from './components/layout/DisclaimerModal';
import { GlobalSpinner } from './components/ui/GlobalSpinner';

import { NoiseTextureOverlay } from './components/effects/NoiseTextureOverlay';
import { ScrollToTop } from './components/effects/ScrollToTop';
// SECURITY-FIX (H-M1): consent-gated loader for the third-party Google Translate script.
import { GoogleTranslate } from './components/effects/GoogleTranslate';

function App() {
  const location = useLocation();

  // Send a constant ping to the backend to keep the Render free plan active
  useEffect(() => {
    const pingBackend = () => {
      fetch('https://api.ilesure.com/api/v1/health').catch(() => {});
    };
    // Ping immediately on load
    pingBackend();
    // Ping every 14 minutes (Render sleeps after 15 mins of inactivity)
    const interval = setInterval(pingBackend, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen font-sans">
      <ScrollToTop />
      {/* Global Effects */}
      <NoiseTextureOverlay />
      <CookieConsentModal />
      {/* SECURITY-FIX (H-M1): loads Google Translate only after cookie consent is accepted. */}
      <GoogleTranslate />
      <DisclaimerModal />

      <AnimatePresence mode="wait">
        <Suspense fallback={<GlobalSpinner />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/reviews/edit/:token" element={<ReviewEditPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/chat" element={<ChatbotPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/careers/:id" element={<CareerDetailPage />} />
            <Route path="/press" element={<PressPage />} />
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/cookie-policy" element={<CookiePolicyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </div>
  );
}

export default App;
