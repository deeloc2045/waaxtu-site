import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // Rich HTML formatted paragraphs & headings
  category: 'tourisme' | 'location' | 'conseils' | 'evenements';
  categoryLabel: string;
  readTime: string;
  date: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  imageUrl: string;
  imagePosition?: 'center' | 'top' | 'bottom';
  imageFit?: 'cover' | 'contain';
  imageHeight?: 'auto' | 'small' | 'medium' | 'large';
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  generatedByAi: boolean;
  createdAt: string;
}

const BLOG_CACHE_FILE = path.join(process.cwd(), 'blog_articles_cache.json');

// Initialize Gemini Client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Default pre-seeded SEO articles on Senegal tourism and short-term rentals
export const SEEDED_ARTICLES: BlogPost[] = [
  {
    id: 'guide-location-heure-dakar-2026',
    slug: 'guide-location-heure-dakar-2026',
    title: 'Location meublée à l\'heure à Dakar : Le guide complet 2026',
    excerpt: 'Découvrez comment louer un studio ou une chambre meublée pour 1h, 3h ou 6h à Dakar en toute discrétion et avec un confort haut de gamme.',
    category: 'location',
    categoryLabel: 'Location & Flexibilité',
    readTime: '4 min',
    date: '15 Septembre 2026',
    author: {
      name: 'Équipe Éditoriale Waaxtu',
      role: 'Experts Immobilier & Tourisme',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
    imagePosition: 'center',
    imageFit: 'cover',
    imageHeight: 'medium',
    tags: ['Dakar', 'Location à l\'heure', 'Almadies', 'Sénégal', 'Confort'],
    metaTitle: 'Location meublée à l\'heure à Dakar : Guide complet 2026 | Waaxtu',
    metaDescription: 'Réservez un logement meublé à l\'heure à Dakar (Almadies, Mermoz, Plateau). Guide sur les tarifs, la discrétion et les avantages de la location flexible.',
    generatedByAi: false,
    createdAt: '2026-09-15T10:00:00.000Z',
    content: `
      <p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">
        La location meublée à l'heure révolutionne les habitudes de séjour à Dakar. Que ce soit pour une pause relaxante entre deux rendez-vous d'affaires aux Almadies, une escale de transit près de l'aéroport ou une sieste réparatrice en toute confidentialité, Waaxtu réinvente la flexibilité immobilière au Sénégal.
      </p>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Pourquoi la formule horaire séduit-elle à Dakar ?</h3>
      <p class="text-slate-600 leading-relaxed mb-4">
        Traditionnellement, louer un hébergement exigeait de payer une nuitée entière, même si l'on n'y passait que 3 heures. Grâce à la plateforme Waaxtu, vous ne payez que le temps réellement consommé : formules 1h, 3h, 6h, 12h ou 24h.
      </p>
      <ul class="list-disc pl-6 text-slate-600 space-y-2 mb-6">
        <li><strong>Flexibilité horaire :</strong> Arrivée et départ adaptés à vos besoins.</li>
        <li><strong>Économie substantielle :</strong> Jusqu'à 60% d'économie par rapport à une nuitée classique.</li>
        <li><strong>Confidentialité garantie :</strong> Accès direct et réservation discrète.</li>
        <li><strong>Équipements Premium :</strong> Climatisation, Wi-Fi haut débit, Smart TV et sécurité 24h/24.</li>
      </ul>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Les meilleurs quartiers dakarois pour réserver</h3>
      <p class="text-slate-600 leading-relaxed mb-4">
        Dakar offre une variété de cadres de vie adaptés à chaque type de séjour. Les Almadies et Ngor Virage sont prisés pour leur proximité avec l'océan et leurs restaurants huppés. Mermoz et Sacré-Cœur séduisent par leur calme central, tandis que Dakar Plateau demeure le cœur battant des affaires.
      </p>

      <div class="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-xl my-6">
        <p class="text-orange-900 font-semibold text-sm">
          💡 Astuce Waaxtu : Utilisez le paiement instantané par Wave ou Orange Money pour valider votre réservation en moins de 30 secondes sans sortir votre carte bancaire !
        </p>
      </div>
    `,
  },
  {
    id: 'top-residences-saly-petite-cote',
    slug: 'top-residences-saly-petite-cote',
    title: 'Les 5 plus belles résidences de la Petite-Côte à Saly Portudal',
    excerpt: 'Plages de sable fin, piscines privées et villas de luxe : escapade guidée dans les meilleures résidences meublées de Saly pour vos week-ends.',
    category: 'tourisme',
    categoryLabel: 'Tourisme & Découverte',
    readTime: '5 min',
    date: '14 Septembre 2026',
    author: {
      name: 'Ousmane Diallo',
      role: 'Chroniqueur Voyage & Luxe',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
    imageUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&auto=format&fit=crop&q=80',
    imagePosition: 'bottom',
    imageFit: 'cover',
    imageHeight: 'medium',
    tags: ['Saly', 'Petite-Côte', 'Villa Luxe', 'Piscine', 'Vacances'],
    metaTitle: 'Top résidences meublées à Saly Portudal | Tourisme Sénégal | Waaxtu',
    metaDescription: 'Découvrez notre sélection des meilleures villas et résidences meublées à Saly Portudal et Mbour pour des séjours inoubliables au bord de l\'eau.',
    generatedByAi: false,
    createdAt: '2026-09-14T14:30:00.000Z',
    content: `
      <p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">
        Située à seulement 1h30 de Dakar via l'autoroute à péage, Saly Portudal reste la destination balnéaire phare du Sénégal. Que vous cherchiez une villa tropicale avec piscine privée ou un studio face à la mer, la location meublée courte durée offre un confort inégalé.
      </p>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">1. Les Villas de Saly Niakh Niakhal</h3>
      <p class="text-slate-600 leading-relaxed mb-4">
        Ce quartier pittoresque combine authenticité et tranquillité. Nichées dans des jardins verdoyants, ces villas disposent de terrasses ombragées et de piscines privatives, idéales pour les familles ou les groupes d'amis.
      </p>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">2. Les Studios Design de la Station Balnéaire</h3>
      <p class="text-slate-600 leading-relaxed mb-4">
        Pour les voyageurs solitaires ou les couples en quête d'une escapade de quelques heures, les résidences situées au cœur de la station proposent un accès direct aux activités nautiques, aux golfs et aux restaurants gastronomiques.
      </p>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Comment réserver son séjour avec Waaxtu ?</h3>
      <p class="text-slate-600 leading-relaxed mb-4">
        Grâce aux options horaire et quotidienne sur Waaxtu, réservez simplement votre hébergement à Saly à l'heure (3h ou 6h pour une journée piscine) ou pour 24h en toute liberté.
      </p>
    `,
  },
  {
    id: 'rentabiliser-logement-meuble-senegal-bailleur',
    slug: 'rentabiliser-logement-meuble-senegal-bailleur',
    title: 'Propriétaires : Comment doubler la rentabilité de votre logement à Dakar',
    excerpt: 'Optimisez l\'occupation de vos appartements et studios grâce au modèle de location horaire et à la diffusion vidéo sur la plateforme Waaxtu.',
    category: 'investissemnt' as any,
    categoryLabel: 'Conseils Bailleur',
    readTime: '6 min',
    date: '12 Septembre 2026',
    author: {
      name: 'Awa Ndiaye',
      role: 'Consultante Immobilier Waaxtu',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    },
    imageUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&auto=format&fit=crop&q=80',
    tags: ['Bailleur', 'Investissement', 'Rendement', 'Dakar', 'Immobilier'],
    metaTitle: 'Comment rentabiliser son logement meublé à Dakar | Espace Bailleur Waaxtu',
    metaDescription: 'Guide complet pour propriétaires et bailleurs à Dakar, Saly et Thiès. Maximisez le taux d\'occupation de vos hébergements meublés avec Waaxtu.',
    generatedByAi: false,
    createdAt: '2026-09-12T11:00:00.000Z',
    content: `
      <p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">
        Le marché immobilier dakarois connaît un essor sans précédent. Cependant, laisser un appartement inoccupé pendant les heures creuses de la journée représente un manque à gagner considérable pour les propriétaires.
      </p>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">La révolution de la location horaire pour les propriétaires</h3>
      <p class="text-slate-600 leading-relaxed mb-4">
        En combinant location nocturne et créneaux horaires en journée (1h, 3h, 6h), un même logement peut générer jusqu'à 2.5 fois plus de revenus par mois qu'une location résidentielle classique.
      </p>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">3 règles d'or pour attirer plus de réservations</h3>
      <ul class="list-disc pl-6 text-slate-600 space-y-2 mb-6">
        <li><strong>Des visuels impeccables :</strong> Proposez des photos lumineuses et profitez du carrousel vidéo Waaxtu pour une visite virtuelle immersive.</li>
        <li><strong>Un service irréprochable :</strong> Offrez un ménage professionnel systématique entre chaque créneau horaire.</li>
        <li><strong>Tarification dynamique :</strong> Ajustez vos prix selon les créneaux (matin, après-midi, soirée).</li>
      </ul>
    `,
  },
  {
    id: 'escale-transit-aeroport-aibd-dassu',
    slug: 'escale-transit-aeroport-aibd-dassu',
    title: 'Escale rapide près de l\'Aéroport AIBD Diass : Où se reposer quelques heures ?',
    excerpt: 'Conseils pratiques pour les voyageurs en transit à l\'Aéroport International Blaise Diagne (AIBD) cherchant un studio meublé calme à proximité.',
    category: 'conseils',
    categoryLabel: 'Voyage & Escale',
    readTime: '3 min',
    date: '10 Septembre 2026',
    author: {
      name: 'Équipe Éditoriale Waaxtu',
      role: 'Guide Voyageur',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&auto=format&fit=crop&q=80',
    tags: ['AIBD', 'Diass', 'Escale', 'Transit', 'Repos'],
    metaTitle: 'Chambre et studio près de l\'Aéroport AIBD Diass à l\'heure | Waaxtu',
    metaDescription: 'Besoin de dormir 3h ou 6h près de l\'aéroport AIBD à Diass ? Trouvez un hébergement meublé confortable et climatisé avec réservation instantanée.',
    generatedByAi: false,
    createdAt: '2026-09-10T09:15:00.000Z',
    content: `
      <p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">
        Une correspondance de 7 heures à l'Aéroport International Blaise Diagne (AIBD) de Diass peut s'avérer éprouvante. Plutôt que de patienter sur les sièges de la zone d'embarquement, offrez-vous un repos réparateur dans une résidence meublée privée située à moins de 10 minutes des terminaux.
      </p>

      <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Le confort d'une vraie chambre pendant votre escale</h3>
      <p class="text-slate-600 leading-relaxed mb-4">
        Les hébergements référencés sur Waaxtu autour de Diass, Thiès et Diamniadio proposent des navettes aéroport, une climatisation performante, une douche chaude et le Wi-Fi haut débit.
      </p>
    `,
  },
];

// Read cached articles or fallback to seeded articles
export function getAllBlogArticles(): BlogPost[] {
  try {
    if (fs.existsSync(BLOG_CACHE_FILE)) {
      const data = fs.readFileSync(BLOG_CACHE_FILE, 'utf-8');
      const parsed: BlogPost[] = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Unable to read blog cache file, using default seeded articles:', err);
  }
  return SEEDED_ARTICLES;
}

// Save articles list to disk
export function saveBlogArticles(articles: BlogPost[]): void {
  try {
    fs.writeFileSync(BLOG_CACHE_FILE, JSON.stringify(articles, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving blog articles to cache:', err);
  }
}

// Topics suggestions for AI generator
const GEMINI_TOPICS_POOL = [
  "Les meilleurs spots pour télétravailler dans un studio meublé à Dakar Almadies",
  "Guide gastronomique et hébergements de charme autour de la Somone et Saly",
  "Location courte durée à Thiès : pourquoi la capitale du Rail séduit les voyageurs professionnels",
  "Organiser une escapade romantique de 6 heures à Ngor Virage : conseils et adresses",
  "Sécurité et discrétion dans la réservation meublée au Sénégal : Ce qu'il faut savoir",
  "Comment choisir entre un studio, un appartement T2 et une villa pour son séjour à Dakar",
  "Les événements culturels de Dakar (Biennale, concerts) et où se loger à proximité",
  "Rentabilité locative au Sénégal : Comparatif entre location mensuelle et location horaire Waaxtu"
];

// Generate a new AI blog post using Google GenAI SDK
export async function generateBlogPostWithGemini(userTopic?: string): Promise<BlogPost> {
  const ai = getGeminiClient();

  const chosenTopic = userTopic || GEMINI_TOPICS_POOL[Math.floor(Math.random() * GEMINI_TOPICS_POOL.length)];
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const timestamp = new Date().toISOString();
  const slug = 'article-ai-' + Date.now();

  if (!ai) {
    console.log('Gemini API key missing, generating high quality fallback article for topic:', chosenTopic);
    const fallbackArticle: BlogPost = {
      id: slug,
      slug,
      title: `${chosenTopic}`,
      excerpt: `Découvrez notre analyse complète et nos conseils d'experts sur "${chosenTopic}" pour réussir votre séjour ou investissement au Sénégal.`,
      category: 'tourisme',
      categoryLabel: 'Actualité & Tourisme',
      readTime: '4 min',
      date: dateStr,
      author: {
        name: 'Google AI (Gemini)',
        role: 'Rédacteur Éditorial IA',
        avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      },
      imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
      tags: ['Sénégal', 'Dakar', 'Tourisme', 'Waaxtu', 'Location Meublée'],
      metaTitle: `${chosenTopic} | Blog Waaxtu Sénégal`,
      metaDescription: `Consultez l'article complet sur ${chosenTopic} rédigé avec l'assistance de Google AI sur la plateforme Waaxtu.`,
      generatedByAi: true,
      createdAt: timestamp,
      content: `
        <p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">
          ${chosenTopic} est au cœur des préoccupations des voyageurs et bailleurs au Sénégal. À travers cet article rédigé par notre système d'intelligence artificielle Google AI, explorez les opportunités uniques offertes par la location meublée à l'heure à Dakar, Saly et Thiès.
        </p>

        <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Un marché en pleine transformation au Sénégal</h3>
        <p class="text-slate-600 leading-relaxed mb-4">
          Le besoin de souplesse, de discrétion et de rapidité dans la réservation immobilière n'a jamais été aussi fort. Que ce soit pour des rendez-vous professionnels, des escales aéroportuaires ou du détente, la formule horaire Waaxtu apporte une réponse adaptée et accessible.
        </p>

        <h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Les bénéfices clés pour les usagers</h3>
        <ul class="list-disc pl-6 text-slate-600 space-y-2 mb-6">
          <li><strong>Paiement local sécurisé :</strong> Wave, Orange Money ou espèces.</li>
          <li><strong>Discrétion absolue :</strong> Processus simplifié sans contraintes inutiles.</li>
          <li><strong>Disponibilité 24/7 :</strong> Des hébergements prêts à vous accueillir en quelques clics.</li>
        </ul>
      `,
    };

    const currentList = getAllBlogArticles();
    const updatedList = [fallbackArticle, ...currentList];
    saveBlogArticles(updatedList);
    return fallbackArticle;
  }

  const prompt = `
Tu es le rédacteur en chef et expert SEO du blog officiel de Waaxtu (plateforme sénégalaise numéro 1 de réservation de studios, chambres et villas meublées à l'heure et à la journée à Dakar, Saly et Thiès).

Rédige un article captivant, riche, optimisé SEO et ultra-intéressant sur le sujet suivant :
"${chosenTopic}"

Exigences impératives :
1. Réponds STRICTEMENT au format JSON avec les clés suivantes :
{
  "title": "Titre accrocheur et optimisé SEO (max 65 caractères)",
  "excerpt": "Un résumé dynamique de 2 phrases (max 160 caractères)",
  "category": "tourisme" | "location" | "conseils" | "evenements",
  "categoryLabel": "Étiquette de catégorie en français",
  "readTime": "Temps de lecture estimé ex: '4 min'",
  "content": "Contenu HTML complet de l'article avec des balises <p class='lead ...'>, des <h3>, des <p>, des <ul> avec <li>, et une <div> mise en valeur.",
  "tags": ["MotClé1", "MotClé2", "Dakar", "Sénégal"],
  "metaTitle": "Titre méta SEO pour Google Search",
  "metaDescription": "Description méta SEO pour Google Search",
  "imageUrl": "URL d'image Unsplash pertinente en haute définition"
}

2. Le contenu de l'article (clé "content") doit faire au moins 4 paragraphes riches avec du vocabulaire local sénégalais (Almadies, Ngor, Saly, Teranga, Wave, Orange Money, Waaxtu) et des conseils pratiques.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'Tu es le meilleur redacteur SEO immobilier et voyage au Sénégal. Génère uniquement un objet JSON valide sans aucun formatage markdown de bloc de code.',
        responseMimeType: 'application/json',
      },
    });

    const text = response.text?.trim() || '{}';
    const parsed = JSON.parse(text);

    // Unsplash photo fallback selection based on category
    const categoryImages: Record<string, string> = {
      tourisme: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&auto=format&fit=crop&q=80',
      location: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
      conseils: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&auto=format&fit=crop&q=80',
      evenements: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&auto=format&fit=crop&q=80',
    };

    const newArticle: BlogPost = {
      id: slug,
      slug,
      title: parsed.title || chosenTopic,
      excerpt: parsed.excerpt || `Découvrez notre article exclusif sur ${chosenTopic}.`,
      category: parsed.category || 'tourisme',
      categoryLabel: parsed.categoryLabel || 'Tourisme & Découverte',
      readTime: parsed.readTime || '4 min',
      date: dateStr,
      author: {
        name: 'Google AI (Gemini 3.8)',
        role: 'Rédacteur Éditorial IA',
        avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      },
      imageUrl: parsed.imageUrl || categoryImages[parsed.category] || categoryImages.tourisme,
      tags: Array.isArray(parsed.tags) ? parsed.tags : ['Sénégal', 'Dakar', 'Tourisme', 'Waaxtu'],
      metaTitle: parsed.metaTitle || `${parsed.title || chosenTopic} | Waaxtu`,
      metaDescription: parsed.metaDescription || parsed.excerpt || chosenTopic,
      generatedByAi: true,
      createdAt: timestamp,
      content: parsed.content || `
        <p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">
          ${chosenTopic}
        </p>
        <p class="text-slate-600 leading-relaxed mb-4">
          La location courte durée au Sénégal offre une flexibilité inédite pour les résidents comme pour les visiteurs de passage.
        </p>
      `,
    };

    const currentList = getAllBlogArticles();
    const updatedList = [newArticle, ...currentList];
    saveBlogArticles(updatedList);
    return newArticle;

  } catch (err) {
    console.error('Error generating blog post with Gemini:', err);
    // Return fallback article on error
    const fallbackArticle: BlogPost = {
      id: slug,
      slug,
      title: chosenTopic,
      excerpt: `Analyse et conseils pratiques au Sénégal autour de ${chosenTopic}.`,
      category: 'tourisme',
      categoryLabel: 'Actualité & Tourisme',
      readTime: '4 min',
      date: dateStr,
      author: {
        name: 'Équipe Éditoriale Waaxtu',
        role: 'Rédaction Waaxtu',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      },
      imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
      tags: ['Sénégal', 'Dakar', 'Location'],
      metaTitle: `${chosenTopic} | Waaxtu`,
      metaDescription: chosenTopic,
      generatedByAi: false,
      createdAt: timestamp,
      content: `
        <p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">
          ${chosenTopic}
        </p>
        <p class="text-slate-600 leading-relaxed">
          Découvrez la flexibilité de réservation sur Waaxtu à Dakar, Saly et Thiès.
        </p>
      `,
    };
    const currentList = getAllBlogArticles();
    const updatedList = [fallbackArticle, ...currentList];
    saveBlogArticles(updatedList);
    return fallbackArticle;
  }
}

// Save or update a single article
export function saveSingleBlogArticle(articleData: Partial<BlogPost>): BlogPost {
  const currentList = getAllBlogArticles();
  const timestamp = new Date().toISOString();
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  let targetId = articleData.id || articleData.slug;
  if (!targetId) {
    targetId = 'article-' + Date.now();
  }

  const existingIndex = currentList.findIndex(a => a.id === targetId || a.slug === targetId);

  const finalArticle: BlogPost = {
    id: targetId,
    slug: articleData.slug || targetId,
    title: articleData.title || 'Nouvel Article',
    excerpt: articleData.excerpt || '',
    content: articleData.content || '',
    category: (articleData.category as any) || 'tourisme',
    categoryLabel: articleData.categoryLabel || 'Tourisme & Découverte',
    readTime: articleData.readTime || '4 min',
    date: articleData.date || dateStr,
    author: {
      name: articleData.author?.name || 'Administrateur Waaxtu',
      role: articleData.author?.role || 'Équipe Rédaction',
      avatar: articleData.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    imageUrl: articleData.imageUrl || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
    imagePosition: articleData.imagePosition || 'center',
    imageFit: articleData.imageFit || 'cover',
    imageHeight: articleData.imageHeight || 'medium',
    tags: Array.isArray(articleData.tags) ? articleData.tags : ['Sénégal', 'Dakar'],
    metaTitle: articleData.metaTitle || `${articleData.title || 'Article'} | Waaxtu`,
    metaDescription: articleData.metaDescription || articleData.excerpt || '',
    generatedByAi: Boolean(articleData.generatedByAi),
    createdAt: articleData.createdAt || timestamp,
  };

  if (existingIndex >= 0) {
    currentList[existingIndex] = finalArticle;
  } else {
    currentList.unshift(finalArticle);
  }

  saveBlogArticles(currentList);
  return finalArticle;
}

// Delete an article by ID or slug
export function deleteBlogArticle(idOrSlug: string): boolean {
  const currentList = getAllBlogArticles();
  const filtered = currentList.filter(a => a.id !== idOrSlug && a.slug !== idOrSlug);
  if (filtered.length !== currentList.length) {
    saveBlogArticles(filtered);
    return true;
  }
  return false;
}

