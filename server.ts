import express from 'express';
import path from 'path';
import fs from 'fs';
import dns from 'node:dns';
import dotenv from 'dotenv';

// Prefer IPv4 in Docker/Coolify containers to prevent SMTP IPv6 connection timeouts
dns.setDefaultResultOrder('ipv4first');
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import {
  SEO_TARGETS,
  generateSeoPageWithGemini,
  renderSeoHtml,
  generateAllSeoPages,
  getGeminiClient,
} from './server/gemini-seo';
import { getAllBlogArticles, generateBlogPostWithGemini, saveSingleBlogArticle, deleteBlogArticle } from './server/gemini-blog';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- SMTP Helper & Configuration (Lazy Initialization) ---
export function getSmtpConfig() {
  const host = process.env.SMTP_HOST || '';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  const from = process.env.SMTP_FROM || (user ? `Waaxtu Immo <${user}>` : 'Waaxtu Immo <contact@waaxtu-app.online>');
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'contact@waaxtu-app.online';

  const isConfigured = Boolean(host.trim() && user.trim() && pass.trim());

  return { host, port, secure, user, pass, from, adminEmail, isConfigured };
}

export function getAdminRecipients(config: ReturnType<typeof getSmtpConfig>): string[] {
  const set = new Set<string>();
  if (config.adminEmail && config.adminEmail.includes('@')) {
    set.add(config.adminEmail.trim());
  }
  // Also guarantee primary admin notification addresses
  set.add('contact@waaxtu-app.online');
  set.add('deeloc2045@gmail.com');
  return Array.from(set);
}

let cachedTransporter: Transporter | null = null;
let cachedKey = '';

export function getMailTransporter(): Transporter | null {
  const config = getSmtpConfig();
  if (!config.isConfigured) {
    return null;
  }
  const currentKey = `${config.host}:${config.port}:${config.secure}:${config.user}:${config.pass}`;
  if (!cachedTransporter || cachedKey !== currentKey) {
    cachedKey = currentKey;
    cachedTransporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
      tls: {
        rejectUnauthorized: false,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return cachedTransporter;
}

// --- API Routes ---

// Healthcheck endpoint for Coolify / Docker
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});

