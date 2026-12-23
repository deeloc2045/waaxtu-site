import React, { useState, useEffect } from 'react';
import { Smartphone, CheckCircle, ShieldCheck, Zap, QrCode, ArrowRight, Sparkles, MapPin, Clock, CreditCard, Bell, Globe, Download } from 'lucide-react';
import { Language, DurationOption, ABTestVariant } from '../types';
import { LOCALES, SAMPLE_LISTINGS, AB_TEST_VARIANTS } from '../data/content';
import { subscribeToApkInfo, ApkReleaseInfo, DEFAULT_APK_RELEASE } from '../lib/tonssbase';

import logoWave from '../assets/logo-wave.svg';
import logoOrangeMoney from '../assets/logo-orange-money.svg';
import logoFreeMoney from '../assets/logo-free-money.svg';
import logoCarteBancaire from '../assets/logo-carte-bancaire.svg';

interface HeroSectionProps {
  currentLang: Language;
  onOpenDownload: () => void;
  abVariant: 'A' | 'B';
  onToggleABVariant: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentLang,
  onOpenDownload,
  abVariant,
  onToggleABVariant,
}) => {
  const t = LOCALES[currentLang].hero;
  const variantData: ABTestVariant = AB_TEST_VARIANTS[abVariant];

  // Interactive Phone Simulator State
  const [selectedDuration, setSelectedDuration] = useState<DurationOption>('3h');
  const [selectedListingIndex, setSelectedListingIndex] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'wave' | 'om' | 'card'>('wave');
  const [simulatedBooked, setSimulatedBooked] = useState(false);
  const [showSmsToast, setShowSmsToast] = useState(false);
  const [apkInfo, setApkInfo] = useState<ApkReleaseInfo>(DEFAULT_APK_RELEASE);

  useEffect(() => {
    const unsubscribe = subscribeToApkInfo((info) => {
      setApkInfo(info);
    });
    return () => unsubscribe();
  }, []);

  const currentListing = SAMPLE_LISTINGS[selectedListingIndex];
  const calculatedPrice = currentListing.hourlyRates[selectedDuration];

  const handleSimulateBooking = () => {
    setSimulatedBooked(true);
    setShowSmsToast(true);
    setTimeout(() => {
      setShowSmsToast(false);
    }, 6000);
  };

  return (
    <section id="accueil" className="relative pt-8 pb-16 lg:pt-16 lg:pb-24 overflow-hidden bg-gradient-to-b from-slate-50 via-purple-50/40 to-slate-50">
      {/* Decorative Background Accents */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-0 -ml-20 w-80 h-80 bg-orange-300/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* A/B Test Variant Switcher Pill for Reviewers */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 bg-slate-900/90 text-white text-xs px-3.5 py-1.5 rounded-full border border-slate-700 shadow-md backdrop-blur-sm">
            <span className="text-orange-400 font-bold">A/B Testing Active :</span>
            <span className="font-semibold text-slate-200">{variantData.name}</span>
            <button
              onClick={onToggleABVariant}
              className="ml-2 text-[11px] bg-purple-600 hover:bg-purple-500 text-white px-2.5 py-0.5 rounded-md font-bold transition-all"
            >
              Basculer Variante ({abVariant === 'A' ? 'A ➔ B' : 'B ➔ A'})
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Copywriting & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Location & Trust Badge */}
            <div className="inline-flex items-center gap-2 bg-purple-100/90 border border-purple-200 text-purple-900 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-xs">
              <span className="w-2 h-2 rounded-full bg-slate-900 animate-pulse"></span>
              <span>{variantData.heroBadge}</span>
            </div>

            {/* Main Punchline / Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-['Cabinet_Grotesk',sans-serif] text-slate-900 tracking-tight leading-[1.08]">
              {variantData.heroHeadline}
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              {t.subtitle}
            </p>

            {/* Feature Checkmarks */}
            <div className="pt-2 flex flex-wrap justify-center lg:justify-start gap-y-2 gap-x-6 text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Réservation en 60 secondes</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Paiement Wave & Orange Money</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Sutura & Discrétion garantie</span>
              </div>
            </div>

            {/* Primary Web App + Direct APK CTAs */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <a
                href="https://waaxtu-immo.org"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3.5 rounded-2xl font-extrabold text-sm shadow-xl shadow-orange-500/25 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5"
              >
                <Globe aria-hidden="true" className="w-5 h-5" />
                <span>Ouvrir l'appli Web</span>
                <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={onOpenDownload}
                className="w-full sm:w-auto bg-purple-900 hover:bg-purple-800 text-white px-6 py-3.5 rounded-2xl font-extrabold text-sm shadow-xl shadow-purple-900/20 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 cursor-pointer"
              >
                <Download aria-hidden="true" className="w-5 h-5 text-orange-400" />
                <span>Télécharger l'APK (v{apkInfo.version})</span>
              </button>
            </div>

            {/* Official App Download Badges & CTA */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              
              {/* Google Play Store Badge */}
              <a
                href="https://play.google.com/store/games?hl=fr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Télécharger sur Google Play"
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-2xl border border-slate-700 shadow-xl flex items-center justify-center gap-3 group transition-all transform hover:-translate-y-0.5"
              >
                <div aria-hidden="true" className="w-8 h-8 flex items-center justify-center">
                  <svg className="w-7 h-7 fill-current text-emerald-400" viewBox="0 0 24 24">
                    <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L18.81,13.12C19.34,12.59 19.34,11.41 18.81,10.88L16.81,8.88L14.75,10.94L16.81,15.12M14.75,13.06L4.81,23.01C5.12,23.12 5.46,23.12 5.8,22.95L15.36,17.43L14.75,13.06M14.75,10.94L15.36,6.57L5.8,1.05C5.46,0.88 5.12,0.88 4.81,1L14.75,10.94Z" />
                  </svg>
                </div>
                <div className="text-left">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Disponible sur</div>
                  <div className="text-sm font-extrabold text-white tracking-wide">Google Play</div>
                </div>
              </a>

              {/* Apple App Store Badge */}
              <a
                href="https://www.apple.com/app-store/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Télécharger sur l'App Store"
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-2xl border border-slate-700 shadow-xl flex items-center justify-center gap-3 group transition-all transform hover:-translate-y-0.5"
              >
                <div aria-hidden="true" className="w-8 h-8 flex items-center justify-center">
                  <svg className="w-7 h-7 fill-current text-white" viewBox="0 0 24 24">
                    <path d="M18.71,19.5C17.88,20.74 17,21.95 15.66,21.97C14.32,22 13.89,21.18 12.37,21.18C10.84,21.18 10.37,21.95 9.1,22C7.79,22.05 6.8,20.68 5.96,19.47C4.25,17 2.94,12.45 4.7,9.39C5.57,7.87 7.13,6.91 8.82,6.88C10.1,6.86 11.32,7.75 12.11,7.75C12.89,7.75 14.37,6.68 15.92,6.84C16.57,6.87 18.39,7.1 19.56,8.82C19.47,8.88 17.39,10.1 17.41,12.63C17.44,15.65 20.06,16.66 20.09,16.67C20.06,16.74 19.67,18.11 18.71,19.5M13,3.5C13.73,2.67 14.94,2.04 15.94,2C16.07,3.17 15.6,4.35 14.9,5.19C14.21,6.04 13.07,6.7 11.95,6.61C11.8,5.46 12.36,4.26 13,3.5Z" />
                  </svg>
                </div>
                <div className="text-left">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Télécharger sur</div>
                  <div className="text-sm font-extrabold text-white tracking-wide">App Store</div>
                </div>
              </a>

              {/* QR Code Quick Button with Popover */}
              <div className="relative group hidden sm:block">
                <button
                  aria-haspopup="dialog"
                  aria-expanded="false"
                  aria-label="Afficher le QR Code de téléchargement"
                  className="flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-800 px-4 py-3 rounded-2xl border border-slate-200 shadow-md font-bold text-xs"
                >
                  <QrCode aria-hidden="true" className="w-5 h-5 text-orange-500" />
                  <span>Scanner le QR</span>
                </button>
                <div role="dialog" aria-label="QR Code de téléchargement" className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-white p-4 rounded-2xl shadow-2xl border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 transform translate-y-2 group-hover:translate-y-0">
                  <div className="w-32 h-32 bg-white rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center">
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(apkInfo.downloadUrl)}`} alt="QR Code" className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://drive.google.com/uc?export=view&id=1Hwb6JXlLXZ1H-QPxhSiKJsBb3FBhsDQH";
              }}/>
                  </div>
                  <div className="text-center mt-2 text-[10px] font-bold text-slate-600">Scannez pour installer</div>
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l border-t border-slate-200 transform rotate-45"></div>
                </div>
              </div>
            </div>

            {/* Local Senegal Payment Partner Logos */}
            <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500">
              <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">Modes de paiement acceptés :</span>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <img src={logoWave} alt="Wave" className="w-6 h-6 object-contain rounded-md shadow-xs" />
                  <span className="text-xs font-bold text-slate-600">Wave</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <img src={logoOrangeMoney} alt="Orange Money" className="w-6 h-6 object-contain rounded-md shadow-xs" />
                  <span className="text-xs font-bold text-slate-600">Orange Money</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <img src={logoFreeMoney} alt="Free Money" className="w-6 h-6 object-contain rounded-md shadow-xs" />
                  <span className="text-xs font-bold text-slate-600">Free Money</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <img src={logoCarteBancaire} alt="Carte bancaire" className="w-6 h-6 object-contain rounded-md shadow-xs" />
                  <span className="text-xs font-bold text-slate-600">Carte bancaire</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive iPhone Mockup */}
          <div className="lg:col-span-5 flex justify-center relative">
            
            {/* Glow frame */}
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-400/20 to-orange-400/20 rounded-[48px] blur-2xl transform scale-95 pointer-events-none" />

            {/* Smartphone Case Frame */}
            <div className="w-full max-w-[340px] sm:max-w-[360px] bg-slate-900 p-4 rounded-[48px] shadow-2xl border-4 border-slate-800 relative z-20">
              
              {/* iPhone Notch/Speaker */}
              <div className="w-32 h-4 bg-slate-950 rounded-b-xl mx-auto mb-3 flex items-center justify-center">
                <div className="w-12 h-1 bg-slate-800 rounded-full" />
              </div>

              {/* App Screen Container */}
              <div className="bg-slate-900 rounded-[36px] overflow-hidden text-white font-sans border border-slate-800 shadow-inner">
                
                {/* Simulated App Header */}
                <div className="p-4 bg-gradient-to-r from-purple-900 to-slate-900 border-b border-purple-800/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg overflow-hidden bg-slate-800 flex items-center justify-center text-white font-bold text-xs border border-purple-500/30 shrink-0">
                      <img
                        src="/logo.png"
                        alt="Logo"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://lh3.googleusercontent.com/d/1Hwb6JXlLXZ1H-QPxhSiKJsBb3FBhsDQH";
                        }}
                      />
                    </div>
                    <div>
                      <div className="text-xs font-black text-white leading-tight">Waaxtu App</div>
                      <div className="text-[10px] text-purple-300 font-medium">Dakar • Direct</div>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                    Disponible
                  </span>
                </div>

                {/* Simulated App Content Body */}
                <div className="p-4 space-y-3 bg-slate-950/95 text-xs text-slate-200">
                  
                  {/* Listing Image Card */}
                  <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-md">
                    <img
                      src={currentListing.image}
                      alt={currentListing.title}
                      className="w-full h-36 object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 border border-slate-700">
                      <MapPin className="w-3 h-3 text-orange-400" />
                      <span>{currentListing.neighborhood}</span>
                    </div>
                    <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                      ★ {currentListing.rating}
                    </div>
                  </div>

                  {/* Listing Title */}
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-white line-clamp-1">{currentListing.title}</h3>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <span>Bailleur : {currentListing.hostName}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                    </p>
                  </div>

                  {/* Neighborhood Selector Pill Buttons */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Changer de logement :
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {SAMPLE_LISTINGS.map((item, idx) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setSelectedListingIndex(idx);
                            setSimulatedBooked(false);
                          }}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold text-left truncate transition-all ${
                            selectedListingIndex === idx
                              ? 'bg-purple-600 text-white border border-purple-400'
                              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                          }`}
                        >
                          {item.neighborhood}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Duration Selector (1h, 3h, 6h, 12h, 24h) */}
                  <div className="pt-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1 flex justify-between">
                      <span>Durée exacte :</span>
                      <span className="text-orange-400 font-extrabold">{selectedDuration}</span>
                    </label>
                    <div className="grid grid-cols-5 gap-1">
                      {(['1h', '3h', '6h', '12h', '24h'] as DurationOption[]).map((dur) => (
                        <button
                          key={dur}
                          onClick={() => {
                            setSelectedDuration(dur);
                            setSimulatedBooked(false);
                          }}
                          className={`py-1.5 rounded-lg font-black text-[11px] transition-all text-center ${
                            selectedDuration === dur
                              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                          }`}
                        >
                          {dur}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price Calculation Box */}
                  <div className="bg-slate-900/90 p-2.5 rounded-xl border border-purple-900/60 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400 font-medium">Tarif spécial {selectedDuration} :</div>
                      <div className="text-lg font-black text-orange-400 font-['Cabinet_Grotesk']">
                        {calculatedPrice.toLocaleString('fr-FR')} FCFA
                      </div>
                    </div>
                    <div className="text-[10px] bg-slate-800 text-purple-300 border border-purple-800 px-2 py-1 rounded-md text-right font-medium">
                      0% comm. bailleur • Frais client
                    </div>
                  </div>

                  {/* Mobile Money Selector */}
                  <div className="pt-0.5">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Paiement :
                    </label>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        onClick={() => setPaymentMethod('wave')}
                        className={`py-1 rounded-md text-[10px] font-extrabold transition-all ${
                          paymentMethod === 'wave'
                            ? 'bg-purple-600 text-white ring-1 ring-purple-300'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        Wave
                      </button>
                      <button
                        onClick={() => setPaymentMethod('om')}
                        className={`py-1 rounded-md text-[10px] font-extrabold transition-all ${
                          paymentMethod === 'om'
                            ? 'bg-slate-900 text-white ring-1 ring-orange-300'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        Orange Money
                      </button>
                      <button
                        onClick={() => setPaymentMethod('card')}
                        className={`py-1 rounded-md text-[10px] font-extrabold transition-all ${
                          paymentMethod === 'card'
                            ? 'bg-slate-700 text-white ring-1 ring-slate-400'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        Carte bancaire
                      </button>
                    </div>
                  </div>

                  {/* Simulated Action Button */}
                  {simulatedBooked ? (
                    <div className="bg-emerald-900/80 border border-emerald-500 text-emerald-200 p-2.5 rounded-xl text-center space-y-1">
                      <div className="font-bold text-xs flex items-center justify-center gap-1 text-white">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span>Réservation Confirmée !</span>
                      </div>
                      <p className="text-[10px] text-emerald-300">
                        Code d'accès envoyé par SMS au client et notification transmise au bailleur {currentListing.hostName}.
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={handleSimulateBooking}
                      className="w-full bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 text-white py-2.5 rounded-xl font-extrabold text-xs shadow-lg flex items-center justify-center gap-1.5 transition-all"
                    >
                      <span>Valider pour {calculatedPrice.toLocaleString('fr-FR')} FCFA</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                </div>

                {/* Simulated Phone Footer */}
                <div className="p-2 bg-slate-950 text-center text-[9px] text-slate-500 border-t border-slate-900">
                  Démo interactive de l'App Mobile Waaxtu
                </div>

              </div>
            </div>

            {/* Floating Live SMS Notification Popup Demo */}
            {showSmsToast && (
              <div className="absolute -bottom-6 sm:bottom-4 left-1/2 -translate-x-1/2 w-80 bg-slate-900 text-white p-3.5 rounded-2xl shadow-2xl border border-purple-500/50 z-30 animate-bounce">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-white" />
                  </div>
                  <div className="space-y-0.5 text-left">
                    <div className="text-xs font-bold text-orange-400 flex items-center justify-between">
                      <span>SMS Waaxtu Sénégal</span>
                      <span className="text-[9px] text-slate-400">À l'instant</span>
                    </div>
                    <p className="text-[11px] text-slate-200 leading-snug">
                      Réservation {selectedDuration} à {currentListing.neighborhood} confirmée ! Code digicode: <strong className="text-purple-300 font-mono">8492#</strong>. Bailleur notifié.
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>
      </div>
    </section>
  );
};
