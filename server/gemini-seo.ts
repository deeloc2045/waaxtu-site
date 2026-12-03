import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

export interface SeoPageData {
  slug: string;
  category: 'villes' | 'location' | 'guide';
  url: string;
  title: string; // Meta title
  metaDescription: string;
  keywords: string[];
  h1: string;
  badge: string;
  intro: string;
  highlights: Array<{ icon: string; title: string; desc: string }>;
  contentSections: Array<{ title: string; content: string }>;
  pricingTable?: Array<{ duration: string; price: string; note: string }>;
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: Array<{ title: string; url: string }>;
  lastUpdated: string;
  generatedByAi: boolean;
}

export interface SeoTargetDefinition {
  slug: string;
  category: 'villes' | 'location' | 'guide';
  title: string;
  targetKeyword: string;
  locationContext?: string;
  priority: string;
  changefreq: string;
}

export const SEO_TARGETS: SeoTargetDefinition[] = [
  // Villes & Quartiers
  {
    slug: 'dakar',
    category: 'villes',
    title: 'Location studio et chambre meublée à l\'heure à Dakar',
    targetKeyword: 'location studio heure dakar',
    locationContext: 'Dakar capitale (Almadies, Mermoz, Plateau, Ngor, Yoff)',
    priority: '0.9',
    changefreq: 'daily',
  },
  {
    slug: 'saly',
    category: 'villes',
    title: 'Location appartement et villa à l\'heure à Saly Portudal',
    targetKeyword: 'location meublee heure saly portudal',
    locationContext: 'Saly Portudal, Mbour et la Petite Côte',
    priority: '0.9',
    changefreq: 'daily',
  },
  {
    slug: 'thies',
    category: 'villes',
    title: 'Chambre et studio meublé à l\'heure à Thiès',
    targetKeyword: 'location heure thies senegal',
    locationContext: 'Thiès ville, Cité Lamy et périphérie',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    slug: 'almadies',
    category: 'villes',
    title: 'Studios VIP et suites privées aux Almadies Dakar',
    targetKeyword: 'studio almadies heure dakar',
    locationContext: 'Les Almadies, Pointe des Almadies, Ngor Virage',
    priority: '0.9',
    changefreq: 'daily',
  },
  {
    slug: 'mermoz',
    category: 'villes',
    title: 'Studios discrets et confortables à Mermoz et Sacré-Cœur',
    targetKeyword: 'location chambre discrete mermoz dakar',
    locationContext: 'Mermoz, Sacré-Cœur 1-2-3, VDN',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    slug: 'ngor',
    category: 'villes',
    title: 'Appartements et chambres vue mer à Ngor et Virage',
    targetKeyword: 'chambre meublee ngor virage heure',
    locationContext: 'Ngor village, plage, île et route du Virage',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    slug: 'plateau',
    category: 'villes',
    title: 'Espaces repos affaires et studios au Plateau Dakar',
    targetKeyword: 'location studio plateau dakar heure',
    locationContext: 'Dakar Plateau, centre d\'affaires et ministères',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    slug: 'yoff',
    category: 'villes',
    title: 'Logements calmes et discrets à Yoff et Ouest-Foire',
    targetKeyword: 'studio calme yoff ouest foire heure',
    locationContext: 'Yoff Tonghor, BCEAO, Ouest-Foire',
    priority: '0.8',
    changefreq: 'weekly',
  },

  // Types de location / Requêtes de recherche fortes
  {
    slug: 'studio-meuble-heure-dakar',
    category: 'location',
    title: 'Studio meublé à l\'heure à Dakar : 1h, 3h, 6h, 12h ou 24h',
    targetKeyword: 'louer studio meuble heure dakar',
    locationContext: 'Dakar métropole',
    priority: '0.9',
    changefreq: 'daily',
  },
  {
    slug: 'chambre-privee-discrete',
    category: 'location',
    title: 'Chambre privée discrète sans engagement au Sénégal',
    targetKeyword: 'chambre privee discrete heure senegal',
    locationContext: 'Sénégal (Dakar, Saly, Thiès)',
    priority: '0.9',
    changefreq: 'daily',
  },
  {
    slug: 'appartement-courte-duree-saly',
    category: 'location',
    title: 'Appartement courte durée et détente à Saly Portudal',
    targetKeyword: 'appartement courte duree saly',
    locationContext: 'Saly, Petite Côte',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    slug: 'sejour-transit-aeroport-dakar',
    category: 'location',
    title: 'Espace repos et transit aéroport AIBD & Dakar',
    targetKeyword: 'chambre repos transit aeroport dakar',
    locationContext: 'Aéroport International Blaise Diagne (AIBD) & Dakar',
    priority: '0.8',
    changefreq: 'weekly',
  },

  // Guides & Référencement éditorial
  {
    slug: 'comment-louer-logement-heure-senegal',
    category: 'guide',
    title: 'Guide complet : Comment réserver un logement à l\'heure au Sénégal',
    targetKeyword: 'comment reserver chambre heure senegal waaxtu',
    locationContext: 'Sénégal',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    slug: 'tarifs-location-courte-duree-dakar',
    category: 'guide',
    title: 'Tarifs et prix des locations meublées à l\'heure à Dakar',
    targetKeyword: 'prix location heure dakar tarif studio',
    locationContext: 'Dakar & Sénégal',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    slug: 'securite-discretion-location-heure',
    category: 'guide',
    title: 'Sécurité, confidentialité et discrétion avec Waaxtu',
    targetKeyword: 'location chambre confidentialite discretion dakar',
    locationContext: 'Dakar, Saly, Thiès',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    slug: 'devenir-hote-rentabiliser-logement-dakar',
    category: 'guide',
    title: 'Bailleurs : Comment rentabiliser son studio meublé à l\'heure',
    targetKeyword: 'rentabiliser studio meuble dakar bailleur waaxtu',
    locationContext: 'Sénégal',
    priority: '0.8',
    changefreq: 'weekly',
  },
];

