import express from 'express';
import path from 'path';
import fs from 'fs';
import dns from 'node:dns';
import dotenv from 'dotenv';
import { getTonssbaseUser } from '@tonssbase/server';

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

app.disable('x-powered-by');
app.set('trust proxy', 1);

// ============================================================================
// Security Layer: Anti-Bot Bouncer, Rate Limiter, Honeypot Trap & Route Lock
// ============================================================================

const bannedIps = new Map<string, number>(); // ip -> banExpiresAtMs
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

const BAN_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

function getClientIp(req: express.Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isIpBanned(ip: string): boolean {
  const expiresAt = bannedIps.get(ip);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    bannedIps.delete(ip);
    return false;
  }
  return true;
}

function banIp(ip: string, reason: string) {
  if (!ip || ip === 'unknown' || ip === '127.0.0.1' || ip === '::1') return;
  bannedIps.set(ip, Date.now() + BAN_DURATION_MS);
  console.warn(`[SECURITY] IP bannie 24h (${reason}) : ${ip}`);
}

function checkRateLimit(key: string, maxRequests: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  entry.count += 1;
  if (entry.count > maxRequests) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

// Periodic cleanup of expired rate-limit buckets & bans
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitBuckets.entries()) {
    if (now > entry.resetAt) rateLimitBuckets.delete(key);
  }
  for (const [ip, expiresAt] of bannedIps.entries()) {
    if (now > expiresAt) bannedIps.delete(ip);
  }
}, 5 * 60 * 1000).unref();

const ALLOWED_GOOD_BOTS = /googlebot|google-inspectiontool|adsbot-google|bingbot|applebot|duckduckbot|whatsapp|facebookexternalhit|twitterbot|linkedinbot|slackbot|telegrambot/i;
const BLOCKED_BAD_BOTS = /httrack|webcopier|teleport|sitesucker|offline explorer|blackwidow|webzip|wget|curl\/|python-requests|python-urllib|scrapy|aiohttp|go-http-client|libwww-perl|nikto|sqlmap|nmap|masscan|zgrab|nuclei|acunetix|nessus|mj12bot|ahrefsbot|semrushbot|dotbot|bytespider|petalbot|blexbot|dataforseobot|gptbot|ccbot|claudebot|anthropic-ai|headlesschrome|phantomjs|puppeteer|playwright|selenium/i;

const HONEYPOT_PATHS = new Set([
  '/trap/site-mirror',
  '/wp-login.php',
  '/wp-admin',
  '/xmlrpc.php',
  '/.env',
  '/.env.local',
  '/.env.example',
  '/.git/config',
  '/.git/head',
  '/phpmyadmin',
  '/admin-backup.zip',
  '/api/internal-export',
]);

