import React from 'react';
import { ShieldCheck, Lock, Percent, FileText, Check, PhoneCall } from 'lucide-react';
import { Language } from '../types';
import { LOCALES } from '../data/content';

interface SecuritySectionProps {
  currentLang: Language;
}

export const SecuritySection: React.FC<SecuritySectionProps> = ({ currentLang }) => {
  const t = LOCALES[currentLang].security;

  const icons = [ShieldCheck, Percent, FileText, Lock];

  return (
    <section className="py-20 bg-slate-50 border-y border-slate-200/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Sécurité & Rassurance</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-['Cabinet_Grotesk',sans-serif] text-slate-900 tracking-tight">
            {t.title}
          </h2>
          <p className="text-slate-600 text-base">
            {t.subtitle}
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.items.map((item, idx) => {
            const Icon = icons[idx] || ShieldCheck;

            return (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow space-y-3"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Icon className="w-6 h-6 stroke-[2]" />
                </div>
                <h3 className="text-lg font-bold font-['Cabinet_Grotesk'] text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Commission Scale Note Banner */}
        <div className="mt-10 bg-white p-6 rounded-2xl border border-purple-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500 text-white font-black text-sm flex items-center justify-center shrink-0">
              0%
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                0% de commission pour les bailleurs & Frais de service client
              </h4>
              <p className="text-xs text-slate-600">
                Aucune commission prélevée sur le montant perçu par le propriétaire (100% net pour le bailleur). Des frais de service transparents s'appliquent au client lors de la réservation.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              0% Commission Bailleur
            </span>
          </div>
        </div>

      </div>
    </section>
  );
};