const CACHE_DIR = path.resolve(process.cwd(), 'data', 'seo-cache');

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

let geminiClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Fallback generator for rich content when Gemini API key is absent or offline
function getFallbackPageData(target: SeoTargetDefinition): SeoPageData {
  const domain = 'https://waaxtu-immo.org';
  const url = `${domain}/${target.category}/${target.slug}`;
  const now = new Date().toISOString();

  let h1 = target.title;
  let metaDescription = `Réservez des studios, chambres et appartements meublés pour 1h, 3h, 6h, 12h ou 24h à ${target.locationContext || 'Dakar'}. Sans engagement, 100% discret, paiement Wave, Orange Money et Espèces.`;
  let intro = `Waaxtu révolutionne la location d'espaces privés à ${target.locationContext || 'Dakar, Saly et Thiès'}. Que vous cherchiez un moment de repos, un espace de travail au calme ou un pied-à-terre discret, payez uniquement le temps réellement passé avec nos forfaits flexibles 1h, 3h, 6h, 12h ou 24h.`;

  const highlights = [
    {
      icon: 'ShieldCheck',
      title: 'Discrétion & Confidentialité',
      desc: 'Accès autonome ou accueil discret, aucune obligation de nuitée complète.',
    },
    {
      icon: 'Clock',
      title: 'Formules flexibles à l\'heure',
      desc: '1h, 3h, 6h, 12h ou 24h selon vos besoins réels et votre emploi du temps.',
    },
    {
      icon: 'CreditCard',
      title: 'Paiement local sécurisé',
      desc: 'Réglez facilement par Wave, Orange Money ou directement en espèces.',
    },
    {
      icon: 'Sparkles',
      title: 'Confort & Hygiène vérifiés',
      desc: 'Climatisation, Wi-Fi haut débit, literie fraîche et ménage systématique.',
    },
  ];

  const contentSections = [
    {
      title: `Pourquoi choisir un espace à l'heure à ${target.locationContext || 'Dakar'} ?`,
      content: `Dans une métropole active comme Dakar ou les zones de détente de Saly et Thiès, les besoins d'hébergement ont évolué. Les hôtels classiques et les locations saisonnières imposent des réservations à la nuitée entière avec des check-in rigides à 14h. Avec Waaxtu, vous bénéficiez d'une liberté totale : réservez immédiatement pour quelques heures sans payer pour une nuit que vous n'utiliserez pas.`,
    },
    {
      title: 'Équipements et commodités garantis',
      content: `Tous nos hébergements partenaires sélectionnés disposent d'équipements modernes pour votre confort : climatisation individuelle, connexion Wi-Fi rapide pour le télétravail ou le streaming, salle de bain privée avec eau chaude, télévision connectée (Smart TV avec Canal+ ou Netflix) et literie de qualité hôtelière.`,
    },
    {
      title: 'Réservation instantanée et paiement facile',
      content: `La réservation s'effectue en quelques secondes depuis l'application Waaxtu ou directement en ligne. Vous choisissez votre heure d'arrivée, la durée souhaitée (1h, 3h, 6h, 12h ou 24h), et recevez immédiatement les instructions d'accès. Le paiement est 100% sécurisé via Wave, Orange Money ou en cash à l'arrivée.`,
    },
  ];

  const pricingTable = [
    { duration: '1 Heure', price: 'À partir de 10 000 FCFA', note: 'Idéal pour une pause rapide ou se rafraîchir' },
    { duration: '3 Heures', price: 'À partir de 15 000 FCFA', note: 'Parfait pour un après-midi détente ou travail au calme' },
    { duration: '6 Heures', price: 'À partir de 25 000 FCFA', note: 'Idéal pour demi-journée ou repos en transit' },
    { duration: '12 Heures', price: 'À partir de 35 000 FCFA', note: 'Journée complète ou nuitée express' },
    { duration: '24 Heures', price: 'À partir de 45 000 FCFA', note: 'Séjour complet avec toutes commodités' },
  ];

  const faqs = [
    {
      question: `Comment réserver un studio à l'heure à ${target.locationContext || 'Dakar'} ?`,
      answer: `Il vous suffit d'ouvrir l'application Waaxtu ou notre site web, de choisir la ville ou le quartier, de sélectionner la durée voulue (1h à 24h) et de valider. Vous recevez un code d'accès ou les coordonnées de l'hôte immédiatement.`,
    },
    {
      question: 'La réservation est-elle discrète et confidentielle ?',
      answer: 'Oui, la discrétion et la confidentialité sont au cœur de l\'engagement Waaxtu. Vos données personnelles restent strictement protégées et les accès aux logements sont discrets.',
    },
    {
      question: 'Quels sont les moyens de paiement acceptés ?',
      answer: 'Waaxtu accepte les moyens de paiement préférés au Sénégal : Wave, Orange Money, ainsi que le règlement en espèces auprès de l\'hôte.',
    },
    {
      question: 'Peut-on prolonger la durée sur place ?',
      answer: 'Absolument. Si le logement est disponible pour le créneau suivant, vous pouvez ajouter une ou plusieurs heures directement depuis l\'application Waaxtu en un clic.',
    },
  ];

  const relatedSlugs = SEO_TARGETS
    .filter(t => t.slug !== target.slug)
    .slice(0, 4)
    .map(t => ({
      title: t.title,
      url: `${domain}/${t.category}/${t.slug}`,
    }));

  return {
    slug: target.slug,
    category: target.category,
    url,
    title: `${target.title} | Waaxtu Sénégal`,
    metaDescription,
    keywords: [target.targetKeyword, 'waaxtu', 'location heure', 'dakar', 'saly', 'thies', 'senegal', 'wave', 'orange money'],
    h1,
    badge: 'Vérifié Waaxtu • Indexé Google Search',
    intro,
    highlights,
    contentSections,
    pricingTable,
    faqs,
    relatedSlugs,
    lastUpdated: now,
    generatedByAi: false,
  };
}

