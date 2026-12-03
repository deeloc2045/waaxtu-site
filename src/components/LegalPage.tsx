import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, Scale, ArrowLeft } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

interface LegalPageProps {
  tab: 'legal' | 'privacy' | 'terms';
}

const SEO_META: Record<'legal' | 'privacy' | 'terms', { title: string; description: string; path: string }> = {
  legal: {
    title: 'Mentions Légales | Waaxtu Sénégal',
    description:
      'Mentions légales de Waaxtu Sénégal (Tonss Production) : éditeur, hébergement, propriété intellectuelle et contact officiel contact@waaxtu-app.online.',
    path: '/mentions-legales',
  },
  privacy: {
    title: 'Politique de Confidentialité & Sutura | Waaxtu Sénégal',
    description:
      'Politique de confidentialité et protection des données personnelles (CDP Sénégal) de la plateforme Waaxtu : discrétion, sécurité et droits des utilisateurs.',
    path: '/politique-de-confidentialite',
  },
  terms: {
    title: 'Conditions Générales d\'Utilisation & Bailleurs | Waaxtu Sénégal',
    description:
      'Conditions générales d\'utilisation pour les clients et bailleurs sur Waaxtu Sénégal : réservation à l\'heure, paiements Wave/Orange Money et charte qualité.',
    path: '/conditions-utilisation',
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ tab }) => {
  const meta = SEO_META[tab];

  useSEO({
    title: meta.title,
    description: meta.description,
    canonicalUrl: `https://waaxtu-app.online${meta.path}`,
    isActive: true,
  });

  return (
    <main className="py-16 sm:py-20 bg-slate-50 min-h-[75vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-purple-800 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l'accueil</span>
          </Link>

          <nav aria-label="Pages légales" className="flex flex-wrap gap-2">
            <Link
              to="/mentions-legales"
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'legal'
                  ? 'bg-purple-800 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Mentions Légales</span>
            </Link>
            <Link
              to="/politique-de-confidentialite"
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'privacy'
                  ? 'bg-purple-800 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Confidentialité</span>
            </Link>
            <Link
              to="/conditions-utilisation"
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'terms'
                  ? 'bg-purple-800 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Conditions d'Utilisation</span>
            </Link>
          </nav>
        </div>

        <article className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-6 text-slate-700 text-sm leading-relaxed">
          {tab === 'legal' && (
            <>
              <header className="border-b border-slate-100 pb-6">
                <h1 className="text-2xl sm:text-3xl font-black font-['Cabinet_Grotesk'] text-slate-900">
                  Mentions Légales — Waaxtu Sénégal
                </h1>
                <p className="text-xs text-slate-500 mt-2">
                  Informations réglementaires relatives à l'édition et à l'hébergement de la plateforme Waaxtu.
                </p>
              </header>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">1. Éditeur de la plateforme</h2>
                <ul className="space-y-1.5 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <li><strong>Nom commercial :</strong> Waaxtu Sénégal (Tonss Production)</li>
                  <li><strong>Activité :</strong> Plateforme digitale de mise en relation et de réservation de logements meublés à l'heure au Sénégal (Dakar, Saly, Thiès, Mbour).</li>
                  <li><strong>Siège :</strong> Dakar, Sénégal</li>
                  <li><strong>Email de contact :</strong> <a href="mailto:contact@waaxtu-app.online" className="text-orange-600 font-bold hover:underline">contact@waaxtu-app.online</a></li>
                  <li><strong>Téléphone / WhatsApp :</strong> +221 76 027 19 39</li>
                  <li><strong>Site vitrine :</strong> <a href="https://waaxtu-app.online" className="text-purple-700 font-bold hover:underline">https://waaxtu-app.online</a></li>
                  <li><strong>Application Web :</strong> <a href="https://waaxtu-immo.org" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-bold hover:underline">https://waaxtu-immo.org</a></li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">2. Hébergement & Infrastructure</h2>
                <p>
                  L'application et les bases de données associées sont hébergées sur une infrastructure cloud sécurisée avec chiffrement TLS/SSL et sauvegardes régulières.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">3. Propriété intellectuelle</h2>
                <p>
                  Tous les contenus présents sur Waaxtu (logos, marques, textes, interfaces, visuels, vidéos et codes sources) sont protégés par le droit de la propriété intellectuelle. Toute reproduction sans autorisation écrite préalable est interdite.
                </p>
              </section>
            </>
          )}

          {tab === 'privacy' && (
            <>
              <header className="border-b border-slate-100 pb-6">
                <h1 className="text-2xl sm:text-3xl font-black font-['Cabinet_Grotesk'] text-slate-900">
                  Politique de Confidentialité & Sutura
                </h1>
                <p className="text-xs text-slate-500 mt-2">
                  Conformément à la loi sénégalaise n° 2008-12 sur la protection des données à caractère personnel (CDP).
                </p>
              </header>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">1. Principe de discrétion (Sutura)</h2>
                <p>
                  La discrétion est au cœur de Waaxtu. Vos réservations, échanges avec les hôtes et historiques de séjour sont strictement confidentiels. Aucune donnée personnelle n'est vendue ou partagée à des tiers commerciaux.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">2. Données collectées</h2>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Données de contact (nom, téléphone, email) lors des demandes de partenariat, candidatures bailleurs ou inscription newsletter.</li>
                  <li>Données techniques anonymisées (statistiques de visites et téléchargements) pour améliorer la qualité du service.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">3. Vos droits</h2>
                <p>
                  Tout utilisateur dispose d'un droit d'accès, de rectification, de suppression et d'opposition sur ses données personnelles en contactant l'équipe à :{' '}
                  <a href="mailto:contact@waaxtu-app.online" className="text-orange-600 font-bold hover:underline">
                    contact@waaxtu-app.online
                  </a>.
                </p>
              </section>
            </>
          )}

          {tab === 'terms' && (
            <>
              <header className="border-b border-slate-100 pb-6">
                <h1 className="text-2xl sm:text-3xl font-black font-['Cabinet_Grotesk'] text-slate-900">
                  Conditions Générales d'Utilisation & Bailleurs
                </h1>
                <p className="text-xs text-slate-500 mt-2">
                  Règles applicables aux voyageurs, résidents et propriétaires partenaires de Waaxtu Sénégal.
                </p>
              </header>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">1. Réservation à l'heure</h2>
                <p>
                  Waaxtu permet de réserver des studios, appartements, villas et chambres d'hôtel vérifiés pour des créneaux de 1h, 3h, 6h, 12h ou 24h via Wave Sénégal, Orange Money, Free Money ou carte bancaire.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">2. Engagements des bailleurs & hôtels</h2>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Proposer des logements conformes aux photos publiées, propres et sécurisés.</li>
                  <li>Respecter scrupuleusement les horaires réservés et la discrétion des occupants.</li>
                  <li>Maintenir des disponibilités à jour sur l'application Waaxtu.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">3. Support & Contact</h2>
                <p>
                  Pour toute question relative aux conditions d'utilisation ou à un partenariat bailleur, écrivez-nous à{' '}
                  <a href="mailto:contact@waaxtu-app.online" className="text-orange-600 font-bold hover:underline">
                    contact@waaxtu-app.online
                  </a>.
                </p>
              </section>
            </>
          )}
        </article>
      </div>
    </main>
  );
};
