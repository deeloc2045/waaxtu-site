import React from 'react';
import { Language } from '../types';

import logoWave from '../assets/logo-wave.svg';
import logoOrangeMoney from '../assets/logo-orange-money.svg';
import logoFreeMoney from '../assets/logo-free-money.svg';
import logoCarteBancaire from '../assets/logo-carte-bancaire.svg';

interface TrustSectionProps {
  currentLang: Language;
}

export const TrustSection: React.FC<TrustSectionProps> = ({ currentLang }) => {
  return (
    <section className="py-12 bg-white border-b border-slate-100 overflow-hidden" aria-label="Partenaires de confiance">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-sm font-bold text-slate-400 uppercase tracking-widest mb-8">
          Ils nous font confiance au Sénégal
        </p>
        
        {/* Logos container */}
        <div className="flex flex-wrap justify-center items-center gap-10 md:gap-16 opacity-80 grayscale hover:grayscale-0 transition-all duration-500">
          
          {/* Wave Logo */}
          <div className="flex items-center gap-3 font-black text-xl text-slate-800 hover:scale-105 transition-transform" aria-label="Partenaire de paiement Wave">
            <img src={logoWave} alt="Wave" className="w-10 h-10 object-contain rounded-xl shadow-sm" />
            <span>Wave</span>
          </div>

          {/* Orange Money Logo */}
          <div className="flex items-center gap-3 font-black text-xl text-slate-800 hover:scale-105 transition-transform" aria-label="Partenaire de paiement Orange Money">
            <img src={logoOrangeMoney} alt="Orange Money" className="w-10 h-10 object-contain rounded-xl shadow-sm" />
            <span>Orange Money</span>
          </div>
          
          {/* Free Money Logo */}
          <div className="flex items-center gap-3 font-black text-xl text-slate-800 hover:scale-105 transition-transform" aria-label="Partenaire de paiement Free Money">
            <img src={logoFreeMoney} alt="Free Money" className="w-10 h-10 object-contain rounded-xl shadow-sm" />
            <span>Free Money</span>
          </div>

          {/* Local Partner / Credibility */}
          <div className="flex items-center gap-3 font-black text-xl text-slate-800 hover:scale-105 transition-transform" aria-label="Partenaire Carte Bancaire">
            <img src={logoCarteBancaire} alt="Carte Bancaire" className="w-10 h-10 object-contain rounded-xl shadow-sm" />
            <span>Carte Bancaire</span>
          </div>
        </div>
      </div>
    </section>
  );
};
