# Déploiement sur Coolify avec Supabase Auto-Hébergé

Ce guide explique comment déployer l'application web **Waaxtu Sénégal** sur **Coolify** en utilisant votre instance **Supabase auto-hébergée** (elle-même déployée via Coolify ou Docker).

---

## 1. Configurer Supabase Auto-Hébergé

1. Ouvrez **Supabase Studio** sur votre instance auto-hébergée.
2. Allez dans **SQL Editor** → **New query**.
3. Copiez-collez tout le contenu du fichier [`supabase/schema.sql`](./supabase/schema.sql) et exécutez-le (**Run**).

Ce script crée automatiquement :
- Les tables : `app_downloads`, `site_stats`, `hotel_ads`, `host_registrations`, `partnership_contacts`, `newsletter_subscribers`.
- Les fonctions RPC atomiques : `increment_apk_downloads` et `increment_site_visits`.
- Les politiques RLS (`Row Level Security`) et la publication **Realtime** (`supabase_realtime`).
- Le bucket Storage public `waaxtu-media` pour les images du blog.

4. Récupérez dans **Project Settings → API** :
   - **API URL** (ex. `https://supabase.votre-domaine.com`)
   - **anon / public key**

---

## 2. Configurer l'application dans Coolify

1. Créez une nouvelle ressource **Application** depuis votre dépôt Git.
2. **Build Pack** : choisissez **Dockerfile** (le `Dockerfile` à la racine est détecté automatiquement).
3. **Port Exposé** : `3000`.
4. **Healthcheck** :
   - Path : `/api/health`
   - Port : `3000`
   - Method : `GET`

### Variables d'environnement dans Coolify

Dans **Environment Variables**, ajoutez les variables suivantes (voir `.env.example`) :

| Variable | Build Variable | Exemple / Description |
|---|---|---|
| `VITE_SUPABASE_URL` | **Coché (OUI)** | `https://supabase.votre-domaine.com` |
| `VITE_SUPABASE_ANON_KEY` | **Coché (OUI)** | Votre clé `anon` Supabase |
| `VITE_SUPABASE_STORAGE_BUCKET` | **Coché (OUI)** | `waaxtu-media` |
| `NODE_ENV` | Non | `production` |
| `PORT` | Non | `3000` |
| `APP_URL` | Non | `https://waaxtu-immo.org` |
| `GEMINI_API_KEY` | Non | Clé API Google Gemini (SEO & Blog IA) |
| `SMTP_HOST` | Non | Serveur SMTP |
| `SMTP_PORT` | Non | `587` ou `465` |
| `SMTP_SECURE` | Non | `false` (587) ou `true` (465) |
| `SMTP_USER` | Non | Utilisateur SMTP |
| `SMTP_PASS` | Non | Mot de passe SMTP |
| `SMTP_FROM` | Non | `Waaxtu Sénégal <contact@waaxtu-app.online>` |
| `ADMIN_NOTIFICATION_EMAIL` | Non | Email recevant les alertes admin |

> **Important :** Vite injecte les variables `VITE_*` au moment du build (`npm run build`). Assurez-vous que **"Build Variable"** est bien coché dans Coolify pour `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` et `VITE_SUPABASE_STORAGE_BUCKET`.

### Stockage persistant (optionnel, recommandé)

Pour conserver le cache des pages SEO générées par Gemini et les données locales entre les redéploiements, ajoutez un **Persistent Storage** (Volume) dans Coolify :
- **Destination Path** : `/app/data`

---

## 3. Déployer

Cliquez sur **Deploy** dans Coolify. Une fois le déploiement terminé :
- Vérifiez `https://votre-domaine.com/api/health` → doit renvoyer `{"status":"ok", ...}`.
- Les annonces hôtels par défaut (`hotel_ads`) et les infos APK (`app_downloads`) se synchronisent automatiquement avec votre base Supabase.