// 1. Security Headers + Bouncer ("Videur à l'entrée") + Honeypot + Rate Limiter
app.use((req, res, next) => {
  // Anti-cloning & security headers
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  if (req.path.startsWith('/api/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  // Always allow Docker/Coolify healthcheck
  if (req.path === '/api/health') {
    return next();
  }

  const ip = getClientIp(req);
  const reqPathLower = req.path.toLowerCase();

  // Check if IP is already banned
  if (isIpBanned(ip)) {
    return res.status(403).send('Accès refusé.');
  }

  // Block sensitive internal/source/map files from being served publicly
  if (
    reqPathLower === '/server.cjs' ||
    reqPathLower === '/server.cjs.map' ||
    reqPathLower.endsWith('.map') ||
    reqPathLower.endsWith('.sql') ||
    reqPathLower.startsWith('/data/') ||
    reqPathLower.startsWith('/.git') ||
    reqPathLower.startsWith('/.env') ||
    reqPathLower === '/package.json' ||
    reqPathLower === '/package-lock.json' ||
    reqPathLower === '/tsconfig.json'
  ) {
    banIp(ip, `sensitive-file:${reqPathLower}`);
    return res.status(403).send('Accès interdit.');
  }

  // Honeypot trap routes -> instant 24h ban
  if (HONEYPOT_PATHS.has(reqPathLower) || reqPathLower.startsWith('/trap/')) {
    banIp(ip, `honeypot:${reqPathLower}`);
    return res.status(403).send('Accès interdit.');
  }

  // Neutral 404 Not Found on predictable admin/scanner routes (never reveal existence)
  if (
    reqPathLower === '/admin' ||
    reqPathLower.startsWith('/admin/') ||
    reqPathLower === '/wp-admin' ||
    reqPathLower.startsWith('/wp-admin/') ||
    reqPathLower === '/dashboard' ||
    reqPathLower.startsWith('/dashboard/') ||
    reqPathLower === '/login-admin' ||
    reqPathLower === '/admin-login'
  ) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return res.status(404).send('404 Not Found');
  }

  // Bouncer: User-Agent inspection
  const ua = String(req.headers['user-agent'] || '').trim();
  if (!ua) {
    return res.status(403).send('Accès refusé (User-Agent requis).');
  }

  if (!ALLOWED_GOOD_BOTS.test(ua) && BLOCKED_BAD_BOTS.test(ua)) {
    banIp(ip, `bad-bot:${ua.slice(0, 60)}`);
    return res.status(403).send('Accès automatisé non autorisé.');
  }

  // Rate limiting per IP
  const isEmailFormRoute = reqPathLower === '/api/send-contact-email' || reqPathLower === '/api/send-host-email';
  if (isEmailFormRoute) {
    const rl = checkRateLimit(`mail:${ip}`, 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      return res.status(429).json({ success: false, message: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' });
    }
  } else if (reqPathLower.startsWith('/api/')) {
    const rl = checkRateLimit(`api:${ip}`, 30, 60 * 1000);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      return res.status(429).json({ success: false, message: 'Limite de requêtes atteinte. Réessayez dans une minute.' });
    }
  } else {
    const rl = checkRateLimit(`web:${ip}`, 120, 60 * 1000);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      return res.status(429).send('Trop de requêtes. Veuillez patienter un instant.');
    }
  }

  next();
});

const adminLoginFailures = new Map<string, { failures: number; lockedUntil: number }>();
const ADMIN_LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

async function writeAuditLog(entry: {
  event_type: string;
  ip_address: string;
  email?: string;
  user_agent?: string;
  details?: Record<string, any>;
}) {
  const supabaseUrl = (
    process.env.TONSSBASE_URL ||
    process.env.VITE_TONSSBASE_URL ||
    process.env.NEXT_PUBLIC_TONSSBASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    ''
  ).trim();
  const supabaseKey = (
    process.env.TONSSBASE_SECRET_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.TONSSBASE_ANON_KEY ||
    process.env.VITE_TONSSBASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_TONSSBASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  if (!supabaseUrl || !supabaseKey) return;

  try {
    await fetch(`${supabaseUrl}/rest/v1/audit_logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(entry),
    });
  } catch (err) {
    console.warn('[AUDIT] Could not write audit_logs:', err);
  }
}

// Middleware to protect admin/internal API endpoints with @tonssbase/server JWT verification
async function requireAdminRequest(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(403).json({ success: false, message: 'Accès refusé.' });
  }

  const tonssbaseUrl = (
    process.env.TONSSBASE_URL ||
    process.env.VITE_TONSSBASE_URL ||
    process.env.NEXT_PUBLIC_TONSSBASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    ''
  ).trim();
  const tonssbaseAnonKey = (
    process.env.TONSSBASE_ANON_KEY ||
    process.env.TONSSBASE_PUBLISHABLE_KEY ||
    process.env.VITE_TONSSBASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_TONSSBASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();

  if (!tonssbaseUrl || !tonssbaseAnonKey) {
    return res.status(403).json({ success: false, message: 'Accès refusé.' });
  }

  try {
    const webReq = new Request(`${tonssbaseUrl}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const { user, error } = await getTonssbaseUser(webReq, {
      url: tonssbaseUrl,
      publishableKey: tonssbaseAnonKey,
    });

    if (error || !user) {
      return res.status(403).json({ success: false, message: 'Session administrateur invalide.' });
    }

    const role = (user as any)?.app_metadata?.role;
    const email = String(user?.email || '').toLowerCase();

    if (role !== 'super_admin' && email !== 'deeloc2045@gmail.com') {
      return res.status(403).json({ success: false, message: 'Privilèges super_admin requis.' });
    }

    next();
  } catch {
    return res.status(403).json({ success: false, message: 'Accès refusé.' });
  }
}

function isPlainObject(val: unknown): val is Record<string, any> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function isNonEmptyString(val: unknown, maxLen: number): val is string {
  return typeof val === 'string' && val.trim().length > 0 && val.trim().length <= maxLen;
}

function safeErrorMessage(error: any, fallback: string): string {
  if (process.env.NODE_ENV === 'production') {
    return fallback;
  }
  return error?.message || fallback;
}

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- SMTP Helper & Configuration (Lazy Initialization) ---
export function getSmtpConfig() {
  const host = process.env.SMTP_HOST || '';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';

  const rawFromEnv = (process.env.SMTP_FROM || '').trim();
  const emailMatch = rawFromEnv.match(/<([^>]+)>/);
  const fromAddress = emailMatch
    ? emailMatch[1].trim()
    : rawFromEnv.includes('@')
      ? rawFromEnv
      : user || 'contact@waaxtu-app.online';

  const fromObject = { name: 'Waaxtu Sénégal', address: fromAddress };
  const from = `Waaxtu Sénégal <${fromAddress}>`;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'contact@waaxtu-app.online';

  const isConfigured = Boolean(host.trim() && user.trim() && pass.trim());

  return { host, port, secure, user, pass, from, fromObject, fromAddress, adminEmail, isConfigured };
}

function renderWaaxtuEmailLayout(options: {
  badge: string;
  title: string;
  subtitle: string;
  bodyHtml: string;
  footerNote?: string;
}) {
  return `
  <!DOCTYPE html>
  <html lang="fr">
  <head><meta charset="UTF-8" /></head>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 25px rgba(15,23,42,0.06);">
            <!-- Top Orange Accent -->
            <tr>
              <td style="height:5px;background:linear-gradient(90deg,#f97316 0%,#ea580c 50%,#7c3aed 100%);"></td>
            </tr>
            <!-- Branded Purple Header -->
            <tr>
              <td style="background:linear-gradient(135deg,#3b0764 0%,#581c87 60%,#7e22ce 100%);padding:28px 32px;text-align:left;">
                <div style="display:inline-block;background-color:rgba(249,115,22,0.2);border:1px solid rgba(249,115,22,0.45);color:#fed7aa;font-size:11px;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;padding:5px 12px;border-radius:999px;margin-bottom:12px;">
                  ${options.badge}
                </div>
                <div style="font-size:24px;font-weight:900;color:#ffffff;letter-spacing:-0.3px;line-height:1.2;">
                  Waaxtu <span style="color:#fb923c;">Sénégal</span>
                </div>
                <div style="font-size:16px;font-weight:700;color:#f3e8ff;margin-top:6px;">
                  ${options.title}
                </div>
                <div style="font-size:13px;color:#d8b4fe;margin-top:4px;">
                  ${options.subtitle}
                </div>
              </td>
            </tr>
            <!-- Main Content -->
            <tr>
              <td style="padding:28px 32px;">
                ${options.bodyHtml}
              </td>
            </tr>
            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;text-align:center;font-size:12px;color:#64748b;">
                ${options.footerNote ? `<p style="margin:0 0 10px 0;color:#475569;">${options.footerNote}</p>` : ''}
                <p style="margin:0;font-weight:700;color:#581c87;">
                  Waaxtu Sénégal • Espaces privés à l'heure près
                </p>
                <p style="margin:6px 0 0 0;">
                  <a href="https://waaxtu-app.online" style="color:#7c3aed;text-decoration:none;font-weight:600;">waaxtu-app.online</a>
                  &nbsp;•&nbsp;
                  <a href="https://waaxtu-immo.org" style="color:#f97316;text-decoration:none;font-weight:600;">Appli Web (waaxtu-immo.org)</a>
                  &nbsp;•&nbsp;
                  <a href="mailto:contact@waaxtu-app.online" style="color:#64748b;text-decoration:none;">contact@waaxtu-app.online</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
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

// Dynamic robots.txt for Google Search (blocks known malicious scrapers & trap paths)
app.get('/robots.txt', (_req, res) => {
  const DOMAIN = (process.env.APP_URL || 'https://waaxtu-app.online').replace(/\/+$/, '');
  res.header('Content-Type', 'text/plain; charset=utf-8');
  res.send(
    [
      'User-agent: HTTrack',
      'Disallow: /',
      '',
      'User-agent: WebCopier',
      'Disallow: /',
      '',
      'User-agent: SiteSucker',
      'Disallow: /',
      '',
      'User-agent: MJ12bot',
      'Disallow: /',
      '',
      'User-agent: AhrefsBot',
      'Disallow: /',
      '',
      'User-agent: SemrushBot',
      'Disallow: /',
      '',
      'User-agent: Bytespider',
      'Disallow: /',
      '',
      'User-agent: DotBot',
      'Disallow: /',
      '',
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /gestion-',
      'Disallow: /dashboard',
      'Disallow: /login-admin',
      'Disallow: /trap/',
      'Disallow: /api/',
      '',
      `Sitemap: ${DOMAIN}/sitemap.xml`,
      '',
    ].join('\n')
  );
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
app.get('/api/seo/targets', requireAdminRequest, (_req, res) => {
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
app.post('/api/seo/generate', requireAdminRequest, async (req, res) => {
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
app.post('/api/seo/generate-all', requireAdminRequest, async (req, res) => {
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
app.post('/api/blog/generate', requireAdminRequest, async (req, res) => {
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
app.post('/api/blog/save', requireAdminRequest, (req, res) => {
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
app.delete('/api/blog/delete/:id', requireAdminRequest, (req, res) => {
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

// Admin Brute-Force & Honeypot Guard Endpoint
app.post('/api/admin/auth-guard', async (req, res) => {
  const ip = getClientIp(req);
  const ua = String(req.headers['user-agent'] || '');

  if (!isPlainObject(req.body)) {
    return res.status(400).json({ success: false, message: 'Requête invalide.' });
  }

  const { action, email, website_url } = req.body;

  // Honeypot trap field: if filled by a bot, ban immediately
  if (typeof website_url === 'string' && website_url.trim().length > 0) {
    banIp(ip, 'honeypot_admin_form');
    await writeAuditLog({
      event_type: 'honeypot_admin_login',
      ip_address: ip,
      email: typeof email === 'string' ? email.slice(0, 120) : '',
      user_agent: ua.slice(0, 200),
      details: { trapped: true },
    });
    return res.status(403).json({ success: false, message: 'Accès refusé.' });
  }

  const now = Date.now();
  const state = adminLoginFailures.get(ip);

  if (state && state.lockedUntil > now) {
    const remainingMin = Math.ceil((state.lockedUntil - now) / 60000);
    return res.status(429).json({
      success: false,
      locked: true,
      remainingMinutes: remainingMin,
      message: `Trop de tentatives échouées. Compte bloqué pendant ${remainingMin} minute(s).`,
    });
  }

  if (action === 'record_failure') {
    const nextFailures = (state && state.lockedUntil <= now ? state.failures : 0) + 1;
    if (nextFailures >= 3) {
      const lockedUntil = now + ADMIN_LOCK_DURATION_MS;
      adminLoginFailures.set(ip, { failures: nextFailures, lockedUntil });
      await writeAuditLog({
        event_type: 'admin_bruteforce_lock',
        ip_address: ip,
        email: typeof email === 'string' ? email.slice(0, 120) : '',
        user_agent: ua.slice(0, 200),
        details: { failures: nextFailures, lockedMinutes: 15 },
      });
      return res.status(429).json({
        success: false,
        locked: true,
        remainingMinutes: 15,
        message: 'Trop de tentatives (3 échecs). Accès bloqué pendant 15 minutes.',
      });
    }
    adminLoginFailures.set(ip, { failures: nextFailures, lockedUntil: 0 });
    return res.json({ success: true, locked: false, failures: nextFailures, remainingAttempts: 3 - nextFailures });
  }

  if (action === 'record_success') {
    adminLoginFailures.delete(ip);
    await writeAuditLog({
      event_type: 'admin_login_success',
      ip_address: ip,
      email: typeof email === 'string' ? email.slice(0, 120) : '',
      user_agent: ua.slice(0, 200),
    });
    return res.json({ success: true, locked: false });
  }

  return res.json({ success: true, locked: false });
});

// Check SMTP status
app.get('/api/smtp-status', requireAdminRequest, async (_req, res) => {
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
app.post('/api/test-smtp', requireAdminRequest, async (req, res) => {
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
      from: config.fromObject,
      to: recipient,
      subject: '✅ Test de configuration SMTP - Waaxtu Sénégal',
      text: `Félicitations !\n\nLa configuration SMTP de Waaxtu Sénégal fonctionne parfaitement.\n\nServeur : ${config.host}\nPort : ${config.port}\nExpéditeur : ${config.from}\nDate : ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })} (heure de Dakar).`,
      html: renderWaaxtuEmailLayout({
        badge: 'Test SMTP Réussi',
        title: 'Votre serveur de messagerie est opérationnel',
        subtitle: 'Les notifications Waaxtu Sénégal sont prêtes à être envoyées.',
        bodyHtml: `
          <div style="background-color:#ecfdf5;border-left:4px solid #10b981;border-radius:10px;padding:16px 18px;margin-bottom:22px;">
            <div style="font-size:15px;font-weight:800;color:#065f46;margin-bottom:4px;">✅ Connexion SMTP validée</div>
            <div style="font-size:13px;color:#047857;line-height:1.5;">
              Les emails de partenariat, candidatures bailleurs et confirmations seront expédiés au nom de <strong>Waaxtu Sénégal</strong>.
            </div>
          </div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;border-collapse:collapse;">
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;width:150px;">Hôte SMTP</td>
              <td style="padding:10px 0;font-weight:700;color:#0f172a;">${config.host}</td>
            </tr>
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;">Port & Sécurité</td>
              <td style="padding:10px 0;font-weight:700;color:#581c87;">${config.port} (${config.secure ? 'SSL/TLS' : 'STARTTLS'})</td>
            </tr>
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;">Expéditeur affiché</td>
              <td style="padding:10px 0;font-weight:700;color:#ea580c;">Waaxtu Sénégal &lt;${config.fromAddress}&gt;</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#64748b;">Date d'envoi</td>
              <td style="padding:10px 0;color:#0f172a;">${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })} (Dakar)</td>
            </tr>
          </table>
        `,
        footerNote: 'Email de vérification envoyé depuis l’espace administrateur Waaxtu Sénégal.',
      }),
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
  if (!isPlainObject(req.body)) {
    res.status(400).json({ success: false, message: 'Payload JSON invalide.' });
    return;
  }
  const { name, company, phone, email, message } = req.body;

  if (
    !isNonEmptyString(name, 120) ||
    !isNonEmptyString(email, 160) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    !isNonEmptyString(message, 4000) ||
    (company !== undefined && (typeof company !== 'string' || company.length > 150)) ||
    (phone !== undefined && (typeof phone !== 'string' || phone.length > 40))
  ) {
    res.status(400).json({ success: false, message: 'Champs invalides ou manquants (nom, email valide et message requis).' });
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
      from: config.fromObject,
      to: adminRecipients,
      replyTo: email,
      subject: `[Waaxtu Sénégal • Partenariat] Nouveau message de ${name}${company ? ` (${company})` : ''}`,
      text: `Nouvelle demande de contact / partenariat reçue sur Waaxtu Sénégal :\n\nNom : ${name}\nSociété : ${company || 'Non renseignée'}\nTéléphone : ${phone || 'Non renseigné'}\nEmail : ${email}\n\nMessage :\n${message}\n\nDate : ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })}`,
      html: renderWaaxtuEmailLayout({
        badge: 'Partenariat & Contact',
        title: 'Nouvelle demande reçue',
        subtitle: `Envoyée par ${name}${company ? ` • ${company}` : ''}`,
        bodyHtml: `
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;border-collapse:collapse;margin-bottom:20px;">
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;width:130px;">Nom complet</td>
              <td style="padding:10px 0;font-weight:700;color:#0f172a;">${name}</td>
            </tr>
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;">Société</td>
              <td style="padding:10px 0;color:#0f172a;">${company || '—'}</td>
            </tr>
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;">Téléphone</td>
              <td style="padding:10px 0;"><a href="tel:${phone}" style="color:#7c3aed;font-weight:700;text-decoration:none;">${phone || '—'}</a></td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#64748b;">Email</td>
              <td style="padding:10px 0;"><a href="mailto:${email}" style="color:#ea580c;font-weight:700;text-decoration:none;">${email}</a></td>
            </tr>
          </table>
          <div style="background-color:#fff7ed;padding:16px 18px;border-radius:12px;border-left:4px solid #f97316;">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#c2410c;margin-bottom:6px;">Message</div>
            <div style="font-size:14px;color:#334155;white-space:pre-wrap;line-height:1.6;">${message}</div>
          </div>
        `,
        footerNote: `Répondez directement à cet email pour contacter ${name} (${email}).`,
      }),
    });

    // 2. Auto-reply confirmation to the user
    try {
      await transporter.sendMail({
        from: config.fromObject,
        to: email,
        subject: `Confirmation de réception de votre message - Waaxtu Sénégal`,
        text: `Bonjour ${name},\n\nNous avons bien reçu votre demande de contact concernant Waaxtu Sénégal.\nNotre équipe étudie votre message avec attention et vous recontactera dans les plus brefs délais.\n\nCordialement,\nL'équipe Waaxtu Sénégal\nhttps://waaxtu-app.online`,
        html: renderWaaxtuEmailLayout({
          badge: 'Confirmation de réception',
          title: `Merci pour votre message, ${name} !`,
          subtitle: 'Votre demande a bien été transmise à notre équipe.',
          bodyHtml: `
            <p style="font-size:14px;color:#334155;line-height:1.7;margin:0 0 14px 0;">
              Nous avons bien enregistré votre demande de partenariat / contact concernant <strong>Waaxtu Sénégal</strong>.
            </p>
            <p style="font-size:14px;color:#334155;line-height:1.7;margin:0 0 22px 0;">
              Un responsable de notre équipe va analyser votre message et vous recontacter très prochainement par email ou par téléphone.
            </p>
            <div style="background-color:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:16px 18px;font-size:13px;color:#581c87;">
              <strong style="display:block;margin-bottom:4px;">Besoin d'un échange rapide ?</strong>
              Écrivez-nous à <a href="mailto:contact@waaxtu-app.online" style="color:#ea580c;font-weight:700;text-decoration:none;">contact@waaxtu-app.online</a> ou découvrez la plateforme sur <a href="https://waaxtu-immo.org" style="color:#7c3aed;font-weight:700;text-decoration:none;">waaxtu-immo.org</a>.
            </div>
          `,
        }),
      });
    } catch (replyErr) {
      console.warn('Auto-reply could not be sent to user, but admin email was sent:', replyErr);
    }

    res.json({ success: true, message: 'Emails envoyés avec succès' });
  } catch (error: any) {
    console.error('Error sending contact email:', error);
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Erreur lors de l\'envoi de l\'email.') });
  }
});

