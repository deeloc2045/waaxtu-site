import React, { useState } from 'react';
import { Smartphone, Check, ArrowRight, ShieldCheck, MapPin, Clock, Lock, Wallet, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { LOCALES } from '../data/content';

interface HowItWorksProps {
  currentLang: Language;
  onOpenDownload: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ currentLang, onOpenDownload }) => {
  const t = LOCALES[currentLang].how;
  const [activeStep, setActiveStep] = useState(0);

  const stepScreens = [
    {
      step: 1,
      screenTitle: 'Étape 1 : Localité & Logement',
      mockupImage: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
      badge: 'Filtre Avancé',
      details: [
        'Geolocalisation Dakar, Saly, Thiès',
        'Filtres Climatisation, Wifi Fibre, TV, Frigo',
        'Photos HD réelles contrôlées',
      ],
    },
    {
      step: 2,
      screenTitle: 'Étape 2 : Choix de la Durée Exacte',
      mockupImage: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
      badge: 'Tarification Juste',
      details: [
        'Options 1h, 3h, 6h, 12h ou 24h',
        'Calcul immédiat sans surprise',
        'Arrondis en FCFA nets',
      ],
    },
    {
      step: 3,
      screenTitle: 'Étape 3 : Validation Mobile Money & Accès',
      mockupImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80',
      badge: 'Code Digicode SMS',
      details: [
        'Paiement Wave / Orange Money sécurisé',
        'SMS automatique instantané au bailleur',
        'Changement du statut logement en "Occupé"',
      ],
    },
  ];

  return (
    <section id="comment-ca-marche" className="py-20 bg-slate-900 text-white relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 text-purple-300 text-xs font-bold px-3.5 py-1.5 rounded-full border border-purple-500/30">
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>Parcours Utilisateur Ultra-Simple</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Cabinet_Grotesk',sans-serif] text-white tracking-tight">
            {t.title}
          </h2>
          <p className="text-slate-400 text-base sm:text-lg">
            {t.subtitle}
          </p>
        </div>

        {/* Steps Grid */}
        <div className="mt-16 grid lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Interactive Steps List */}
          <div className="lg:col-span-6 space-y-4">
            {t.steps.map((step, idx) => {
              const isActive = activeStep === idx;

              return (
                <div
                  key={step.number}
                  onClick={() => setActiveStep(idx)}
                  className={`p-6 rounded-2xl cursor-pointer transition-all border ${
                    isActive
                      ? 'bg-slate-800/90 border-orange-500 shadow-xl ring-1 ring-orange-500/50'
                      : 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/50 text-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl font-black text-sm flex items-center justify-center shrink-0 transition-colors ${
                      isActive ? 'bg-orange-500 text-white shadow-md' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {step.number}
                    </div>
                    <div className="space-y-1">
                      <h3 className={`text-lg font-bold font-['Cabinet_Grotesk'] ${
                        isActive ? 'text-white' : 'text-slate-200'
                      }`}>
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed">
                        {step.description}
                      </p>
                      <div className="pt-2 text-xs font-semibold text-purple-400 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{step.detail}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="pt-4">
              <button
                onClick={onOpenDownload}
                className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-sm px-8 py-3.5 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
              >
                <Smartphone className="w-4 h-4" />
                <span>Tester l'application mobile Waaxtu</span>
              </button>
            </div>
          </div>

          {/* Right Column: Dummy Mobile Screen Mockup */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[320px] bg-slate-950 p-4 rounded-[40px] border-4 border-slate-800 shadow-2xl relative">
              
              {/* Top Notch */}
              <div className="w-28 h-3.5 bg-slate-900 rounded-b-xl mx-auto mb-3" />

              {/* Screen Content */}
              <div className="bg-slate-900 rounded-[28px] overflow-hidden border border-slate-800 p-4 space-y-4">
                
                {/* Header inside screen */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Capture App Waaxtu</span>
                  <span className="text-[10px] bg-orange-500/20 text-orange-400 font-extrabold px-2 py-0.5 rounded-md border border-orange-500/30">
                    {stepScreens[activeStep].badge}
                  </span>
                </div>

                {/* Screenshot Frame */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-700 h-48">
                  <img
                    src={stepScreens[activeStep].mockupImage}
                    alt={stepScreens[activeStep].screenTitle}
                    className="w-full h-full object-cover transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex items-end p-3">
                    <span className="text-xs font-extrabold text-white">
                      {stepScreens[activeStep].screenTitle}
                    </span>
                  </div>
                </div>

                {/* Step Highlight Bullet Points */}
                <div className="space-y-2 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                  {stepScreens[activeStep].details.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 text-[11px] text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                {/* Simulated Step Indicator */}
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        activeStep === idx ? 'w-6 bg-orange-500' : 'w-2 bg-slate-700'
                      }`}
                    />
                  ))}
                </div>

              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
