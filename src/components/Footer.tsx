import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ShieldCheck, Heart } from 'lucide-react';
import { Language } from '../types';
import { LOCALES } from '../data/content';

interface FooterProps {
  currentLang: Language;
  onOpenDownload: () => void;
  onOpenHostRegister: () => void;
  onOpenLegal: (tab?: 'legal' | 'privacy' | 'terms') => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentLang,
  onOpenDownload,
  onOpenHostRegister,
  onOpenLegal,
}) => {
  const t = LOCALES[currentLang].footer;

  return (
    <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-900 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Main Footer Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md border border-purple-500/30 flex items-center justify-center bg-slate-900 shrink-0">
                <img
                  src="/logo.png"
                  alt="Logo Waaxtu"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://lh3.googleusercontent.com/d/1Hwb6JXlLXZ1H-QPxhSiKJsBb3FBhsDQH";
                  }}
                />
              </div>
              <img
                src="/logo-text.png"
                alt="Waaxtu"
                className="h-8 w-auto object-contain brightness-0 invert"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://lh3.googleusercontent.com/d/1mb3MwWPbJEUMmZAhJhe8U32U9lUmF-ig";
                }}
              />
            </div>

            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              {t.about}
            </p>

            <div className="flex items-center gap-2 pt-2 text-[11px] text-purple-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Plateforme active au Sénégal</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider font-['Cabinet_Grotesk']">
              Navigation
            </h4>
            <ul aria-label="Liens de navigation footer" className="space-y-2">
              <li><Link to="/" aria-label="Retourner à l'accueil" className="hover:text-white transition-colors">Accueil</Link></li>
              <li><Link to="/pourquoi-waaxtu" className="hover:text-white transition-colors">Pourquoi Waaxtu</Link></li>
              <li><Link to="/comment-ca-marche" className="hover:text-white transition-colors">Comment ça marche</Link></li>
              <li>
                <button onClick={onOpenHostRegister} aria-haspopup="dialog" className="text-orange-400 font-bold hover:underline text-left">
                  Espace Propriétaire / Bailleur
                </button>
              </li>
              <li><Link to="/temoignages-clients" className="hover:text-white transition-colors">Témoignages clients</Link></li>
              <li><Link to="/partenariat" className="hover:text-white transition-colors">Devenir Partenaire</Link></li>
            </ul>
          </div>

          {/* Social Networks & Contact */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider font-['Cabinet_Grotesk']">
              Réseaux Sociaux & Contact
            </h4>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://www.tiktok.com/@tonss.production"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rejoindre Waaxtu sur TikTok"
                className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 px-3 py-1.5 rounded-lg font-bold hover:text-orange-400 transition-colors"
              >
                TikTok
              </a>
              <a
                href="https://www.instagram.com/waaxtu_senegal/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rejoindre Waaxtu sur Instagram (@waaxtu_senegal)"
                className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 px-3 py-1.5 rounded-lg font-bold hover:text-orange-400 transition-colors"
              >
                Instagram (@waaxtu_senegal)
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61591507936294"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rejoindre Waaxtu sur Facebook (@waaxtu sénégal)"
                className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 px-3 py-1.5 rounded-lg font-bold hover:text-orange-400 transition-colors"
              >
                Facebook (@waaxtu sénégal)
              </a>
              <a
                href="https://wa.me/221760271939"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contacter Waaxtu sur WhatsApp"
                className="bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 px-3 py-1.5 rounded-lg font-bold transition-colors"
              >
                WhatsApp / Appel
              </a>
            </div>
          </div>

        </div>
        
        {/* Contextual SEO Navigation Links (Internal Linking) */}
        <div className="pt-10 border-t border-slate-900 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <h5 className="text-white font-bold text-[11px] uppercase tracking-wider">Logements par Ville</h5>
            <ul className="grid grid-cols-2 gap-2 text-slate-500">
              <li><Link to="/villes/dakar" className="hover:text-orange-400 transition-colors">Dakar</Link></li>
              <li><Link to="/villes/saly" className="hover:text-orange-400 transition-colors">Saly Portudal</Link></li>
              <li><Link to="/villes/thies" className="hover:text-orange-400 transition-colors">Thiès</Link></li>
              <li><Link to="/villes/mbour" className="hover:text-orange-400 transition-colors">Mbour</Link></li>
              <li><Link to="/villes/almadies" className="hover:text-orange-400 transition-colors">Almadies</Link></li>
              <li><Link to="/villes/ngor" className="hover:text-orange-400 transition-colors">Ngor Virage</Link></li>
            </ul>
          </div>
          
          <div className="space-y-3">
            <h5 className="text-white font-bold text-[11px] uppercase tracking-wider">Types de Séjour</h5>
            <ul className="space-y-2 text-slate-500">
              <li><Link to="/location/studio-meuble-heure-dakar" className="hover:text-orange-400 transition-colors">Studio meublé à l'heure</Link></li>
              <li><Link to="/location/chambre-privee-discrete" className="hover:text-orange-400 transition-colors">Chambre privée discrète</Link></li>
              <li><Link to="/location/appartement-courte-duree-saly" className="hover:text-orange-400 transition-colors">Appartement courte durée</Link></li>
              <li><Link to="/location/sejour-transit-aeroport-dakar" className="hover:text-orange-400 transition-colors">Transit Aéroport DSS</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-white font-bold text-[11px] uppercase tracking-wider">Guides & Conseils</h5>
            <ul className="space-y-2 text-slate-500">
              <li><Link to="/guide/comment-louer-logement-heure-senegal" className="hover:text-orange-400 transition-colors">Comment louer à l'heure</Link></li>
              <li><Link to="/guide/tarifs-location-courte-duree-dakar" className="hover:text-orange-400 transition-colors">Tarifs location Dakar</Link></li>
              <li><Link to="/guide/securite-discretion-location-heure" className="hover:text-orange-400 transition-colors">Sécurité & Discrétion</Link></li>
              <li><Link to="/guide/devenir-hote-rentabiliser-logement-dakar" className="hover:text-orange-400 transition-colors">Rentabiliser son logement</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-white font-bold text-[11px] uppercase tracking-wider">Aide & Support</h5>
            <ul className="space-y-2 text-slate-500">
              <li><Link to="/faq-immobilier-senegal" className="hover:text-orange-400 transition-colors">Foire Aux Questions</Link></li>
              <li><Link to="/partenariat" className="hover:text-orange-400 transition-colors">Espace Partenaire</Link></li>
              <li><Link to="/blog-immobilier" className="hover:text-orange-400 transition-colors">Actualités Immobilières</Link></li>
              <li><Link to="/accueil" className="hover:text-orange-400 transition-colors">Réservation Directe</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            {t.copyright}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/mentions-legales" aria-label="Lire les mentions légales" className="hover:text-slate-300 transition-colors">{t.legal}</Link>
            <span aria-hidden="true">•</span>
            <Link to="/politique-de-confidentialite" aria-label="Lire la politique de confidentialité" className="hover:text-slate-300 transition-colors">{t.privacy}</Link>
            <span aria-hidden="true">•</span>
            <Link to="/conditions-utilisation" aria-label="Lire les conditions générales d'utilisation" className="hover:text-slate-300 transition-colors">{t.terms}</Link>
          </div>

          <div className="flex items-center gap-1 text-slate-400">
            <span>Fait avec la Téranga au</span>
            <span className="font-extrabold text-emerald-400">Sénégal 🇸🇳</span>
            {/* Honeypot trap link for malicious scrapers (invisible to users, ignored by good bots via robots.txt) */}
            <a
              href="/trap/site-mirror"
              rel="nofollow"
              aria-hidden="true"
              tabIndex={-1}
              className="sr-only"
            >
              Archive interne
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
};
