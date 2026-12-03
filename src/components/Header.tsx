import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Smartphone, Globe, Download, Menu, X, Clock } from 'lucide-react';
import { Language } from '../types';
import { LOCALES } from '../data/content';

interface HeaderProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenDownload: () => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  onOpenDownload,
  highContrast,
  onToggleHighContrast,
}) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('accueil');
  const t = LOCALES[currentLang].nav;

  const navItems = [
    { id: 'accueil', label: t.home, path: '/' },
    { id: 'pourquoi', label: t.why, path: '/pourquoi-waaxtu' },
    { id: 'comment-ca-marche', label: t.how, path: '/comment-ca-marche' },
    { id: 'proprietaire', label: t.hosts, path: '/espace-proprietaire' },
    { id: 'blog', label: 'Blog & IA', path: '/blog-immobilier' },
    { id: 'temoignages', label: t.reviews, path: '/temoignages-clients' },
    { id: 'partenariat', label: currentLang === 'wo' ? 'Liggéeyandoo' : 'Partenariat', path: '/partenariat' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200; // Header offset
      
      // Near page bottom -> highlight last section
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
        setActiveSection('temoignages');
        return;
      }

      for (let i = navItems.length - 1; i >= 0; i--) {
        const item = navItems[i];
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(item.id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentLang]);

  useEffect(() => {
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [location.pathname]);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b w-full overflow-x-clip ${
        highContrast 
          ? 'bg-black border-yellow-400 text-yellow-300 shadow-lg' 
          : 'bg-white/95 backdrop-blur-md border-slate-100 shadow-md'
      }`}>
      {/* Top Banner Alert */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 text-white text-xs py-1.5 px-4 text-center border-b border-purple-800/40 flex items-center justify-center gap-3 w-full">
        <span className="inline-flex items-center gap-1.5 font-medium text-purple-200">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          {LOCALES[currentLang].hero.liveAvailability}
        </span>
        <span className="hidden md:inline text-slate-400">•</span>
        <span className="hidden md:inline text-slate-300">
          Réservation flexible 1h, 3h, 6h, 12h ou 24h avec Wave, Orange Money & Carte bancaire
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 w-full min-w-0">
        {/* Brand Logo Waaxtu */}
        <Link 
          to="/" 
          aria-label="Retour à l'accueil"
          className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none shrink-0 mr-1 xl:mr-3"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-md shadow-purple-600/20 group-hover:scale-105 transition-transform relative border border-purple-500/30 flex items-center justify-center bg-slate-900 shrink-0">
            <img
              src="/logo.png"
              alt="Logo Waaxtu"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://lh3.googleusercontent.com/d/1Hwb6JXlLXZ1H-QPxhSiKJsBb3FBhsDQH";
              }}
            />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-white"></span>
          </div>
          <div className="flex flex-col justify-center shrink-0">
            <img
              src="/logo-text.png"
              alt="Waaxtu - Réservation à l'heure"
              className="h-7 sm:h-8 w-auto object-contain max-w-[130px] sm:max-w-[170px]"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://lh3.googleusercontent.com/d/1mb3MwWPbJEUMmZAhJhe8U32U9lUmF-ig";
              }}
            />
          </div>
        </Link>

        {/* Desktop Navigation with Active Scroll Indicator */}
        <nav aria-label="Menu principal" className="hidden xl:flex items-center gap-0.5 2xl:gap-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap min-w-0 shrink">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`px-1.5 2xl:px-2.5 py-1 rounded-xl transition-all duration-200 flex items-center gap-1 whitespace-nowrap text-[11px] 2xl:text-xs ${
                  isActive
                    ? highContrast
                      ? 'bg-yellow-400 text-black font-extrabold shadow-sm'
                      : 'bg-purple-100/90 text-purple-900 font-extrabold border border-purple-200/80 shadow-2xs'
                    : highContrast
                      ? 'text-yellow-300 hover:text-white'
                      : 'text-slate-600 hover:text-purple-700 hover:bg-slate-50 font-semibold'
                }`}
              >
                {isActive && !highContrast && (
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse shrink-0"></span>
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Actions (Language + High Contrast + Download) */}
        <div className="hidden xl:flex items-center gap-1.5 2xl:gap-2.5 shrink-0 ml-auto">
          {/* Language Switcher */}
          <div className="relative flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shrink-0" role="group" aria-label="Choix de la langue">
            <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5" aria-hidden="true" />
            <button
              onClick={() => onLanguageChange('fr')}
              aria-pressed={currentLang === 'fr'}
              className={`px-1.5 py-0.5 text-[11px] font-bold rounded-lg transition-all ${
                currentLang === 'fr' ? 'bg-purple-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              FR
            </button>
            <button
              onClick={() => onLanguageChange('wo')}
              aria-pressed={currentLang === 'wo'}
              className={`px-1.5 py-0.5 text-[11px] font-bold rounded-lg transition-all ${
                currentLang === 'wo' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              WO
            </button>
            <button
              onClick={() => onLanguageChange('en')}
              aria-pressed={currentLang === 'en'}
              className={`px-1.5 py-0.5 text-[11px] font-bold rounded-lg transition-all ${
                currentLang === 'en' ? 'bg-purple-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>

          {/* Contrast Toggle for Accessibility */}
          <button
            onClick={onToggleHighContrast}
            title="Activer/Désactiver le contraste élevé (WCAG 2.1)"
            aria-pressed={highContrast}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all border whitespace-nowrap shrink-0 ${
              highContrast
                ? 'bg-yellow-400 text-black border-yellow-500'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            {highContrast ? 'Standard' : 'Lisibilité'}
          </button>

          {/* Web App Direct Link */}
          <a
            href="https://waaxtu-immo.org"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ouvrir l'application web waaxtu-immo.org"
            className="bg-purple-900 hover:bg-purple-800 text-white px-3 2xl:px-4 py-2 rounded-xl font-bold text-xs 2xl:text-sm shadow-md shadow-purple-900/20 flex items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <Globe aria-hidden="true" className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 text-orange-400" />
            <span>Appli Web</span>
          </a>

          {/* Download CTA Button */}
          <button
            onClick={onOpenDownload}
            aria-label="Télécharger l'application"
            className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-3 2xl:px-4 py-2 rounded-xl font-bold text-xs 2xl:text-sm shadow-md shadow-orange-500/25 flex items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer shrink-0"
          >
            <Smartphone aria-hidden="true" className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
            <span>{t.download}</span>
          </button>
        </div>

        {/* Mobile / Tablet Hamburger Button */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <button
            onClick={onOpenDownload}
            aria-label="Télécharger l'application"
            className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Download aria-hidden="true" className="w-3.5 h-3.5" />
            <span>App</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 focus:outline-none cursor-pointer shrink-0"
            aria-label="Menu Mobile"
          >
            {mobileMenuOpen ? <X aria-hidden="true" className="w-6 h-6" /> : <Menu aria-hidden="true" className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div id="mobile-menu" className="xl:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-4 shadow-xl">
          <nav aria-label="Menu principal mobile" className="flex flex-col space-y-2 font-medium text-slate-800">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-2.5 px-3.5 rounded-xl transition-all flex items-center justify-between ${
                    isActive
                      ? 'bg-purple-700 text-white font-extrabold shadow-xs'
                      : 'hover:bg-slate-100 text-slate-700 font-semibold'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Langue :</span>
            <div className="flex gap-1">
              <button
                onClick={() => onLanguageChange('fr')}
                className={`px-3 py-1 text-xs font-bold rounded-md ${
                  currentLang === 'fr' ? 'bg-purple-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Français
              </button>
              <button
                onClick={() => onLanguageChange('wo')}
                className={`px-3 py-1 text-xs font-bold rounded-md ${
                  currentLang === 'wo' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Wolof
              </button>
              <button
                onClick={() => onLanguageChange('en')}
                className={`px-3 py-1 text-xs font-bold rounded-md ${
                  currentLang === 'en' ? 'bg-purple-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDownload();
              }}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2"
            >
              <Smartphone className="w-4 h-4" />
              <span>{t.download}</span>
            </button>
          </div>
        </div>
      )}
    </header>

    {/* Spacer to prevent page content from hiding under fixed header */}
    <div className="h-[88px] sm:h-[100px] w-full shrink-0" />
  </>
  );
};
