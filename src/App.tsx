import React, { useState, useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { Language } from './types';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { WhyWaaxtu } from './components/WhyWaaxtu';
import { HowItWorks } from './components/HowItWorks';
import { HostSection } from './components/HostSection';
import { SecuritySection } from './components/SecuritySection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { BlogSection } from './components/BlogSection';
import { TrustSection } from './components/TrustSection';
import { HotelAdsCarousel } from './components/HotelAdsCarousel';
import { FaqSection } from './components/FaqSection';
import { CoverageMapSection } from './components/CoverageMapSection';
import { PartnershipSection } from './components/PartnershipSection';
import { NewsletterSection } from './components/NewsletterSection';
import { DownloadModal } from './components/DownloadModal';
import { HostRegisterModal } from './components/HostRegisterModal';
import { LegalModal } from './components/LegalModal';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LegalPage } from './components/LegalPage';
import { useSEO } from './hooks/useSEO';
import { trackSiteVisit } from './lib/tonssbase';

// Lazy-loaded admin route: never bundled in main.js
const AdminRoutePage = React.lazy(() => import('./components/AdminRoutePage'));
const ADMIN_SECRET_PATH = (import.meta.env.VITE_ADMIN_SECRET_PATH || '/gestion-waaxtu-x9k2p7m4').trim();

const NeutralNotFound: React.FC = () => (
  <main className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center bg-slate-50">
    <h1 className="text-4xl font-black text-slate-900">404</h1>
    <p className="text-sm text-slate-600 mt-2">Page introuvable.</p>
  </main>
);

