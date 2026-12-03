import React, { useState } from 'react';
import { X, Shield, Gavel, Server, CreditCard, Lock, Scale, AlertTriangle, FileText } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'legal' | 'privacy' | 'terms';
}

export const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, initialTab = 'legal' }) => {
  const [activeTab, setActiveTab] = useState<'legal' | 'privacy' | 'terms'>(initialTab);

  useSEO({
    title: activeTab === 'legal' ? 'Mentions Légales - Waaxtu' : activeTab === 'privacy' ? 'Politique de Confidentialité - Waaxtu' : 'Conditions Bailleurs - Waaxtu',
    description: 'Consultez les informations légales, les conditions d\'utilisation et la politique de confidentialité de Waaxtu Sénégal.',
    canonicalUrl: `https://www.waaxtu-immo.org/?modal=${activeTab}`,
    isActive: isOpen
  });

  // Update active tab if initialTab changes while open (optional, but good practice)
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative bg-white w-full max-w-3xl rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-scale-up my-auto" role="dialog" aria-modal="true" aria-labelledby="legal-modal-title">
        {/* Header */}
        <div className="px-6 pt-4 border-b border-slate-100 flex flex-col shrink-0 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 text-slate-800 rounded-xl flex items-center justify-center shrink-0">
                <Scale aria-hidden="true" className="w-5 h-5" />
              </div>
              <div>
                <h3 id="legal-modal-title" className="font-extrabold text-slate-900 text-lg">Informations Légales</h3>
                <p className="text-[11px] text-slate-500 font-medium">Plateforme Waaxtu</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              aria-label="Fermer la modale"
              className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors"
            >
              <X aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4" role="tablist">
            <button
              onClick={() => setActiveTab('legal')}
              role="tab"
              aria-selected={activeTab === 'legal'}
              className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors ${
                activeTab === 'legal' 
                  ? 'border-orange-500 text-orange-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Mentions Légales & CGU
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              role="tab"
              aria-selected={activeTab === 'privacy'}
              className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors ${
                activeTab === 'privacy' 
                  ? 'border-orange-500 text-orange-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Politique de Confidentialité
            </button>
            <button
              onClick={() => setActiveTab('terms')}
              role="tab"
              aria-selected={activeTab === 'terms'}
              className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors ${
                activeTab === 'terms' 
                  ? 'border-orange-500 text-orange-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Conditions Bailleurs
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 bg-slate-50">
          <div className="space-y-8 text-sm text-slate-700">

            {activeTab === 'legal' && (
              <div className="space-y-8 animate-fade-in">
                {/* 1. Éditeur */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-orange-100 text-orange-600 flex items-center justify-center text-xs">1</span>
                    Éditeur du Service
                  </h4>
                  <p className="mb-3">Le service Waaxtu (application mobile et plateforme web) est édité et exploité par :</p>
                  <ul className="space-y-2 font-medium">
                    <li><span className="text-slate-500 mr-2">Dénomination sociale :</span> <strong className="text-slate-900">Tonss Production</strong></li>
                    <li><span className="text-slate-500 mr-2">Forme juridique :</span> <strong className="text-slate-900">Enterprise Individuelle</strong></li>
                    <li><span className="text-slate-500 mr-2">Siège social :</span> <strong className="text-slate-900">U 02 des Parcelles Assainies, Dakar, Sénégal</strong></li>
                    <li><span className="text-slate-500 mr-2">NINNEA / RCCM :</span> <strong className="text-slate-900">NINEA : 013137858 - RCCM : SN.DKR.2026.A.21973</strong></li>
                    <li><span className="text-slate-500 mr-2">Email de contact :</span> <strong className="text-slate-900">contact@waaxtu-app.online</strong></li>
                    <li><span className="text-slate-500 mr-2">Téléphone :</span> <strong className="text-slate-900">33 843 77 35 / 76 027 19 39</strong></li>
                    <li><span className="text-slate-500 mr-2">Directeur de la publication :</span> <strong className="text-slate-900">Alioune Cisse</strong></li>
                  </ul>
                </section>

                {/* 2. Hébergement */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center text-xs">2</span>
                    Hébergement
                  </h4>
                  <p className="mb-3">La plateforme Waaxtu est hébergée par :</p>
                  <ul className="space-y-2 font-medium">
                    <li><span className="text-slate-500 mr-2">Hébergeur :</span> <strong className="text-slate-900">Hosting</strong></li>
                    <li><span className="text-slate-500 mr-2">Adresse :</span> <strong className="text-slate-900">Hosting</strong></li>
                    <li><span className="text-slate-500 mr-2">Site Internet :</span> <a href="https://www.waaxtu-immo.org" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">www.waaxtu-immo.org</a></li>
                  </ul>
                </section>

                {/* 3. Modèle Économique & Tarification */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs">3</span>
                    Modèle Économique & Tarification
                  </h4>
                  
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-bold text-slate-800 mb-2">A. Gratuité pour les Bailleurs (0 % de Commission)</h5>
                      <p className="leading-relaxed">
                        <strong className="text-emerald-600">Engagement :</strong> Waaxtu applique un modèle de <strong>0 % de commission</strong> sur l'ensemble des revenus générés par les bailleurs, hôtes et propriétaires d'espaces ou de véhicules.
                      </p>
                      <p className="leading-relaxed mt-2">
                        Le bailleur perçoit l'intégralité du tarif de réservation qu'il définit pour la mise à disposition de son bien, sous réserve des éventuels frais de transfert ou de transaction appliqués par les opérateurs de paiement tiers (Mobile Money, banques, etc.).
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <h5 className="font-bold text-slate-800 mb-2">B. Frais de Service pour les Clients</h5>
                      <p className="leading-relaxed mb-2">
                        Des frais de service sont ajoutés au montant de la réservation à la charge exclusive du client (locataire/utilisateur).
                      </p>
                      <p className="leading-relaxed mb-2">
                        Ces frais de service permettent de couvrir les coûts d'exploitation de la plateforme, le support client, la sécurisation des transactions et le développement continu du service.
                      </p>
                      <p className="leading-relaxed text-slate-600 italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                        Le montant exact des frais de service est clairement affiché de manière transparente au client avant la confirmation et le paiement de la réservation.
                      </p>
                    </div>
                  </div>
                </section>

                {/* 4. Propriété Intellectuelle */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-purple-100 text-purple-600 flex items-center justify-center text-xs">4</span>
                    Propriété Intellectuelle
                  </h4>
                  <p className="leading-relaxed mb-3">
                    L'ensemble des éléments constituant l'application et le site web Waaxtu (logos, marques, visuels, textes, architectures, bases de données, logiciels) est la propriété exclusive de <strong>Tonss Production</strong> ou fait l'objet d'un droit d'utilisation accordé à cette dernière.
                  </p>
                  <p className="leading-relaxed">
                    Toute reproduction, représentation, modification ou adaptation totale ou partielle de la marque Waaxtu ou de son contenu, sans autorisation écrite préalable, est strictement interdite.
                  </p>
                </section>

                {/* 5. Protection des Données Personnelles */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-pink-100 text-pink-600 flex items-center justify-center text-xs">5</span>
                    Protection des Données Personnelles
                  </h4>
                  <p className="leading-relaxed mb-3">
                    Conformément aux réglementations en vigueur relatives à la protection des données à caractère personnel :
                  </p>
                  <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                    <li>Waaxtu collecte les données nécessaires à la création de compte, à la mise en relation entre bailleurs et clients, ainsi qu'à la gestion des réservations et paiements.</li>
                    <li>Les données recueillies ne sont <strong>en aucun cas vendues à des tiers</strong>.</li>
                    <li>Tout utilisateur dispose d'un droit d'accès, de rectification, de suppression et d'opposition sur ses données personnelles en contactant l'équipe à l'adresse email : <strong>contact@waaxtu-app.online</strong>.</li>
                  </ul>
                </section>

                {/* 6. Responsabilités */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-600 flex items-center justify-center text-xs">6</span>
                    Responsabilités
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-bold text-slate-800 mb-1 flex items-center gap-2"><Lock className="w-4 h-4 text-slate-400" /> Mise en relation</h5>
                      <p className="leading-relaxed text-slate-600">
                        Waaxtu agit en tant que plateforme technologique d'intermédiation. La responsabilité de Waaxtu ne saurait être engagée quant à la qualité, l'état, la conformité des biens loués ou l'inexécution des obligations contractuelles entre le bailleur et le client.
                      </p>
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-800 mb-1 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-slate-400" /> Disponibilité du service</h5>
                      <p className="leading-relaxed text-slate-600">
                        Waaxtu s'efforce d'assurer un accès 24/7 à sa plateforme, mais ne peut être tenue responsable des interruptions temporaires liées à la maintenance, aux pannes de réseau internet ou à tout cas de force majeure.
                      </p>
                    </div>
                  </div>
                </section>

                {/* 7. Droit Applicable & Juridiction */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-700 flex items-center justify-center text-xs">7</span>
                    Droit Applicable & Juridiction
                  </h4>
                  <p className="leading-relaxed">
                    Les présentes mentions légales sont soumises au droit <strong>Sénégalais</strong>. En cas de litige n'ayant pu trouver une résolution à l'amiable, les tribunaux compétents de <strong>Dakar</strong> seront seuls habilités à trancher.
                  </p>
                </section>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-8 animate-fade-in">
                <div className="bg-blue-50 border border-blue-100 text-blue-800 p-4 rounded-xl mb-6">
                  <p className="font-bold flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Politique de Confidentialité & Protection des Données Personnelles – Waaxtu
                  </p>
                  <p className="text-xs mt-1 text-blue-600/80">Dernière mise à jour : 28 juillet 2026</p>
                </div>
                
                <p className="leading-relaxed">
                  La présente Politique de Confidentialité décrit la manière dont la plateforme Waaxtu (incluant l'application mobile, le site web et les services associés) collecte, utilise, stocke et protège les données à caractère personnel de ses utilisateurs (bailleurs, propriétaires, clients et visiteurs).
                </p>
                <p className="leading-relaxed font-medium">
                  En utilisant Waaxtu, vous acceptez la collecte et l'utilisation de vos informations conformément à la présente politique.
                </p>

                {/* 1. Responsable */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">1</span>
                    Responsable du Traitement des Données
                  </h4>
                  <p className="mb-3">Le responsable du traitement des données personnelles collectées sur la plateforme Waaxtu est :</p>
                  <ul className="space-y-2 font-medium">
                    <li><span className="text-slate-500 mr-2">Entité / Entreprise :</span> <strong className="text-slate-900">Tonss Production</strong></li>
                    <li><span className="text-slate-500 mr-2">Siège social :</span> <strong className="text-slate-900">U 02 des Parcelles Assainies, Dakar, Sénégal</strong></li>
                    <li><span className="text-slate-500 mr-2">Email de contact :</span> <strong className="text-slate-900">contact@waaxtu-app.online</strong></li>
                    <li><span className="text-slate-500 mr-2">Téléphone :</span> <strong className="text-slate-900">33 843 77 35 / 76 027 19 39</strong></li>
                  </ul>
                </section>

                {/* 2. Données Collectées */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">2</span>
                    Données Personnelles Collectées
                  </h4>
                  <p className="mb-4">Waaxtu collecte plusieurs types d'informations pour fournir, améliorer et sécuriser ses services :</p>
                  
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-bold text-slate-800 mb-2">A. Données fournies directement par l'utilisateur</h5>
                      <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                        <li><strong>Création de compte :</strong> Nom, prénom, adresse email, numéro de téléphone, mot de passe.</li>
                        <li><strong>Vérification d'identité (Profil / Bailleurs & Clients) :</strong> Pièce d'identité (Carte Nationale d'Identité ou Passeport), photo de profil ou selfie de vérification.</li>
                        <li><strong>Informations de paiement et de transfert :</strong> Coordonnées bancaires, numéros de compte Mobile Money (Wave, Orange Money, Free Money, etc.) nécessaires pour les transactions et reversements.</li>
                        <li><strong>Annonces et Biens (Bailleurs) :</strong> Adresses des biens/véhicules proposés, photos, caractéristiques, tarifs et disponibilités.</li>
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <h5 className="font-bold text-slate-800 mb-2">B. Données collectées automatiquement</h5>
                      <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                        <li><strong>Données de géolocalisation :</strong> Avec votre accord explicite, nous collectons la position GPS de votre appareil pour vous proposer des biens/véhicules à proximité ou pour faciliter la récupération/remise du bien.</li>
                        <li><strong>Données d'utilisation et techniques :</strong> Adresse IP, type d'appareil, système d'exploitation, identifiants uniques d'appareil, journaux de connexion (logs) et données de navigation.</li>
                      </ul>
                    </div>
                  </div>
                </section>

                {/* 3. Finalités */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">3</span>
                    Finalités du Traitement des Données
                  </h4>
                  <p className="mb-3">Vos données personnelles sont collectées et traitées pour les finalités suivantes :</p>
                  <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                    <li><strong>Gestion des comptes et services :</strong> Permettre l'inscription, la gestion des profils et l'accès aux fonctionnalités de mise en relation.</li>
                    <li><strong>Traitement des réservations et paiements :</strong> Traiter les réservations, encaisser les frais de service auprès des clients et reverser l'intégralité des montants dus aux bailleurs (0 % de commission retenue par Waaxtu sur le tarif du bailleur).</li>
                    <li><strong>Sécurité et Vérification :</strong> Vérifier l'identité des utilisateurs pour prévenir la fraude, la création de faux comptes et garantir la sécurité des transactions.</li>
                    <li><strong>Communication & Support Client :</strong> Envoyer des notifications relatives aux réservations (SMS, notifications push, emails), répondre aux demandes de support et d'assistance.</li>
                    <li><strong>Amélioration du service :</strong> Analyser l'utilisation de l'application afin d'optimiser l'expérience utilisateur et développer de nouvelles fonctionnalités.</li>
                  </ul>
                </section>

                {/* 4. Partage */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">4</span>
                    Partage et Divulgation des Données
                  </h4>
                  <p className="mb-3">Waaxtu s'engage à ne jamais vendre ou louer vos données personnelles à des tiers. Vos informations peuvent être transmises uniquement dans les cas suivants :</p>
                  <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                    <li><strong>Entre utilisateurs (Bailleurs et Clients) :</strong> Une fois la réservation confirmée, les coordonnées de contact (nom, numéro de téléphone, localisation du bien) sont partagées entre le bailleur et le client pour organiser la mise à disposition.</li>
                    <li><strong>Prestataires de services tiers :</strong> Pour assurer le fonctionnement de la plateforme (opérateurs de paiement Mobile Money/banques, services d'hébergement cloud, services d'envoi de SMS/emails). Ces prestataires sont tenus par des obligations strictes de confidentialité.</li>
                    <li><strong>Obligations légales :</strong> Si la loi, une décision judiciaire ou une autorité administrative (ex: CDP, forces de l'ordre) l'exige.</li>
                  </ul>
                </section>

                {/* 5. Sécurité */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">5</span>
                    Sécurité des Données
                  </h4>
                  <p className="mb-3">Waaxtu met en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données contre la perte, le vol, l'accès non autorisé, la divulgation ou la altération :</p>
                  <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                    <li>Chiffrement des communications (HTTPS/TLS) et des données sensibles.</li>
                    <li>Accès restreint aux données personnelles réservé au seul personnel habilité.</li>
                    <li>Hébergement sur des serveurs sécurisés.</li>
                  </ul>
                </section>

                {/* 6. Durée */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">6</span>
                    Durée de Conservation des Données
                  </h4>
                  <p className="leading-relaxed mb-3">Vos données personnelles sont conservées pendant toute la durée d'activité de votre compte Waaxtu.</p>
                  <p className="leading-relaxed">En cas de clôture de compte, vos données sont archivées ou supprimées conformément aux obligations légales de conservation (notamment financières et comptables, pendant la durée prescrite par la loi).</p>
                </section>

                {/* 7. Droits */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">7</span>
                    Vos Droits
                  </h4>
                  <p className="mb-3">Conformément à la législation sur la protection des données personnelles, vous disposez des droits suivants concernant vos données :</p>
                  <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                    <li><strong>Droit d'accès :</strong> Consulter les données personnelles que nous détenons à votre sujet.</li>
                    <li><strong>Droit de rectification :</strong> Demander la modification ou la mise à jour d'informations inexactes ou incomplètes.</li>
                    <li><strong>Droit à l'effacement (Suppression) :</strong> Demander la suppression de votre compte et de vos données personnelles.</li>
                    <li><strong>Droit d'opposition et de retrait du consentement :</strong> Retirer à tout moment votre consentement pour la géolocalisation ou la réception de communications marketing.</li>
                  </ul>
                  <p className="mt-4 leading-relaxed font-medium">Pour exercer ces droits, il vous suffit de nous contacter à l'adresse email suivante : <strong>contact@waaxtu-app.online</strong>.</p>
                </section>

                {/* 8. Modifications */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">8</span>
                    Modifications de la Politique de Confidentialité
                  </h4>
                  <p className="leading-relaxed">
                    Waaxtu se réserve le droit de modifier la présente Politique de Confidentialité à tout moment. Toute mise à jour sera publiée sur l'application/site avec la date de révision mise à jour. Nous vous encourageons à consulter régulièrement cette page.
                  </p>
                </section>

                {/* 9. Contact */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">9</span>
                    Contact & Réclamations
                  </h4>
                  <p className="mb-3">Pour toute question concernant cette politique ou pour toute réclamation relative à vos données personnelles, vous pouvez nous contacter :</p>
                  <ul className="space-y-2 font-medium">
                    <li><span className="text-slate-500 mr-2">Par email :</span> <strong className="text-slate-900">contact@waaxtu-app.online</strong></li>
                    <li><span className="text-slate-500 mr-2">Par courrier :</span> <strong className="text-slate-900">Tonss Production, U 02 des Parcelles Assainies à Dakar, Sénégal</strong></li>
                  </ul>
                </section>

              </div>
            )}

            {activeTab === 'terms' && (
              <div className="space-y-8 animate-fade-in">
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-xl mb-6">
                  <p className="font-bold flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Conditions Générales d'Utilisation – Section Bailleurs & Hôtes
                  </p>
                  <p className="text-xs mt-1 text-emerald-600/80">Dernière mise à jour : 28 juillet 2026</p>
                </div>

                <p className="leading-relaxed">
                  Les présentes Conditions Générales d'Utilisation Bailleurs (ci-après « CGU Bailleurs ») régissent les relations contractuelles entre la plateforme Waaxtu (éditée par <strong className="text-slate-900">Tonss Production</strong>) et toute personne physique ou morale inscrite en qualité de propriétaire, hôte ou bailleur (ci-après le « Bailleur »).
                </p>
                <p className="leading-relaxed font-medium">
                  En inscrivant un bien, un véhicule ou un espace sur la plateforme Waaxtu, le Bailleur accepte sans réserve les présentes conditions.
                </p>

                {/* 1. Description */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">1</span>
                    Description du Service & Rôle de Waaxtu
                  </h4>
                  <ul className="space-y-4">
                    <li>
                      <h5 className="font-bold text-slate-800 mb-1">Plateforme d'intermédiation</h5>
                      <p className="leading-relaxed text-slate-600">Waaxtu met à disposition une solution technologique permettant à des Bailleurs de proposer à la réservation horaire ou journalière des biens (hébergements, espaces de travail, véhicules, matériels, etc.) à des utilisateurs clients (ci-après les « Clients »).</p>
                    </li>
                    <li className="pt-4 border-t border-slate-100">
                      <h5 className="font-bold text-slate-800 mb-1">Absence de mandat de gestion</h5>
                      <p className="leading-relaxed text-slate-600">Waaxtu agit exclusivement en qualité de tiers de mise en relation. Waaxtu n'est ni propriétaire, ni bailleur direct, ni agent immobilier, ni loueur de véhicules par lui-même.</p>
                    </li>
                  </ul>
                </section>

                {/* 2. Politiques Commerciales */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">2</span>
                    Politiques Commerciales & Tarification
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-bold text-slate-800 mb-2">A. Engagement de Commission à 0 % (Gratuité pour les Bailleurs)</h5>
                      <ul className="list-disc pl-5 space-y-2 leading-relaxed text-slate-600">
                        <li><strong>Principe :</strong> Waaxtu applique un modèle de 0 % de commission sur le tarif fixé par le Bailleur.</li>
                        <li><strong>Reversement Intégral :</strong> Pour chaque réservation effectuée et validée, le Bailleur perçoit 100 % du prix de la location qu'il a défini dans son annonce sur la plateforme.</li>
                        <li><strong>Frais de paiement tiers :</strong> L'intégralité de la valeur fixée par le Bailleur lui est reversée, sous réserve uniquement des frais administratifs ou de transfert prélevés directement par les opérateurs de paiement (Mobile Money, réseaux bancaires) le cas échéant.</li>
                      </ul>
                    </div>
                    <div className="pt-4 border-t border-slate-100">
                      <h5 className="font-bold text-slate-800 mb-2">B. Marge et Frais de Service</h5>
                      <p className="leading-relaxed text-slate-600 mb-2">Waaxtu se rémunère exclusivement par l'ajout de frais de service prélevés auprès du Client (locataire) en sus du tarif affiché par le Bailleur.</p>
                      <p className="leading-relaxed text-slate-600">Le Bailleur s'interdit de répercuter ces frais de service sur son tarif d'origine ou d'exiger un surcoût direct non mentionné sur la plateforme au moment de la remise des clés ou du bien.</p>
                    </div>
                  </div>
                </section>

                {/* 3. Obligations */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">3</span>
                    Obligations et Engagements du Bailleur
                  </h4>
                  <p className="mb-3">Le Bailleur s'engage formellement à :</p>
                  <ul className="space-y-3">
                    <li><strong className="text-slate-900">Légalité et Propriété :</strong> <span className="text-slate-600">Garantir qu'il est légalement propriétaire du bien proposé ou qu'il dispose de toutes les autorisations juridiques et sous-locations régulières nécessaires pour le mettre en location.</span></li>
                    <li><strong className="text-slate-900">Exactitude des Annonces :</strong> <span className="text-slate-600">Fournir des informations exactes, claires et à jour concernant le bien (description, photos récentes, équipements, tarification horaire, adresse exacte).</span></li>
                    <li><strong className="text-slate-900">Disponibilité Réelle :</strong> <span className="text-slate-600">Maintenir son calendrier de disponibilité à jour sur l'application Waaxtu afin d'éviter toute annulation injustifiée.</span></li>
                    <li><strong className="text-slate-900">Conformité & Sécurité :</strong> <span className="text-slate-600">Proposer un bien ou un équipement propre, sécurisé, entretenu et conforme aux normes de sécurité et de salubrité en vigueur.</span></li>
                    <li><strong className="text-slate-900">Respect des Réservations :</strong> <span className="text-slate-600">Honorer toute réservation confirmée via l'application Waaxtu dans les conditions convenues.</span></li>
                  </ul>
                </section>

                {/* 4. Modalités de Reversement */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">4</span>
                    Modalités de Reversement et Paiement
                  </h4>
                  <ul className="space-y-3">
                    <li><strong className="text-slate-900">Collecte des Fonds :</strong> <span className="text-slate-600">Les paiements effectués par les Clients sont encaissés de manière sécurisée par la plateforme Waaxtu ou ses partenaires financiers.</span></li>
                    <li><strong className="text-slate-900">Moyen de Reversement :</strong> <span className="text-slate-600">Les sommes dues au Bailleur (100 % du tarif convenu) sont transférées sur son compte Mobile Money (Wave, Orange Money, Free Money, etc.) ou son compte bancaire renseigné dans son profil Bailleur.</span></li>
                    <li><strong className="text-slate-900">Délai de Transfert :</strong> <span className="text-slate-600">Le reversement s'effectue <span className="italic">immédiatement après le début de la réservation / sous 24 heures suivant la prise de possession du bien par le Client</span>, sous réserve de l'absence de réclamation grave signalée par le Client.</span></li>
                  </ul>
                </section>

                {/* 5. Annulations */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">5</span>
                    Annulations et Litiges
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-bold text-slate-800 mb-2">A. Annulation par le Bailleur</h5>
                      <p className="leading-relaxed text-slate-600 mb-2">Toute annulation abusive de la part du Bailleur perturbe l'expérience Client et pénalise la fiabilité du service.</p>
                      <p className="leading-relaxed text-slate-600 mb-2">En cas d'annulation répétée ou injustifiée par le Bailleur, Waaxtu se réserve le droit de :</p>
                      <ul className="list-disc pl-5 space-y-1 text-slate-600">
                        <li>Suspendre temporairement ou définitivement le compte du Bailleur.</li>
                        <li>Appliquer des pénalités sous forme de restriction de visibilité de ses annonces.</li>
                      </ul>
                    </div>
                    <div className="pt-4 border-t border-slate-100">
                      <h5 className="font-bold text-slate-800 mb-2">B. Dommages & Dégradations</h5>
                      <p className="leading-relaxed text-slate-600 mb-2">Les éventuels dommages, pertes ou dégradations causés au bien par un Client relèvent de la responsabilité directe du Client.</p>
                      <p className="leading-relaxed text-slate-600">Waaxtu s'efforce de fournir les informations d'identification nécessaires pour faciliter tout recours ou arrangement amiable entre le Bailleur et le Client, mais décline toute responsabilité financière directe en cas de dégradation ou vol.</p>
                    </div>
                  </div>
                </section>

                {/* 6. Interdiction de Contournement */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">6</span>
                    Interdiction de Contournement
                  </h4>
                  <p className="leading-relaxed text-slate-600 mb-2">Le Bailleur s'interdit d'inciter ou de solliciter directement un Client rencontré via Waaxtu à effectuer une réservation en dehors de la plateforme afin de contourner le système de réservation et de paiement sécurisé.</p>
                  <p className="leading-relaxed font-medium text-red-600">Tout contournement avéré entraînera la fermeture immédiate et irrévocable du compte du Bailleur.</p>
                </section>

                {/* 7. Indépendance */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">7</span>
                    Indépendance des Parties
                  </h4>
                  <p className="leading-relaxed text-slate-600">Le Bailleur exerce son activité en toute indépendance. Les présentes CGU ne créent aucun lien de subordination, de contrat de travail, de société en participation ou de mandat d'agence entre Waaxtu et le Bailleur.</p>
                </section>

                {/* 8. Modification */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">8</span>
                    Modification, Suspension et Résiliation
                  </h4>
                  <ul className="space-y-4">
                    <li>
                      <h5 className="font-bold text-slate-800 mb-1">Résiliation par le Bailleur</h5>
                      <p className="leading-relaxed text-slate-600">Le Bailleur peut supprimer ses annonces et clôturer son compte à tout moment, sous réserve d'honorer les réservations déjà confirmées.</p>
                    </li>
                    <li className="pt-4 border-t border-slate-100">
                      <h5 className="font-bold text-slate-800 mb-1">Suspension par Waaxtu</h5>
                      <p className="leading-relaxed text-slate-600">En cas de manquement grave aux présentes CGU, de fausse déclaration, de plainte récurrente de Clients ou de comportement frauduleux, Waaxtu se réserve le droit de suspendre ou de résilier le compte du Bailleur immédiatement et sans préavis.</p>
                    </li>
                  </ul>
                </section>

                {/* 9. Droit Applicable */}
                <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center text-xs">9</span>
                    Droit Applicable et Juridiction
                  </h4>
                  <p className="leading-relaxed text-slate-600">Les présentes CGU Bailleurs sont soumises au droit <strong className="text-slate-900">Sénégalais</strong>. Tout litige relatif à leur interprétation ou à leur exécution, qui n'aura pas pu être résolu à l'amiable, sera de la compétence exclusive des tribunaux de <strong className="text-slate-900">Dakar</strong>.</p>
                </section>

              </div>
            )}

          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-white flex justify-end shrink-0">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
