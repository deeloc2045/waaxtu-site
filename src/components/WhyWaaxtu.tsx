import React from 'react';
import { Clock, Wallet, Lock, CheckCircle2, ShieldAlert, Sparkles, ArrowUpRight } from 'lucide-react';
import { Language } from '../types';
import { LOCALES } from '../data/content';

interface WhyWaaxtuProps {
  currentLang: Language;
  onOpenDownload: () => void;
}

export const WhyWaaxtu: React.FC<WhyWaaxtuProps> = ({ currentLang, onOpenDownload }) => {
  const t = LOCALES[currentLang].why;

  const iconMap = {
    flexibility: Clock,
    payment: Wallet,
    discretion: Lock,
  };

  return (
    <section id="pourquoi" className="py-20 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 text-xs font-bold px-3.5 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>Avantages Clés Grand Public</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Cabinet_Grotesk',sans-serif] text-slate-900 tracking-tight">
            {t.title}
          </h2>
          <p className="text-slate-600 text-base sm:text-lg">
            {t.subtitle}
          </p>
        </div>

        {/* 3-Column Features Grid */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          {t.cards.map((card, idx) => {
            const Icon = iconMap[card.id as keyof typeof iconMap] || Clock;
            const isCenter = idx === 1;

            return (
              <button
                key={card.id}
                onClick={onOpenDownload}
                className={`text-left rounded-3xl p-8 transition-all duration-300 relative flex flex-col justify-between group cursor-pointer ${
                  isCenter
                    ? 'bg-gradient-to-b from-purple-900 via-slate-900 to-purple-950 text-white shadow-2xl border border-purple-800/80 lg:-translate-y-2 hover:-translate-y-3'
                    : 'bg-slate-50 hover:bg-slate-100/90 text-slate-900 border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-1'
                }`}
              >
                <div>
                  {/* Top Icon Badge */}
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-md transition-transform group-hover:scale-110 ${
                    isCenter
                      ? 'bg-orange-500 text-white shadow-orange-500/30'
                      : 'bg-purple-600 text-white shadow-purple-600/20'
                  }`}>
                    <Icon className="w-7 h-7 stroke-[2.5]" />
                  </div>

                  {/* Feature Badge */}
                  <div className={`inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-md mb-3 ${
                    isCenter ? 'bg-purple-800/60 text-purple-200 border border-purple-700' : 'bg-purple-100 text-purple-800'
                  }`}>
                    {card.badge}
                  </div>

                  {/* Title & Description */}
                  <h3 className={`text-xl font-bold font-['Cabinet_Grotesk'] mb-3 ${
                    isCenter ? 'text-white' : 'text-slate-900'
                  }`}>
                    {card.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${
                    isCenter ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    {card.description}
                  </p>
                </div>

                {/* Footer Link */}
                <div className="pt-6 mt-6 border-t border-slate-200/40 flex items-center justify-between text-xs font-bold">
                  <span className={isCenter ? 'text-orange-400' : 'text-purple-700'}>
                    Disponible sur l'App
                  </span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:translate-x-1 ${
                    isCenter ? 'bg-slate-800 text-orange-400' : 'bg-purple-100 text-purple-700'
                  }`}>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Feature Comparison Mini-Card */}
        <div className="mt-12 bg-gradient-to-r from-orange-50 via-purple-50 to-orange-50 p-6 sm:p-8 rounded-3xl border border-orange-200/80 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-lg font-bold text-slate-900 font-['Cabinet_Grotesk']">
              Comparatif Rapide : Nuitée Classique vs. Waaxtu
            </h4>
            <p className="text-sm text-slate-600 max-w-2xl">
              Pourquoi payer 35.000 FCFA pour une nuit complète si vous avez seulement besoin d'un espace privé pendant 3 heures pour un rendez-vous ou une sieste de repos ?
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-xs text-slate-500 line-through">35.000 FCFA (24h)</div>
              <div className="text-xl font-black text-orange-600 font-['Cabinet_Grotesk']">12.000 FCFA (3h)</div>
            </div>
            <button
              onClick={onOpenDownload}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md transition-all whitespace-nowrap"
            >
              Économiser dès maintenant
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
