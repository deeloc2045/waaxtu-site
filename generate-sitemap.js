import fs from 'fs';
import path from 'path';

const DOMAIN = (process.env.APP_URL || 'https://waaxtu-app.online').replace(/\/+$/, '');

const routes = [
  { url: '/', changefreq: 'daily', priority: '1.0' },
  { url: '/accueil', changefreq: 'daily', priority: '1.0' },
  { url: '/pourquoi-waaxtu', changefreq: 'weekly', priority: '0.9' },
  { url: '/comment-ca-marche', changefreq: 'weekly', priority: '0.9' },
  { url: '/espace-proprietaire', changefreq: 'weekly', priority: '0.9' },
  { url: '/blog-immobilier', changefreq: 'daily', priority: '0.9' },
  { url: '/temoignages-clients', changefreq: 'weekly', priority: '0.8' },
  { url: '/partenariat', changefreq: 'weekly', priority: '0.8' },
  { url: '/faq-immobilier-senegal', changefreq: 'weekly', priority: '0.8' },
  { url: '/mentions-legales', changefreq: 'monthly', priority: '0.6' },
  { url: '/politique-de-confidentialite', changefreq: 'monthly', priority: '0.6' },
  { url: '/conditions-utilisation', changefreq: 'monthly', priority: '0.6' },

  // Pages SEO Villes générées par Google AI pour Google Search
  { url: '/villes/dakar', changefreq: 'daily', priority: '0.95' },
  { url: '/villes/saly', changefreq: 'daily', priority: '0.95' },
  { url: '/villes/thies', changefreq: 'weekly', priority: '0.85' },
  { url: '/villes/almadies', changefreq: 'daily', priority: '0.9' },
  { url: '/villes/mermoz', changefreq: 'weekly', priority: '0.85' },
  { url: '/villes/ngor', changefreq: 'weekly', priority: '0.85' },
  { url: '/villes/plateau', changefreq: 'weekly', priority: '0.85' },
  { url: '/villes/yoff', changefreq: 'weekly', priority: '0.85' },

  // Pages SEO Types de location générées par Google AI
  { url: '/location/studio-meuble-heure-dakar', changefreq: 'daily', priority: '0.9' },
  { url: '/location/chambre-privee-discrete', changefreq: 'daily', priority: '0.9' },
  { url: '/location/appartement-courte-duree-saly', changefreq: 'weekly', priority: '0.85' },
  { url: '/location/sejour-transit-aeroport-dakar', changefreq: 'weekly', priority: '0.8' },

  // Pages Guides & Référencement éditorial générées par Google AI
  { url: '/guide/comment-louer-logement-heure-senegal', changefreq: 'weekly', priority: '0.85' },
  { url: '/guide/tarifs-location-courte-duree-dakar', changefreq: 'weekly', priority: '0.85' },
  { url: '/guide/securite-discretion-location-heure', changefreq: 'monthly', priority: '0.75' },
  { url: '/guide/devenir-hote-rentabiliser-logement-dakar', changefreq: 'weekly', priority: '0.85' },
];

export const generateSitemapXml = () => {
  const currentDate = new Date().toISOString().split('T')[0];

  const urlset = routes.map(route => `  <url>
    <loc>${DOMAIN}${route.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlset}
</urlset>`;
};

const writeStaticSitemap = () => {
  const sitemap = generateSitemapXml();
  const publicDir = path.resolve(process.cwd(), 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir);
  }

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
  console.log('Sitemap dynamically generated successfully at public/sitemap.xml');
};

writeStaticSitemap();

