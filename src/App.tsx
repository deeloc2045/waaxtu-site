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
import { AdminModal } from './components/AdminModal';
import { LegalModal } from './components/LegalModal';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { trackSiteVisit } from './lib/supabase';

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
  const [adminModalOpen, setAdminModalOpen] = useState<boolean>(false);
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

  // Scroll to section based on URL path
  useLayoutEffect(() => {
    const path = location.pathname;
    let targetId = '';

    if (path === '/' || path === '/accueil') targetId = 'accueil';
    else if (path === '/pourquoi-waaxtu') targetId = 'pourquoi';
    else if (path === '/comment-ca-marche') targetId = 'comment-ca-marche';
    else if (path === '/espace-proprietaire') targetId = 'proprietaire';
    else if (path === '/blog-immobilier') targetId = 'blog';
    else if (path === '/temoignages-clients') targetId = 'temoignages';
    else if (path === '/partenariat') targetId = 'partenariat';
    else if (path === '/faq-immobilier-senegal') targetId = 'faq';
    else if (path.startsWith('/villes/')) targetId = 'accueil'; 
    else if (path.startsWith('/location/')) targetId = 'accueil'; 
    else if (path.startsWith('/guide/')) targetId = 'accueil'; 

    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        const headerOffset = 80;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: 'instant' });
      }
    }
  }, [location.pathname]);

  const handleToggleABVariant = () => {
    setAbVariant((prev) => (prev === 'A' ? 'B' : 'A'));
  };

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

      {/* Hero Section */}
      <HeroSection
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
        abVariant={abVariant}
        onToggleABVariant={handleToggleABVariant}
      />

      {/* Trust Section / Partenaires */}
      <TrustSection 
        currentLang={currentLang} 
      />

      {/* Carrousel de Publicités Vidéo & Photo Hôtels et Résidences */}
      <HotelAdsCarousel
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
        onOpenContact={() => setContactModalOpen(true)}
        onOpenHostRegister={() => setHostRegisterModalOpen(true)}
      />

      {/* Pourquoi Waaxtu ? (3 Column Features) */}
      <WhyWaaxtu
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
      />

      {/* How It Works (Comment ça marche ?) */}
      <HowItWorks
        currentLang={currentLang}
        onOpenDownload={() => setDownloadModalOpen(true)}
      />

      {/* Host Section (Espace Propriétaire / Bailleur) */}
      <HostSection
        currentLang={currentLang}
        onOpenHostRegister={() => setHostRegisterModalOpen(true)}
      />

      {/* Security & Reassurance Section */}
      <SecuritySection
        currentLang={currentLang}
      />

      {/* Testimonials */}
      <TestimonialsSection
        currentLang={currentLang}
      />

      {/* Blog & Actualités Google AI Gemini SEO Section */}
      <BlogSection
        currentLang={currentLang}
      />

      {/* Coverage Map Section */}
      <CoverageMapSection
        currentLang={currentLang}
      />

      {/* Local SEO FAQ Section */}
      <FaqSection
        currentLang={currentLang}
      />

      {/* Partnership Section */}
      <PartnershipSection
        currentLang={currentLang}
        onOpenContact={() => setContactModalOpen(true)}
      />

      {/* Newsletter Section */}
      <NewsletterSection
        currentLang={currentLang}
      />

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

      <AdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Floating Admin Account Quick Button */}
      <button
        onClick={() => setAdminModalOpen(true)}
        title="Espace Administrateur"
        className="fixed bottom-4 right-4 z-40 bg-slate-900/90 hover:bg-slate-900 text-purple-300 border border-purple-500/40 px-3 py-2 rounded-xl text-xs font-bold shadow-lg backdrop-blur-md flex items-center gap-2 hover:scale-105 transition-all cursor-pointer"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span>Espace Admin</span>
      </button>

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