// Host registration email notification
app.post('/api/send-host-email', async (req, res) => {
  if (!isPlainObject(req.body)) {
    res.status(400).json({ success: false, message: 'Payload JSON invalide.' });
    return;
  }
  const { fullName, phone, city, propertyType, boostOption } = req.body;

  if (
    !isNonEmptyString(fullName, 120) ||
    !isNonEmptyString(phone, 40) ||
    (city !== undefined && (typeof city !== 'string' || city.length > 100)) ||
    (propertyType !== undefined && (typeof propertyType !== 'string' || propertyType.length > 100)) ||
    (boostOption !== undefined && typeof boostOption !== 'boolean')
  ) {
    res.status(400).json({ success: false, message: 'Champs invalides (nom et téléphone valides requis).' });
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
      from: config.fromObject,
      to: adminRecipients,
      subject: `[Waaxtu Sénégal • Bailleur] Nouvelle candidature de ${fullName} (${city || 'Sénégal'})`,
      text: `Nouvelle candidature bailleur sur Waaxtu Sénégal :\n\nNom complet : ${fullName}\nTéléphone : +221 ${phone}\nVille : ${city || 'Non renseignée'}\nType de bien : ${propertyType || 'Non renseigné'}\nOption Boost : ${boostOption ? 'OUI (Pack Visibilité)' : 'Non'}\n\nDate : ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })}`,
      html: renderWaaxtuEmailLayout({
        badge: 'Nouvelle Candidature Bailleur',
        title: fullName,
        subtitle: `${city || 'Sénégal'} • ${propertyType || 'Logement meublé'}`,
        bodyHtml: `
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;border-collapse:collapse;margin-bottom:20px;">
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;width:140px;">Bailleur</td>
              <td style="padding:10px 0;font-weight:700;color:#0f172a;">${fullName}</td>
            </tr>
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;">Téléphone</td>
              <td style="padding:10px 0;"><a href="tel:+221${phone}" style="color:#7c3aed;font-weight:800;text-decoration:none;">+221 ${phone}</a></td>
            </tr>
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;">Ville / Zone</td>
              <td style="padding:10px 0;color:#0f172a;">${city || '—'}</td>
            </tr>
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:10px 0;color:#64748b;">Type de bien</td>
              <td style="padding:10px 0;color:#0f172a;">${propertyType || '—'}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#64748b;">Option Boost</td>
              <td style="padding:10px 0;font-weight:800;color:${boostOption ? '#ea580c' : '#64748b'};">
                ${boostOption ? '🔥 OUI (Mise en avant prioritaire)' : 'Standard'}
              </td>
            </tr>
          </table>
          <div style="text-align:center;margin-top:8px;">
            <a href="https://wa.me/221${String(phone).replace(/\D/g, '')}" style="display:inline-block;background-color:#f97316;color:#ffffff;font-weight:800;font-size:13px;padding:12px 24px;border-radius:10px;text-decoration:none;">
              Contacter sur WhatsApp (+221 ${phone})
            </a>
          </div>
        `,
        footerNote: `Contactez ce bailleur par WhatsApp ou appel au +221 ${phone}.`,
      }),
    });

    res.json({ success: true, message: 'Email de candidature bailleur envoyé' });
  } catch (error: any) {
    console.error('Error sending host email:', error);
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Erreur lors de l\'envoi.') });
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
