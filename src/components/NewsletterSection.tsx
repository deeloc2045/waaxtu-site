import React, { useState } from 'react';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';
import { tonssbase } from '../lib/tonssbase';
import { Language } from '../types';
import { useToast } from '../contexts/ToastContext';

interface NewsletterSectionProps {
  currentLang: Language;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({ currentLang }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'invalid_email'>('idle');
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setStatus('invalid_email');
      return;
    }

    setStatus('loading');
    try {
      // Use email as doc ID to prevent duplicates
      const safeEmail = email.toLowerCase().trim();
      if (tonssbase) {
        const { error: tbError } = await tonssbase
          .from('newsletter_subscribers')
          .upsert({
            id: safeEmail,
            email: safeEmail,
            language: currentLang,
            subscribed_at: new Date().toISOString(),
            source: 'landing_page'
          }, { onConflict: 'id' });
        if (tbError) throw tbError;
      }

      setStatus('success');
      setEmail('');
      
      toast('Merci pour votre inscription à la newsletter !');

      // Reset success message after 5 seconds
      setTimeout(() => {
        setStatus('idle');
      }, 5000);
    } catch (error) {
      console.error('Error subscribing to newsletter:', error);
      setStatus('error');
    }
  };

  return (
    <section className="py-20 bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-extrabold mb-4 font-['Cabinet_Grotesk']">
          Restez Informé
        </h2>
        <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
          Inscrivez-vous à notre newsletter pour recevoir nos dernières offres et nouveautés sur Waaxtu au Sénégal.
        </p>

        <form onSubmit={handleSubmit} className="max-w-md mx-auto relative">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'invalid_email' || status === 'error') {
                  setStatus('idle');
                }
              }}
              placeholder="Votre adresse email"
              required
              aria-label="Adresse email pour la newsletter"
              disabled={status === 'loading' || status === 'success'}
              className={`flex-1 px-5 py-3 rounded-xl bg-slate-800 border ${status === 'invalid_email' ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-700'} text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all disabled:opacity-50`}
            />
            <button
              type="submit"
              disabled={status === 'loading' || status === 'success'}
              aria-label="S'inscrire à la newsletter"
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
            >
              {status === 'loading' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
              ) : (
                <Send className="w-5 h-5" aria-hidden="true" />
              )}
              <span>S'inscrire</span>
            </button>
          </div>

          {status === 'success' && (
            <div className="absolute -bottom-10 left-0 w-full flex items-center justify-center gap-2 text-emerald-400 text-sm font-medium animate-fade-in">
              <CheckCircle className="w-4 h-4" aria-hidden="true" />
              <span>Merci pour votre inscription !</span>
            </div>
          )}

          {status === 'invalid_email' && (
            <div className="absolute -bottom-10 left-0 w-full flex items-center justify-center gap-2 text-red-400 text-sm font-medium animate-fade-in">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span>Veuillez entrer une adresse email valide.</span>
            </div>
          )}

          {status === 'error' && (
            <div className="absolute -bottom-10 left-0 w-full flex items-center justify-center gap-2 text-red-400 text-sm font-medium animate-fade-in">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span>Une erreur est survenue. Réessayez.</span>
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