export async function generateSeoPageWithGemini(target: SeoTargetDefinition, forceRegen = false): Promise<SeoPageData> {
  ensureCacheDir();
  const cacheFile = path.join(CACHE_DIR, `${target.slug}.json`);

  if (!forceRegen && fs.existsSync(cacheFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
      return data;
    } catch (e) {
      console.warn(`Could not read cached SEO page for ${target.slug}, regenerating...`);
    }
  }

  const ai = getGeminiClient();
  if (!ai) {
    console.info(`Gemini API key not configured. Using high-quality SEO fallback for ${target.slug}`);
    const fallback = getFallbackPageData(target);
    fs.writeFileSync(cacheFile, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }

  const prompt = `
Génère une page SEO complète au format JSON pour l'indexation par Google Search pour le site web Waaxtu (https://waaxtu-immo.org).
Waaxtu est la plateforme de référence au Sénégal pour la location de studios, chambres privées et appartements meublés à l'heure (1h, 3h, 6h, 12h, 24h) à Dakar (Almadies, Mermoz, Ngor, Yoff, Plateau, Sacré-Cœur), Saly Portudal et Thiès.
Moyens de paiement : Wave, Orange Money et Espèces.
Points forts : 100% discret, sans engagement, hygiène et literie impeccables, Wi-Fi, climatisation, Smart TV, arrivée autonome.

Paramètres de la page cible :
- Slug : "${target.slug}"
- Catégorie : "${target.category}"
- Thématique / Intitulé : "${target.title}"
- Mot-clé SEO prioritaire : "${target.targetKeyword}"
- Contexte géographique : "${target.locationContext || 'Sénégal'}"

Réponds STRICTEMENT par un objet JSON valide avec cette structure exacte :
{
  "title": "Titre balise <title> sous 60 caractères, percutant, avec le mot clé principal et le nom Waaxtu",
  "metaDescription": "Description pour Google Search (140-160 caractères) optimisée pour le taux de clic (CTR)",
  "keywords": ["mot-cle-1", "mot-cle-2", "mot-cle-3", "mot-cle-4", "mot-cle-5"],
  "h1": "Titre principal H1 optimisé pour l'intention de recherche utilisateur",
  "badge": "Court badge textuel de réassurance (ex: Vérifié Waaxtu • Indexé Google)",
  "intro": "Paragraphe d'introduction riche et convaincant de 3 à 4 phrases valorisant le service à cette localisation.",
  "highlights": [
    { "icon": "ShieldCheck", "title": "...", "desc": "..." },
    { "icon": "Clock", "title": "...", "desc": "..." },
    { "icon": "CreditCard", "title": "...", "desc": "..." },
    { "icon": "Sparkles", "title": "...", "desc": "..." }
  ],
  "contentSections": [
    { "title": "Titre H2 informatif et riche en mots-clés", "content": "Paragraphe complet et informatif de 120-180 mots..." },
    { "title": "Titre H2 sur les commodités et équipements", "content": "Paragraphe complet et informatif de 120-180 mots..." },
    { "title": "Titre H2 sur la simplicité de réservation et les paiements", "content": "Paragraphe complet et informatif de 120-180 mots..." }
  ],
  "pricingTable": [
    { "duration": "1 Heure", "price": "Dès 10 000 FCFA", "note": "Pause détente ou rafraîchissement rapide" },
    { "duration": "3 Heures", "price": "Dès 15 000 FCFA", "note": "Idéal après-midi calme ou travail" },
    { "duration": "6 Heures", "price": "Dès 25 000 FCFA", "note": "Transit ou demi-journée de confort" },
    { "duration": "12 Heures", "price": "Dès 35 000 FCFA", "note": "Journée entière ou nuitée express" },
    { "duration": "24 Heures", "price": "Dès 45 000 FCFA", "note": "Séjour 24h avec autonomie complète" }
  ],
  "faqs": [
    { "question": "Question fréquente 1 avec mot-clé local ?", "answer": "Réponse claire et détaillée de 2-3 phrases." },
    { "question": "Question fréquente 2 sur les prix ou réservations ?", "answer": "Réponse claire et détaillée de 2-3 phrases." },
    { "question": "Question fréquente 3 sur la discrétion et la sécurité ?", "answer": "Réponse claire et détaillée de 2-3 phrases." },
    { "question": "Question fréquente 4 sur les moyens de paiement ?", "answer": "Réponse claire et détaillée de 2-3 phrases." }
  ]
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'Tu es le meilleur expert SEO et rédacteur web immobilier au Sénégal. Génère uniquement un JSON valide sans aucun formatage markdown de bloc de code.',
        responseMimeType: 'application/json',
      },
    });

    const text = response.text?.trim() || '{}';
    const parsed = JSON.parse(text);

    const domain = 'https://waaxtu-immo.org';
    const pageData: SeoPageData = {
      slug: target.slug,
      category: target.category,
      url: `${domain}/${target.category}/${target.slug}`,
      title: parsed.title || `${target.title} | Waaxtu Sénégal`,
      metaDescription: parsed.metaDescription || target.title,
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [target.targetKeyword],
      h1: parsed.h1 || target.title,
      badge: parsed.badge || 'Vérifié Waaxtu • Indexé Google Search',
      intro: parsed.intro || getFallbackPageData(target).intro,
      highlights: parsed.highlights || getFallbackPageData(target).highlights,
      contentSections: parsed.contentSections || getFallbackPageData(target).contentSections,
      pricingTable: parsed.pricingTable || getFallbackPageData(target).pricingTable,
      faqs: parsed.faqs || getFallbackPageData(target).faqs,
      relatedSlugs: SEO_TARGETS.filter(t => t.slug !== target.slug).slice(0, 4).map(t => ({
        title: t.title,
        url: `${domain}/${t.category}/${t.slug}`,
      })),
      lastUpdated: new Date().toISOString(),
      generatedByAi: true,
    };

    fs.writeFileSync(cacheFile, JSON.stringify(pageData, null, 2), 'utf-8');
    return pageData;
  } catch (err) {
    console.error(`Error generating SEO page with Gemini for ${target.slug}:`, err);
    const fallback = getFallbackPageData(target);
    fs.writeFileSync(cacheFile, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

export function renderSeoHtml(data: SeoPageData): string {
  const domain = 'https://waaxtu-immo.org';
  const canonicalUrl = data.url;
  const ogImage = `${domain}/icon-512.png`;

  // Schema.org JSON-LD graph
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LodgingBusiness',
        '@id': `${canonicalUrl}#business`,
        name: `Waaxtu - ${data.h1}`,
        description: data.metaDescription,
        url: canonicalUrl,
        image: ogImage,
        telephone: '+221770000000',
        priceRange: '10000 FCFA - 45000 FCFA',
        address: {
          '@type': 'PostalAddress',
          addressLocality: data.slug === 'saly' ? 'Saly Portudal' : data.slug === 'thies' ? 'Thiès' : 'Dakar',
          addressCountry: 'SN',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 14.7167,
          longitude: -17.4677,
        },
        currenciesAccepted: 'XOF',
        paymentAccepted: 'Wave, Orange Money, Cash',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: domain,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: data.category === 'villes' ? 'Villes' : data.category === 'location' ? 'Locations' : 'Guides',
            item: `${domain}/#accueil`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: data.h1,
            item: canonicalUrl,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: data.faqs.map(faq => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  const highlightsHtml = data.highlights
    .map(
      h => `
    <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-200 transition-all">
      <div class="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold mb-3">✓</div>
      <h3 class="font-bold text-slate-900 text-lg mb-1">${h.title}</h3>
      <p class="text-slate-600 text-sm leading-relaxed">${h.desc}</p>
    </div>`
    )
    .join('\n');

  const contentSectionsHtml = data.contentSections
    .map(
      sec => `
    <article class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs mb-6">
      <h2 class="text-xl sm:text-2xl font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
        <span class="w-2 h-6 bg-orange-500 rounded-full inline-block"></span>
        ${sec.title}
      </h2>
      <p class="text-slate-700 leading-relaxed text-base whitespace-pre-line">${sec.content}</p>
    </article>`
    )
    .join('\n');

  const pricingRowsHtml = (data.pricingTable || [])
    .map(
      p => `
    <tr class="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
      <td class="py-4 px-4 sm:px-6 font-bold text-slate-900">${p.duration}</td>
      <td class="py-4 px-4 sm:px-6 font-extrabold text-orange-600">${p.price}</td>
      <td class="py-4 px-4 sm:px-6 text-sm text-slate-500 hidden sm:table-cell">${p.note}</td>
    </tr>`
    )
    .join('\n');

  const faqsHtml = data.faqs
    .map(
      (f, idx) => `
    <details class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs group mb-4" ${idx === 0 ? 'open' : ''}>
      <summary class="font-bold text-slate-900 text-base sm:text-lg cursor-pointer flex items-center justify-between list-none">
        <span>${f.question}</span>
        <span class="text-orange-500 transition-transform group-open:rotate-180">▼</span>
      </summary>
      <p class="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed border-t border-slate-100 pt-3">${f.answer}</p>
    </details>`
    )
    .join('\n');

  const relatedLinksHtml = data.relatedSlugs
    .map(
      r => `
    <a href="${r.url}" class="block bg-white p-4 rounded-xl border border-slate-200 hover:border-orange-400 hover:text-orange-600 transition-all font-semibold text-sm text-slate-800">
      → ${r.title}
    </a>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="fr" class="scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${data.title}</title>
    <meta name="description" content="${data.metaDescription}" />
    <meta name="keywords" content="${data.keywords.join(', ')}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${data.title}" />
    <meta property="og:description" content="${data.metaDescription}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="Waaxtu Sénégal" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${data.title}" />
    <meta name="twitter:description" content="${data.metaDescription}" />
    <meta name="twitter:image" content="${ogImage}" />

    <!-- Favicon & Icons -->
    <link rel="icon" type="image/png" sizes="32x32" href="/icon-192.png" />
    <link rel="apple-touch-icon" href="/icon-192.png" />
    <meta name="theme-color" content="#f97316" />

    <!-- Schema.org JSON-LD Structured Data for Google Rich Snippets -->
    <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
    </script>

    <!-- Tailwind CSS CDN for instant, zero-dependency high-speed SSR rendering -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
      body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    </style>
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
    <!-- Top Bar Navigation -->
    <header class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a href="${domain}/" class="flex items-center gap-2 text-decoration-none group">
          <span class="w-9 h-9 rounded-xl bg-orange-500 text-white font-black text-xl flex items-center justify-center shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">W</span>
          <span class="text-xl font-extrabold text-slate-900 tracking-tight">Waaxtu<span class="text-orange-500">.</span></span>
        </a>

        <div class="flex items-center gap-3">
          <a href="${domain}/#accueil" class="text-sm font-semibold text-slate-700 hover:text-orange-600 hidden sm:inline-block">
            Accueil
          </a>
          <a href="${domain}/?modal=download" class="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm shadow-orange-500/25 transition-all">
            Télécharger l'App
          </a>
        </div>
      </div>
    </header>

    <!-- Breadcrumbs -->
    <nav class="bg-slate-100/70 border-b border-slate-200/60 py-2.5 px-4 text-xs text-slate-500">
      <div class="max-w-6xl mx-auto flex items-center gap-2">
        <a href="${domain}/" class="hover:text-orange-600">Accueil</a>
        <span>/</span>
        <span class="text-slate-700 font-medium capitalize">${data.category}</span>
        <span>/</span>
        <span class="text-slate-900 font-bold truncate">${data.h1}</span>
      </div>
    </nav>

    <!-- Hero Section -->
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div class="bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 text-white rounded-3xl p-6 sm:p-12 mb-10 shadow-xl relative overflow-hidden">
        <div class="relative z-10 max-w-3xl">
          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-bold mb-5">
            <span>✨</span>
            <span>${data.badge}</span>
          </div>
          <h1 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
            ${data.h1}
          </h1>
          <p class="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
            ${data.intro}
          </p>
          <div class="flex flex-wrap items-center gap-3 sm:gap-4">
            <a href="${domain}/?modal=download" class="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3.5 rounded-xl font-bold text-base shadow-lg shadow-orange-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
              📱 Réserver sur l'Application
            </a>
            <a href="${domain}/#accueil" class="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-3.5 rounded-xl font-semibold text-base transition-all">
              Découvrir les espaces
            </a>
          </div>
        </div>
      </div>

      <!-- Highlights Grid -->
      <section class="mb-12">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${highlightsHtml}
        </div>
      </section>

      <!-- Content Sections (Google Indexable Rich Text) -->
      <section class="mb-12">
        ${contentSectionsHtml}
      </section>

      <!-- Pricing Table Section -->
      ${
        data.pricingTable && data.pricingTable.length > 0
          ? `
      <section class="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs mb-12">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Grille tarifaire indicative</h2>
        <p class="text-slate-600 text-sm mb-6">Tarifs moyens constatés pour nos espaces partenaires vérifiés (tarifs en FCFA, paiement Wave / Orange Money / Espèces).</p>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 bg-slate-50">
                <th class="py-3 px-4 sm:px-6">Durée</th>
                <th class="py-3 px-4 sm:px-6">Tarif indicatif</th>
                <th class="py-3 px-4 sm:px-6 hidden sm:table-cell">Usage recommandé</th>
              </tr>
            </thead>
            <tbody>
              ${pricingRowsHtml}
            </tbody>
          </table>
        </div>
      </section>`
          : ''
      }

      <!-- FAQ Section (FAQPage Rich Snippets) -->
      <section class="mb-12">
        <div class="text-center max-w-2xl mx-auto mb-8">
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Questions fréquentes</h2>
          <p class="text-slate-600 text-sm sm:text-base">Tout ce qu'il faut savoir sur la réservation à l'heure avec Waaxtu.</p>
        </div>
        <div class="max-w-3xl mx-auto">
          ${faqsHtml}
        </div>
      </section>

      <!-- Internal Linking for Google Search Crawl Budget -->
      <section class="bg-slate-100/70 rounded-2xl p-6 border border-slate-200/60 mb-8">
        <h3 class="font-bold text-slate-900 text-base mb-3">Autres destinations et guides populaires au Sénégal</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${relatedLinksHtml}
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="bg-slate-900 text-slate-400 py-10 border-t border-slate-800 text-sm">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <span class="w-7 h-7 rounded-lg bg-orange-500 text-white font-bold text-sm flex items-center justify-center">W</span>
          <span class="font-bold text-white">Waaxtu Sénégal</span>
          <span class="text-slate-500 text-xs">© ${new Date().getFullYear()} • Tous droits réservés</span>
        </div>
        <div class="flex items-center gap-4 text-xs">
          <a href="${domain}/?modal=terms" class="hover:text-white">Conditions Générales</a>
          <a href="${domain}/?modal=privacy" class="hover:text-white">Confidentialité</a>
          <a href="${domain}/?modal=contact" class="hover:text-white">Contact</a>
          <a href="${domain}/sitemap.xml" class="hover:text-white">Sitemap XML</a>
        </div>
      </div>
    </footer>
  </body>
</html>`;
}

export async function generateAllSeoPages(force = false): Promise<{ total: number; generated: number; list: SeoPageData[] }> {
  const results: SeoPageData[] = [];
  for (const target of SEO_TARGETS) {
    try {
      const page = await generateSeoPageWithGemini(target, force);
      results.push(page);
    } catch (e) {
      console.error(`Error processing ${target.slug}:`, e);
    }
  }
  return {
    total: SEO_TARGETS.length,
    generated: results.length,
    list: results,
  };
}