// Dynamic robots.txt for Google Search
app.get('/robots.txt', (_req, res) => {
  const DOMAIN = (process.env.APP_URL || 'https://waaxtu-app.online').replace(/\/+$/, '');
  res.header('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\n\nSitemap: ${DOMAIN}/sitemap.xml\n`);
});

// Dynamic XML Sitemap route with all menu, legal, and AI-generated SEO pages
app.get('/sitemap.xml', (_req, res) => {
  const DOMAIN = (process.env.APP_URL || 'https://waaxtu-app.online').replace(/\/+$/, '');
  const currentDate = new Date().toISOString().split('T')[0];

  const baseRoutes = [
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
  ];

  const seoRoutes = SEO_TARGETS.map(target => ({
    url: `/${target.category}/${target.slug}`,
    changefreq: target.changefreq,
    priority: target.priority,
  }));

  const allRoutes = [...baseRoutes, ...seoRoutes];

  const urlset = allRoutes.map(route => `  <url>
    <loc>${DOMAIN}${route.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlset}
</urlset>`;

  res.header('Content-Type', 'application/xml; charset=utf-8');
  res.send(xml);
});

// --- Google AI Generated SEO Pages for Google Search Indexing ---

// City and neighborhood pages (/villes/:slug)
app.get('/villes/:slug', async (req, res, next) => {
  const { slug } = req.params;
  const target = SEO_TARGETS.find(t => t.category === 'villes' && t.slug.toLowerCase() === slug.toLowerCase());
  if (!target) {
    return next();
  }
  try {
    const pageData = await generateSeoPageWithGemini(target);
    const html = renderSeoHtml(pageData);
    res.header('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    console.error(`Error rendering SEO city page /villes/${slug}:`, err);
    next();
  }
});

// Rental types and query intent pages (/location/:slug)
app.get('/location/:slug', async (req, res, next) => {
  const { slug } = req.params;
  const target = SEO_TARGETS.find(t => t.category === 'location' && t.slug.toLowerCase() === slug.toLowerCase());
  if (!target) {
    return next();
  }
  try {
    const pageData = await generateSeoPageWithGemini(target);
    const html = renderSeoHtml(pageData);
    res.header('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    console.error(`Error rendering SEO location page /location/${slug}:`, err);
    next();
  }
});

// Editorial SEO guides (/guide/:slug)
app.get('/guide/:slug', async (req, res, next) => {
  const { slug } = req.params;
  const target = SEO_TARGETS.find(t => t.category === 'guide' && t.slug.toLowerCase() === slug.toLowerCase());
  if (!target) {
    return next();
  }
  try {
    const pageData = await generateSeoPageWithGemini(target);
    const html = renderSeoHtml(pageData);
    res.header('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    console.error(`Error rendering SEO guide page /guide/${slug}:`, err);
    next();
  }
});

// Universal SEO inspect route (/seo/:slug)
app.get('/seo/:slug', async (req, res, next) => {
  const { slug } = req.params;
  const target = SEO_TARGETS.find(t => t.slug.toLowerCase() === slug.toLowerCase());
  if (!target) {
    return next();
  }
  try {
    const pageData = await generateSeoPageWithGemini(target);
    const html = renderSeoHtml(pageData);
    res.header('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    console.error(`Error rendering SEO page /seo/${slug}:`, err);
    next();
  }
});

// API: List all SEO targets and indexing status
app.get('/api/seo/targets', (_req, res) => {
  const hasGemini = Boolean(getGeminiClient());
  const cacheDir = path.resolve(process.cwd(), 'data', 'seo-cache');
  const targets = SEO_TARGETS.map(t => {
    const cacheFile = path.join(cacheDir, `${t.slug}.json`);
    const isCached = fs.existsSync(cacheFile);
    let meta: any = null;
    if (isCached) {
      try {
        const d = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
        meta = {
          title: d.title,
          generatedByAi: d.generatedByAi,
          lastUpdated: d.lastUpdated,
        };
      } catch (e) {}
    }
    return {
      ...t,
      url: `https://waaxtu-immo.org/${t.category}/${t.slug}`,
      isCached,
      meta,
    };
  });

  res.json({
    success: true,
    geminiConfigured: hasGemini,
    total: targets.length,
    targets,
  });
});

// API: Generate / Regenerate a specific SEO page with Google AI (Gemini)
app.post('/api/seo/generate', async (req, res) => {
  const { slug, force } = req.body || {};
  if (!slug) {
    res.status(400).json({ success: false, message: 'Slug obligatoire.' });
    return;
  }

  const target = SEO_TARGETS.find(t => t.slug.toLowerCase() === slug.toLowerCase());
  if (!target) {
    res.status(404).json({ success: false, message: `Cible SEO '${slug}' introuvable.` });
    return;
  }

  try {
    const pageData = await generateSeoPageWithGemini(target, Boolean(force));
    res.json({
      success: true,
      message: `Page SEO pour '${slug}' générée avec succès via Google AI`,
      pageData,
    });
  } catch (err: any) {
    console.error(`Error generating SEO page for ${slug}:`, err);
    res.status(500).json({ success: false, message: err.message || 'Erreur lors de la génération' });
  }
});

// API: Batch generate all SEO pages with Google AI
app.post('/api/seo/generate-all', async (req, res) => {
  const { force } = req.body || {};
  try {
    const result = await generateAllSeoPages(Boolean(force));
    res.json({
      success: true,
      message: `${result.generated} / ${result.total} pages SEO générées avec succès`,
      result,
    });
  } catch (err: any) {
    console.error('Error generating all SEO pages:', err);
    res.status(500).json({ success: false, message: err.message || 'Erreur lors de la génération globale' });
  }
});

// --- API Blog / Actualités (Google AI Gemini & SEO) ---

// List all blog articles
app.get('/api/blog/articles', (_req, res) => {
  try {
    const articles = getAllBlogArticles();
    res.json({
      success: true,
      total: articles.length,
      articles,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Erreur lors de la récupération des articles' });
  }
});

// Get a specific article by slug
app.get('/api/blog/articles/:slug', (req, res) => {
  try {
    const { slug } = req.params;
    const articles = getAllBlogArticles();
    const article = articles.find(a => a.slug === slug || a.id === slug);
    if (!article) {
      res.status(404).json({ success: false, message: 'Article non trouvé' });
      return;
    }
    res.json({
      success: true,
      article,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Erreur serveur' });
  }
});

// Generate a new AI blog article using Gemini
app.post('/api/blog/generate', async (req, res) => {
  try {
    const { topic } = req.body || {};
    const article = await generateBlogPostWithGemini(topic);
    res.json({
      success: true,
      message: 'Article généré avec succès par Google AI (Gemini)',
      article,
    });
  } catch (err: any) {
    console.error('Erreur génération article blog AI:', err);
    res.status(500).json({ success: false, message: err.message || 'Erreur lors de la génération de l\'article par Google AI' });
  }
});

// Admin: Save or update a blog article (including custom uploaded images)
app.post('/api/blog/save', (req, res) => {
  try {
    const articleData = req.body;
    if (!articleData || !articleData.title) {
      res.status(400).json({ success: false, message: 'Titre de l\'article requis.' });
      return;
    }
    const saved = saveSingleBlogArticle(articleData);
    res.json({
      success: true,
      message: 'Article enregistré avec succès.',
      article: saved,
    });
  } catch (err: any) {
    console.error('Erreur sauvegarde article blog:', err);
    res.status(500).json({ success: false, message: err.message || 'Erreur lors de la sauvegarde.' });
  }
});

// Admin: Delete a blog article
app.delete('/api/blog/delete/:id', (req, res) => {
  try {
    const { id } = req.params;
    const deleted = deleteBlogArticle(id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Article non trouvé.' });
      return;
    }
    res.json({
      success: true,
      message: 'Article supprimé avec succès.',
    });
  } catch (err: any) {
    console.error('Erreur suppression article blog:', err);
    res.status(500).json({ success: false, message: err.message || 'Erreur lors de la suppression.' });
  }
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Check SMTP status
app.get('/api/smtp-status', async (_req, res) => {
  const config = getSmtpConfig();
  if (!config.isConfigured) {
    res.json({
      configured: false,
      message: 'SMTP non configuré. Renseignez SMTP_HOST, SMTP_PORT, SMTP_USER et SMTP_PASS.',
      host: config.host || null,
      port: config.port,
      user: config.user ? `${config.user.slice(0, 3)}***` : null,
      from: config.from,
      adminEmail: config.adminEmail,
    });
    return;
  }

  try {
    const transporter = getMailTransporter();
    if (!transporter) {
      throw new Error('Impossible d\'instancier le transporteur SMTP.');
    }
    await transporter.verify();
    res.json({
      configured: true,
      connected: true,
      message: 'Connexion au serveur SMTP réussie.',
      host: config.host,
      port: config.port,
      secure: config.secure,
      user: config.user,
      from: config.from,
      adminEmail: config.adminEmail,
    });
  } catch (error: any) {
    res.json({
      configured: true,
      connected: false,
      message: `Erreur de connexion SMTP : ${error.message || error}`,
      host: config.host,
      port: config.port,
      user: config.user,
      adminEmail: config.adminEmail,
    });
  }
});

// Test SMTP sending
app.post('/api/test-smtp', async (req, res) => {
  const config = getSmtpConfig();
  if (!config.isConfigured) {
    res.status(400).json({
      success: false,
      message: 'Impossible d\'envoyer un test : SMTP non configuré dans les variables d\'environnement.',
    });
    return;
  }

  const recipient = req.body?.to || config.adminEmail;

  try {
    const transporter = getMailTransporter();
    if (!transporter) throw new Error('Transporteur SMTP non disponible');

    const info = await transporter.sendMail({
      from: config.from,
      to: recipient,
      subject: '✅ Test de configuration SMTP - Waaxtu Sénégal',
      text: `Félicitations !\n\nLa configuration SMTP de Waaxtu fonctionne parfaitement.\n\nServeur : ${config.host}\nPort : ${config.port}\nExpéditeur : ${config.from}\nDate : ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })} (heure de Dakar).`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; rounded: 16px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #6b21a8; margin: 0;">Waaxtu Sénégal</h2>
            <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Espaces privés à l'heure près</p>
          </div>
          <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 16px; margin-bottom: 20px;">
            <h3 style="color: #0f172a; margin: 0 0 8px 0; font-size: 16px;">✅ Test de configuration SMTP réussi</h3>
            <p style="color: #334155; margin: 0; font-size: 14px;">Votre serveur de messagerie est correctement connecté et prêt à envoyer les notifications de réservation et de partenariat.</p>
          </div>
          <table style="width: 100%; font-size: 13px; color: #475569; border-collapse: collapse;">
            <tr><td style="padding: 6px 0;"><strong>Hôte SMTP :</strong></td><td>${config.host}</td></tr>
            <tr><td style="padding: 6px 0;"><strong>Port :</strong></td><td>${config.port} (${config.secure ? 'SSL' : 'TLS/STARTTLS'})</td></tr>
            <tr><td style="padding: 6px 0;"><strong>Expéditeur :</strong></td><td>${config.from}</td></tr>
            <tr><td style="padding: 6px 0;"><strong>Date d'envoi :</strong></td><td>${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })} (Dakar)</td></tr>
          </table>
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
            Waaxtu Sénégal • <a href="https://waaxtu-immo.org" style="color: #f97316; text-decoration: none;">waaxtu-immo.org</a>
          </div>
        </div>
      `,
    });

    res.json({
      success: true,
      messageId: info.messageId,
      recipient,
      message: `Email de test envoyé avec succès à ${recipient}`,
    });
  } catch (error: any) {
    console.error('SMTP test sending error:', error);
    res.status(500).json({
      success: false,
      message: `Échec de l'envoi : ${error.message || error}`,
    });
  }
});

// Contact & Partnership email notification
app.post('/api/send-contact-email', async (req, res) => {
  const { name, company, phone, email, message } = req.body || {};

  if (!name || !email || !message) {
    res.status(400).json({ success: false, message: 'Nom, email et message sont obligatoires.' });
    return;
  }

  const config = getSmtpConfig();
  if (!config.isConfigured) {
    console.log('[SMTP] Contact submission received, but SMTP is not configured. Skipping email dispatch.');
    res.json({
      success: true,
      smtpConfigured: false,
      message: 'Demande enregistrée. SMTP non configuré pour la notification par email.',
    });
    return;
  }

  const transporter = getMailTransporter();
  if (!transporter) {
    res.json({ success: true, smtpConfigured: false });
    return;
  }

  try {
    // 1. Email to Admin(s)
    const adminRecipients = getAdminRecipients(config);
    await transporter.sendMail({
      from: config.from,
      to: adminRecipients,
      replyTo: email,
      subject: `[Waaxtu Partenariat] Nouveau message de ${name}${company ? ` (${company})` : ''}`,
      text: `Nouvelle demande de contact / partenariat reçue sur Waaxtu :\n\nNom : ${name}\nSociété : ${company || 'Non renseignée'}\nTéléphone : ${phone || 'Non renseigné'}\nEmail : ${email}\n\nMessage :\n${message}\n\nDate : ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
          <div style="background-color: #581c87; color: #ffffff; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 18px;">Nouvelle demande de partenariat</h2>
            <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Reçue via le formulaire du site waaxtu-immo.org</p>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b; width: 140px;">Nom complet :</td><td style="padding: 8px 0; font-weight: bold; color: #0f172a;">${name}</td></tr>
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Société :</td><td style="padding: 8px 0; color: #0f172a;">${company || '—'}</td></tr>
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Téléphone :</td><td style="padding: 8px 0; color: #0f172a;"><a href="tel:${phone}" style="color: #7c3aed; text-decoration: none;">${phone || '—'}</a></td></tr>
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Email :</td><td style="padding: 8px 0; color: #0f172a;"><a href="mailto:${email}" style="color: #7c3aed; text-decoration: none;">${email}</a></td></tr>
          </table>
          <div style="background-color: #f8fafc; padding: 16px; border-radius: 8px; border-left: 4px solid #f97316; margin-bottom: 20px;">
            <div style="font-size: 12px; font-weight: bold; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Message :</div>
            <div style="font-size: 14px; color: #334155; white-space: pre-wrap; line-height: 1.6;">${message}</div>
          </div>
          <div style="font-size: 12px; color: #94a3b8; text-align: center;">
            Répondez directement à cet email pour contacter ${name} (${email}).
          </div>
        </div>
      `,
    });

    // 2. Auto-reply confirmation to the user
    try {
      await transporter.sendMail({
        from: config.from,
        to: email,
        subject: `Confirmation de réception de votre message - Waaxtu Sénégal`,
        text: `Bonjour ${name},\n\nNous avons bien reçu votre demande de contact concernant Waaxtu.\nNotre équipe étudie votre message avec attention et vous recontactera dans les plus brefs délais.\n\nCordialement,\nL'équipe Waaxtu Sénégal\nhttps://waaxtu-immo.org`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <h2 style="color: #581c87; margin-top: 0;">Merci pour votre message, ${name} !</h2>
            <p style="font-size: 14px; color: #334155; line-height: 1.6;">
              Nous avons bien enregistré votre demande de partenariat / contact concernant Waaxtu.
            </p>
            <p style="font-size: 14px; color: #334155; line-height: 1.6;">
              Un responsable de l'équipe Waaxtu va analyser votre demande et vous recontacter très prochainement par email ou par téléphone.
            </p>
            <div style="margin-top: 24px; padding: 16px; background-color: #faf5ff; border-radius: 8px; font-size: 13px; color: #581c87;">
              <strong>Besoin d'un échange rapide ?</strong><br/>
              Vous pouvez nous joindre à l'adresse <a href="mailto:contact@waaxtu-app.online" style="color: #f97316;">contact@waaxtu-app.online</a> ou via WhatsApp.
            </div>
            <div style="margin-top: 24px; font-size: 12px; color: #94a3b8; text-align: center;">
              Waaxtu • Espaces privés à l'heure près à Dakar, Saly et Thiès
            </div>
          </div>
        `,
      });
    } catch (replyErr) {
      console.warn('Auto-reply could not be sent to user, but admin email was sent:', replyErr);
    }

    res.json({ success: true, message: 'Emails envoyés avec succès' });
  } catch (error: any) {
    console.error('Error sending contact email:', error);
    res.status(500).json({ success: false, message: error.message || 'Erreur lors de l\'envoi de l\'email' });
  }
});

// Host registration email notification
app.post('/api/send-host-email', async (req, res) => {
  const { fullName, phone, city, propertyType, boostOption } = req.body || {};

  if (!fullName || !phone) {
    res.status(400).json({ success: false, message: 'Nom et téléphone sont obligatoires.' });
    return;
  }

  const config = getSmtpConfig();
  if (!config.isConfigured) {
    res.json({ success: true, smtpConfigured: false });
    return;
  }

  const transporter = getMailTransporter();
  if (!transporter) {
    res.json({ success: true, smtpConfigured: false });
    return;
  }

  try {
    const adminRecipients = getAdminRecipients(config);
    await transporter.sendMail({
      from: config.from,
      to: adminRecipients,
      subject: `[Waaxtu Bailleur] Nouvelle candidature de ${fullName} (${city || 'Sénégal'})`,
      text: `Nouvelle candidature bailleur sur Waaxtu :\n\nNom complet : ${fullName}\nTéléphone : +221 ${phone}\nVille : ${city || 'Non renseignée'}\nType de bien : ${propertyType || 'Non renseigné'}\nOption Boost : ${boostOption ? 'OUI (Pack Visibilité)' : 'Non'}\n\nDate : ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
          <div style="background-color: #581c87; color: #ffffff; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 18px;">🏡 Nouvelle candidature Bailleur</h2>
            <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Reçue sur la plateforme Waaxtu</p>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b; width: 140px;">Bailleur :</td><td style="padding: 8px 0; font-weight: bold; color: #0f172a;">${fullName}</td></tr>
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Téléphone :</td><td style="padding: 8px 0; font-weight: bold; color: #7c3aed;">+221 ${phone}</td></tr>
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Ville / Zone :</td><td style="padding: 8px 0; color: #0f172a;">${city || '—'}</td></tr>
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Type de bien :</td><td style="padding: 8px 0; color: #0f172a;">${propertyType || '—'}</td></tr>
            <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Option Boost :</td><td style="padding: 8px 0; font-weight: bold; color: ${boostOption ? '#ea580c' : '#64748b'};">${boostOption ? 'OUI (Mise en avant prioritaire)' : 'Standard'}</td></tr>
          </table>
          <div style="font-size: 12px; color: #94a3b8; text-align: center;">
            Contactez ce bailleur par WhatsApp ou appel au +221 ${phone}.
          </div>
        </div>
      `,
    });

    res.json({ success: true, message: 'Email de candidature bailleur envoyé' });
  } catch (error: any) {
    console.error('Error sending host email:', error);
    res.status(500).json({ success: false, message: error.message || 'Erreur lors de l\'envoi' });
  }
});

// Vite middleware & Static serving
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    
    // Pre-generate / cache all Google AI SEO pages in background
    setTimeout(() => {
      console.log('🤖 Google AI SEO: Pre-generating and caching SEO pages for Google Search indexing...');
      generateAllSeoPages(false)
        .then(res => {
          console.log(`✅ Google AI SEO: ${res.generated}/${res.total} pages pre-rendered and ready for Googlebot.`);
        })
        .catch(err => {
          console.error('⚠️ Google AI SEO pre-generation error:', err);
        });
    }, 1500);
  });
}

start();