const SeoRouteShell: React.FC<{
  title: string;
  description: string;
  path: string;
  children: React.ReactNode;
}> = ({ title, description, path, children }) => {
  useSEO({
    title,
    description,
    canonicalUrl: `https://waaxtu-app.online${path}`,
    isActive: true,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [path]);

  return <>{children}</>;
};

function AppContent() {
  const location = useLocation();
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    if (typeof navigator !== 'undefined') {
      const browserLanguages = navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || ''];
      for (const lang of browserLanguages) {
        if (!lang) continue;
        const normalized = lang.toLowerCase();
        if (normalized.startsWith('en')) return 'en';
        if (normalized.startsWith('fr')) return 'fr';
      }
    }
    return 'fr';
  });
  const [abVariant, setAbVariant] = useState<'A' | 'B'>('A');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);

  const [downloadModalOpen, setDownloadModalOpen] = useState<boolean>(false);
  const [hostRegisterModalOpen, setHostRegisterModalOpen] = useState<boolean>(false);
  const [contactModalOpen, setContactModalOpen] = useState<boolean>(false);
  const [legalModalOpen, setLegalModalOpen] = useState<boolean>(false);
  const [legalTab, setLegalTab] = useState<'legal' | 'privacy' | 'terms'>('legal');

  // Détection de la langue du navigateur (fr ou en) au chargement initial
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const browserLanguages = navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || ''];

      for (const lang of browserLanguages) {
        if (!lang) continue;
        const normalized = lang.toLowerCase();
        if (normalized.startsWith('en')) {
          setCurrentLang('en');
          break;
        }
        if (normalized.startsWith('fr')) {
          setCurrentLang('fr');
          break;
        }
      }
    }
  }, []);

  // Track site visit once on load
  useEffect(() => {
    trackSiteVisit();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = windowHeight > 0 ? (totalScroll / windowHeight) * 100 : 0;
      setScrollProgress(progress);
      
      // Show back to top button after scrolling past the first viewport height
      setShowBackToTop(totalScroll > window.innerHeight);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to top or section based on URL path
  useLayoutEffect(() => {
    const path = location.pathname;
    if (path === '/' || path === '/accueil' || path.startsWith('/villes/') || path.startsWith('/location/') || path.startsWith('/guide/')) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname]);

  const handleToggleABVariant = () => {
    setAbVariant((prev) => (prev === 'A' ? 'B' : 'A'));
  };

  const landingPage = (
    <>
      <HeroSection
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
        abVariant={abVariant}
        onToggleABVariant={handleToggleABVariant}
      />
      <TrustSection currentLang={currentLang} />
      <HotelAdsCarousel
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
        onOpenContact={() => setContactModalOpen(true)}
        onOpenHostRegister={() => setHostRegisterModalOpen(true)}
      />
      <WhyWaaxtu
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
      />
      <HowItWorks
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
      />
      <HostSection
        currentLang={currentLang}
        onOpenHostRegister={() => setHostRegisterModalOpen(true)}
      />
      <SecuritySection currentLang={currentLang} />
      <TestimonialsSection currentLang={currentLang} />
      <BlogSection currentLang={currentLang} />
      <CoverageMapSection currentLang={currentLang} />
      <FaqSection currentLang={currentLang} />
      <PartnershipSection
        currentLang={currentLang}
        onOpenContact={() => setContactModalOpen(true)}
      />
      <NewsletterSection currentLang={currentLang} />
    </>
  );

  return (
    <div className={`min-h-screen w-full max-w-full overflow-x-hidden font-['Plus_Jakarta_Sans',sans-serif] transition-colors ${
      highContrast ? 'bg-black text-yellow-300' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Scroll Progress Bar */}
      <div 
        className="fixed top-0 left-0 h-1 bg-orange-500 z-[100] transition-all duration-150 ease-out" 
        style={{ width: `${scrollProgress}%` }} 
      />

      {/* Header Bar */}
      <Header
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
        highContrast={highContrast}
        onToggleHighContrast={() => setHighContrast(!highContrast)}
      />

      {/* Page Routes (each menu & legal item has its own dedicated SEO page) */}
      <Routes>
        <Route path="/" element={landingPage} />
        <Route path="/accueil" element={landingPage} />
        <Route
          path="/pourquoi-waaxtu"
          element={
            <SeoRouteShell
              title="Pourquoi choisir Waaxtu Sénégal ? | Réservation à l'heure"
              description="Découvrez pourquoi Waaxtu est la référence de la location de studios, chambres et appartements à l'heure à Dakar, Saly et Thiès : discrétion, Wave et sécurité."
              path="/pourquoi-waaxtu"
            >
              <WhyWaaxtu currentLang={currentLang} onOpenDownload={() => setDownloadModalOpen(true)} />
              <SecuritySection currentLang={currentLang} />
              <CoverageMapSection currentLang={currentLang} />
            </SeoRouteShell>
          }
        />
        <Route
          path="/comment-ca-marche"
          element={
            <SeoRouteShell
              title="Comment ça marche ? | Réserver un studio à l'heure sur Waaxtu"
              description="Réservez votre logement meublé en 60 secondes pour 1h, 3h, 6h, 12h ou 24h avec paiement Wave et Orange Money."
              path="/comment-ca-marche"
            >
              <HowItWorks currentLang={currentLang} onOpenDownload={() => setDownloadModalOpen(true)} />
              <HotelAdsCarousel
                currentLang={currentLang}
                onOpenDownload={() => setDownloadModalOpen(true)}
                onOpenContact={() => setContactModalOpen(true)}
                onOpenHostRegister={() => setHostRegisterModalOpen(true)}
              />
            </SeoRouteShell>
          }
        />
        <Route
          path="/espace-proprietaire"
          element={
            <SeoRouteShell
              title="Espace Propriétaire & Bailleur | Rentabilisez votre bien sur Waaxtu"
              description="Devenez bailleur partenaire sur Waaxtu Sénégal et augmentez vos revenus locatifs en louant vos studios et chambres à l'heure."
              path="/espace-proprietaire"
            >
              <HostSection currentLang={currentLang} onOpenHostRegister={() => setHostRegisterModalOpen(true)} />
            </SeoRouteShell>
          }
        />
        <Route
          path="/blog-immobilier"
          element={
            <SeoRouteShell
              title="Blog & Actualités Immobilières Sénégal | Waaxtu"
              description="Guides pratiques, conseils d'hébergement, tendances immobilières et actualités Waaxtu à Dakar, Saly et Thiès."
              path="/blog-immobilier"
            >
              <BlogSection currentLang={currentLang} />
            </SeoRouteShell>
          }
        />
        <Route
          path="/temoignages-clients"
          element={
            <SeoRouteShell
              title="Avis & Témoignages Clients Waaxtu Sénégal"
              description="Découvrez les avis vérifiés des utilisateurs et bailleurs qui utilisent Waaxtu au quotidien au Sénégal."
              path="/temoignages-clients"
            >
              <TestimonialsSection currentLang={currentLang} />
              <TrustSection currentLang={currentLang} />
            </SeoRouteShell>
          }
        />
        <Route
          path="/partenariat"
          element={
            <SeoRouteShell
              title="Devenir Partenaire & Publicité Hôtels | Waaxtu Sénégal"
              description="Collaborez avec Waaxtu pour promouvoir votre hôtel, résidence ou service au Sénégal. Contact : contact@waaxtu-app.online."
              path="/partenariat"
            >
              <PartnershipSection currentLang={currentLang} onOpenContact={() => setContactModalOpen(true)} />
              <NewsletterSection currentLang={currentLang} />
            </SeoRouteShell>
          }
        />
        <Route
          path="/faq-immobilier-senegal"
          element={
            <SeoRouteShell
              title="Foire Aux Questions (FAQ) | Waaxtu Sénégal"
              description="Toutes les réponses sur la réservation à l'heure, la discrétion (Sutura), les paiements Wave/Orange Money et l'inscription bailleur."
              path="/faq-immobilier-senegal"
            >
              <FaqSection currentLang={currentLang} />
            </SeoRouteShell>
          }
        />
        <Route path="/mentions-legales" element={<LegalPage tab="legal" />} />
        <Route path="/politique-de-confidentialite" element={<LegalPage tab="privacy" />} />
        <Route path="/conditions-utilisation" element={<LegalPage tab="terms" />} />
        <Route path="/admin" element={<NeutralNotFound />} />
        <Route path="/admin/*" element={<NeutralNotFound />} />
        <Route path="/wp-admin" element={<NeutralNotFound />} />
        <Route path="/dashboard" element={<NeutralNotFound />} />
        <Route path="/login-admin" element={<NeutralNotFound />} />
        <Route
          path={ADMIN_SECRET_PATH}
          element={
            <React.Suspense fallback={<div className="min-h-[60vh] bg-slate-950" />}>
              <AdminRoutePage />
            </React.Suspense>
          }
        />
        <Route path="*" element={landingPage} />
      </Routes>

      {/* Footer */}
      <Footer
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
        onOpenHostRegister={() => setHostRegisterModalOpen(true)}
        onOpenLegal={(tab) => {
          setLegalTab(tab || 'legal');
          setLegalModalOpen(true);
        }}
      />

      {/* Modals */}
      <ContactModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
      />

      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
      />

      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalTab}
      />

      <HostRegisterModal
        isOpen={hostRegisterModalOpen}
        onClose={() => setHostRegisterModalOpen(false)}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Back to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-20 right-4 z-40 bg-orange-500 hover:bg-orange-600 text-white p-3 rounded-full shadow-lg backdrop-blur-md flex items-center justify-center transition-all duration-300 ${
          showBackToTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
        title="Retour en haut"
        aria-label="Retourner en haut de la page"
      >
        <ArrowUp aria-hidden="true" className="w-5 h-5" />
      </button>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
