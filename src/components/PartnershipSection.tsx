import React from 'react';
import { Megaphone, Mail, ArrowRight } from 'lucide-react';
import { Language } from '../types';

interface PartnershipSectionProps {
  currentLang: Language;
  onOpenContact: () => void;
}

export const PartnershipSection: React.FC<PartnershipSectionProps> = ({ currentLang, onOpenContact }) => {
  const content = {
    fr: {
      badge: 'Espace Partenaire',
      title: "Devenez visible sur l'application Waaxtu",
      description: "Vous souhaitez mettre en avant votre société ou vos services ? Contactez-nous pour diffuser vos annonces directement dans le carrousel principal de notre application. Touchez une audience ciblée au Sénégal.",
      button: "Contactez-nous",
      adPlaceholder: "Votre publicité ici"
    },
    wo: {
      badge: 'Liggéeyandoo',
      title: "Fësal sa liggéey ci appli Waaxtu bi",
      description: "Danga bëgg fësal sa mbir mbaa sa liggéey ? Jookol ak ñun ngir ñu wone sa piblisite ci kër gëj (carrousel) bu mag bu appli bi. Jottal sa kàddu ci askan wi.",
      button: "Jookol ak ñun",
      adPlaceholder: "Sa piblisite fi"
    }
  };

  const t = content[currentLang] || content.fr;

  return (
    <section id="partenariat" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-100 flex flex-col md:flex-row items-center gap-10">
          
          <div className="md:w-1/2 space-y-6">
            <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              <span>{t.badge}</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 font-['Cabinet_Grotesk'] leading-tight">
              {t.title}
            </h2>
            
            <p className="text-slate-600 text-lg leading-relaxed">
              {t.description}
            </p>
            
            <button 
              onClick={onOpenContact}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3.5 rounded-xl font-bold transition-all group shadow-md cursor-pointer"
            >
              <Mail className="w-5 h-5" aria-hidden="true" />
              <span>{t.button}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </button>
            
            <div className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              partenaires@waaxtu-app.online
            </div>
          </div>
          
          <div className="md:w-1/2 w-full flex justify-center">
            {/* Minimalist illustration or mockup space */}
            <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 overflow-hidden shadow-xl group">
              <img 
                src="https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=800&q=80" 
                alt="Publicité partenaire"
                className="w-full h-full object-cover aspect-[4/3] group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-200/50 text-xs font-bold text-slate-700 shadow-lg inline-flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-purple-600" />
                  {t.adPlaceholder}
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
};
