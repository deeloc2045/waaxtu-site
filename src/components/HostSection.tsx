import React, { useState } from 'react';
import { Building2, Calculator, CheckCircle, TrendingUp, ShieldCheck, ArrowRight, Sparkles, KeyRound } from 'lucide-react';
import { Language } from '../types';
import { LOCALES } from '../data/content';

interface HostSectionProps {
  currentLang: Language;
  onOpenHostRegister: () => void;
}

export const HostSection: React.FC<HostSectionProps> = ({ currentLang, onOpenHostRegister }) => {
  const t = LOCALES[currentLang].host;

  // Revenue Calculator State
  const [studiosCount, setStudiosCount] = useState<number>(2);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('Dakar - Almadies');

  // Calculation multipliers (estimated FCFA per studio/day during off-peak 10h-17h)
  const baseRateMap: Record<string, number> = {
    'Dakar - Almadies': 15000,
    'Dakar - Mermoz': 13000,
    'Dakar - Keur Gorgui': 12000,
    'Dakar - Plateau': 14000,
    'Dakar - Autres': 10000,
    Pikine: 8000,
    Guédiawaye: 8000,
    Rufisque: 9000,
    Diamniadio: 12000,
    Thiès: 9000,
    Saly: 18000,
    Mbour: 12000,
    Somone: 15000,
    'Toubab Dialaw': 13000,
    Popenguine: 14000,
    'Saint-Louis': 11000,
    Ziguinchor: 10000,
    'Cap Skirring': 16000,
    Kaolack: 8000,
    Touba: 9000,
    Diourbel: 7000,
    Fatick: 7000,
    Kaffrine: 6000,
    Louga: 7000,
    Matam: 6000,
    Tambacounda: 7000,
    Kolda: 6000,
    Sédhiou: 6000,
    Kédougou: 8000,
    Tivaouane: 7000,
    'Richard-Toll': 7000,
    Bambey: 6000,
    Bignona: 6000,
    Autre: 7000,
  };

  const dailyYieldPerStudio = baseRateMap[selectedNeighborhood] || 12000;
  // Estimated 22 active booking days/month during daytime
  const estimatedMonthlyIncome = studiosCount * dailyYieldPerStudio * 22;

  return (
    <section id="proprietaire" className="py-20 bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 text-white relative overflow-hidden">
      {/* Background Pattern Accent */}
      <div className="absolute right-0 top-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Contrast Badge */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-orange-500/20 text-orange-300 text-xs font-black px-4 py-1.5 rounded-full border border-orange-500/40 uppercase tracking-widest">
            <KeyRound className="w-3.5 h-3.5 text-orange-400" />
            <span>{t.tag}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Cabinet_Grotesk',sans-serif] text-white tracking-tight">
            {t.title}
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            {t.description}
          </p>
        </div>

        <div className="mt-14 grid lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Key Advantages for Owners */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-4">
              {t.features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-slate-900/80 p-4 rounded-2xl border border-purple-900/50">
                  <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
                    <CheckCircle className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm sm:text-base">{feat.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Platform Commission Note & 3x Visibility Boost */}
            <div className="bg-purple-900/30 p-4 rounded-2xl border border-purple-700/50 text-xs text-purple-200 space-y-2">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-purple-400 shrink-0" />
                <span>
                  <strong>0% de commission pour les bailleurs :</strong> Vous conservez 100% de vos tarifs locatifs. Payout direct sur votre compte Wave, Orange Money ou Carte bancaire.
                </span>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-purple-800/60 text-orange-300">
                <Sparkles className="w-5 h-5 text-orange-400 shrink-0" />
                <span>
                  <strong>Abonnement Visibilité Boost (Optionnel) :</strong> Souscrivez un abonnement mensuel pour mettre en avant votre logement et bénéficier de <strong>3x plus de visibilité</strong> sur l'application.
                </span>
              </div>
            </div>

            <button
              onClick={onOpenHostRegister}
              className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold text-base px-8 py-4 rounded-2xl shadow-xl shadow-orange-500/20 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02]"
            >
              <Building2 className="w-5 h-5" />
              <span>{t.ctaHost}</span>
            </button>
          </div>

          {/* Right Column: Interactive Host Revenue Simulator */}
          <div className="lg:col-span-6">
            <div className="bg-slate-900/90 border border-purple-800/80 p-6 sm:p-8 rounded-3xl shadow-2xl relative">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-orange-400" />
                  <h3 className="font-bold text-lg text-white font-['Cabinet_Grotesk']">
                    {t.calculatorTitle}
                  </h3>
                </div>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2.5 py-1 rounded-md font-bold border border-purple-500/30">
                  Simulation 2026
                </span>
              </div>

              <div className="py-6 space-y-6">
                
                {/* Number of Units Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-300">
                    <span>{t.studiosLabel} :</span>
                    <span className="text-orange-400 text-sm font-extrabold">{studiosCount} logement{studiosCount > 1 ? 's' : ''}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={studiosCount}
                    onChange={(e) => setStudiosCount(parseInt(e.target.value))}
                    className="w-full accent-orange-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>1 studio</span>
                    <span>5 studios</span>
                    <span>10 studios</span>
                  </div>
                </div>

                {/* Location Select */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">
                    {t.locationLabel} :
                  </label>
                  <select
                    value={selectedNeighborhood}
                    onChange={(e) => setSelectedNeighborhood(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-300 text-sm font-bold rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <optgroup label="Dakar & Environs">
                      <option value="Dakar - Almadies">Dakar - Almadies</option>
                      <option value="Dakar - Mermoz">Dakar - Mermoz</option>
                      <option value="Dakar - Keur Gorgui">Dakar - Keur Gorgui</option>
                      <option value="Dakar - Plateau">Dakar - Plateau</option>
                      <option value="Dakar - Autres">Dakar - Autres quartiers</option>
                      <option value="Pikine">Pikine</option>
                      <option value="Guédiawaye">Guédiawaye</option>
                      <option value="Rufisque">Rufisque</option>
                      <option value="Diamniadio">Diamniadio</option>
                    </optgroup>
                    <optgroup label="Thiès & Petite Côte">
                      <option value="Thiès">Thiès</option>
                      <option value="Saly">Saly</option>
                      <option value="Mbour">Mbour</option>
                      <option value="Somone">La Somone</option>
                      <option value="Toubab Dialaw">Toubab Dialaw</option>
                      <option value="Popenguine">Popenguine</option>
                    </optgroup>
                    <optgroup label="Autres Villes & Régions">
                      <option value="Saint-Louis">Saint-Louis</option>
                      <option value="Ziguinchor">Ziguinchor</option>
                      <option value="Cap Skirring">Cap Skirring</option>
                      <option value="Kaolack">Kaolack</option>
                      <option value="Touba">Touba</option>
                      <option value="Diourbel">Diourbel</option>
                      <option value="Fatick">Fatick</option>
                      <option value="Kaffrine">Kaffrine</option>
                      <option value="Louga">Louga</option>
                      <option value="Matam">Matam</option>
                      <option value="Tambacounda">Tambacounda</option>
                      <option value="Kolda">Kolda</option>
                      <option value="Sédhiou">Sédhiou</option>
                      <option value="Kédougou">Kédougou</option>
                      <option value="Tivaouane">Tivaouane</option>
                      <option value="Richard-Toll">Richard-Toll</option>
                      <option value="Bambey">Bambey</option>
                      <option value="Bignona">Bignona</option>
                      <option value="Autre">Autre ville</option>
                    </optgroup>
                  </select>
                </div>

                {/* Estimated Earnings Output Box */}
                <div className="bg-gradient-to-r from-slate-950 to-purple-950 p-5 rounded-2xl border border-purple-800 text-center space-y-1">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t.estimatedEarnings}
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-orange-400 font-['Cabinet_Grotesk'] tracking-tight">
                    + {estimatedMonthlyIncome.toLocaleString('fr-FR')} FCFA <span className="text-sm font-bold text-slate-300">/ mois</span>
                  </div>
                  <p className="text-[11px] text-purple-300 pt-1">
                    En valorisant seulement 2 tranches de 3 heures vides par jour (entre 10h et 17h).
                  </p>
                </div>

              </div>

              {/* Action Button inside calculator */}
              <button
                onClick={onOpenHostRegister}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl text-sm shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <span>Commencer à louer mes heures creuses</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
