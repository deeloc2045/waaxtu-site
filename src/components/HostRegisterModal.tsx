import React, { useState } from 'react';
import { X, Building2, CheckCircle, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSEO } from '../hooks/useSEO';
import { useToast } from '../contexts/ToastContext';

interface HostRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HostRegisterModal: React.FC<HostRegisterModalProps> = ({ isOpen, onClose }) => {
  useSEO({
    title: 'Devenir Bailleur Waaxtu - Inscription',
    description: 'Devenez hôte ou bailleur sur Waaxtu et gagnez de l\'argent en louant vos biens à l\'heure à Dakar, Saly et Thiès. 0% de commission.',
    canonicalUrl: 'https://www.waaxtu-immo.org/?modal=host',
    isActive: isOpen
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [boostOption, setBoostOption] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    neighborhood: 'Dakar - Almadies',
    propertyType: 'Studio meublé',
    payoutWallet: 'Wave',
  });

  const [errors, setErrors] = useState({
    fullName: '',
    phone: ''
  });

  const validateField = (field: string, value: string) => {
    let error = '';
    switch (field) {
      case 'fullName':
        if (value.trim().length > 0 && value.trim().length < 2) {
          error = 'Le nom doit contenir au moins 2 caractères.';
        }
        break;
      case 'phone':
        if (value.trim().length > 0) {
          const cleanedPhone = value.replace(/[\s-]/g, '');
          const phoneRegex = /^(?:\+221|221)?(70|75|76|77|78|33)\d{7}$/;
          if (!phoneRegex.test(cleanedPhone)) {
            error = 'Numéro invalide (ex: 77 123 45 67).';
          }
        }
        break;
    }
    setErrors(prev => ({ ...prev, [field]: error }));
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    const fullNameError = validateField('fullName', formData.fullName);
    const phoneError = validateField('phone', formData.phone);
    
    if (fullNameError || phoneError || !formData.phone || !formData.fullName) {
      setErrorMsg('Veuillez corriger les erreurs dans le formulaire.');
      if (!formData.phone) validateField('phone', formData.phone);
      if (!formData.fullName) validateField('fullName', formData.fullName);
      return;
    }

    setLoading(true);

    try {
      // Save registration directly to self-hosted Supabase
      if (supabase) {
        const regId = `host_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const { error: sbError } = await supabase.from('host_registrations').upsert({
          id: regId,
          full_name: formData.fullName,
          phone: formData.phone,
          neighborhood: formData.neighborhood,
          property_type: formData.propertyType,
          payout_wallet: formData.payoutWallet,
          boost_option: boostOption,
          created_at: new Date().toISOString(),
          status: 'pending'
        });
        if (sbError) throw sbError;
      }

      // Send host registration email via SMTP
      try {
        fetch('/api/send-host-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, boostOption }),
        }).catch((err) => console.warn('SMTP host notification skipped:', err));
      } catch (e) {
        console.warn('Could not dispatch SMTP host email:', e);
      }

      setSubmitted(true);
      toast('Candidature envoyée ! Nous vous contacterons bientôt.');
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 4000);
    } catch (error: any) {
      console.warn('Error saving host registration to Firebase:', error);
      setErrorMsg(error.message || 'Une erreur est survenue lors de l\'enregistrement.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="host-modal-title"
        className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-200 overflow-hidden text-slate-900"
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Fermer la modale"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
        >
          <X aria-hidden="true" className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow-md shadow-purple-600/20 overflow-hidden bg-purple-600">
            <img 
              src="/logo.png" 
              alt="Logo Waaxtu" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://lh3.googleusercontent.com/d/1Hwb6JXlLXZ1H-QPxhSiKJsBb3FBhsDQH";
              }}/>
          </div>
          <h3 id="host-modal-title" className="text-2xl font-black font-['Cabinet_Grotesk'] text-slate-900">
            Espace Bailleur Waaxtu
          </h3>
          <p className="text-xs text-slate-600">
            Inscrivez votre logement et commencez à louer vos heures vides dès cette semaine.
          </p>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-extrabold text-slate-900">
              Demande d'inscription enregistrée !
            </h4>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              Votre dossier a été transmis dans la base de données Waaxtu. Un conseiller bailleur va vous contacter par WhatsApp au <strong>+221 {formData.phone}</strong> sous 2 heures pour valider votre logement et vos accès.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md cursor-pointer"
            >
              Fermer la fenêtre
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="py-4 space-y-4">
            
            {/* Step 1: Personal Info */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-purple-700 tracking-wider">
                Étape 1 : Vos Coordonnées
              </h4>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Nom & Prénom :</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder="Mamadou Sow"
                  value={formData.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full bg-slate-50 border ${errors.fullName ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'} rounded-xl py-2.5 px-3 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600`}
                />
                {errors.fullName && <p className="text-[10px] text-red-500 font-bold">{errors.fullName}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Téléphone (+221) :</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">+221</span>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="77 800 00 00"
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full bg-slate-50 border ${errors.phone ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'} rounded-xl py-2.5 pl-14 pr-3 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600`}
                  />
                </div>
                {errors.phone && (
                  <p className="text-[10px] text-red-500 font-bold mt-1">{errors.phone}</p>
                )}
              </div>
            </div>

            {/* Step 2: Property Info */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-black uppercase text-purple-700 tracking-wider">
                Étape 2 : Votre Logement
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Ville / Zone :</label>
                  <select
                    name="neighborhood"
                    value={formData.neighborhood}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2.5 px-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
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

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Portefeuille Payout :</label>
                  <select
                    name="payoutWallet"
                    value={formData.payoutWallet}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2.5 px-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Wave">Wave (+221)</option>
                    <option value="Orange Money">Orange Money (+221)</option>
                    <option value="Free Money">Free Money (+221)</option>
                    <option value="Carte Bancaire">Carte bancaire / RIB</option>
                  </select>
                </div>
              </div>

              {/* Monthly Subscription Boost Option */}
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl space-y-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={boostOption}
                    onChange={(e) => setBoostOption(e.target.checked)}
                    className="w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-500" 
                  />
                  <span className="text-xs font-extrabold text-orange-950">
                    Abonnement Boost 3x Visibilité (Optionnel)
                  </span>
                </label>
                <p className="text-[11px] text-orange-800 pl-6 leading-tight">
                  Abonnement mensuel pour propulser votre logement en tête de liste et obtenir 3x plus de réservations sur l'application Waaxtu.
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="bg-red-50 text-red-600 text-[11px] font-bold p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Enregistrement dans la base de données...</span>
                </>
              ) : (
                <span>Envoyer ma candidature Bailleur Waaxtu</span>
              )}
            </button>

            <div className="text-center text-[10px] text-slate-500 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
              <span>Données sécurisées dans la base de données Firebase Waaxtu</span>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
