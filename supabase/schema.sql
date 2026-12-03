-- ============================================================================
-- Waaxtu Sénégal - Schéma SQL pour Supabase Auto-Hébergé (Coolify)
-- Exécutez ce script dans l'éditeur SQL de votre instance Supabase Studio.
-- ============================================================================

-- 1. Table : app_downloads (Version APK & compteur de téléchargements)
CREATE TABLE IF NOT EXISTS public.app_downloads (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  build_number INTEGER NOT NULL DEFAULT 12,
  file_name TEXT NOT NULL,
  file_size TEXT NOT NULL,
  download_url TEXT NOT NULL,
  total_downloads INTEGER NOT NULL DEFAULT 1420,
  release_date TEXT NOT NULL,
  min_android_version TEXT NOT NULL,
  changelog JSONB NOT NULL DEFAULT '[]'::jsonb,
  sha256 TEXT NOT NULL DEFAULT '',
  is_latest BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed initial APK release
INSERT INTO public.app_downloads (
  id, version, build_number, file_name, file_size, download_url,
  total_downloads, release_date, min_android_version, changelog, sha256, is_latest
) VALUES (
  'apk_latest',
  '1.2.0',
  12,
  'Waaxtu_Senegal_v1.2.0.apk',
  '18.4 MB',
  'https://drive.usercontent.google.com/download?id=1mb3MwWPbJEUMmZAhJhe8U32U9lUmF-ig&export=download&confirm=t',
  1420,
  '27 Juillet 2026',
  'Android 7.0 (API 24)',
  '[
    "Réservation instantanée de studios meublés à l’heure à Dakar, Thiès et Saly",
    "Paiement direct Wave Sénégal & Orange Money sécurisé",
    "Confirmation immédiate par SMS & notifications push en temps réel",
    "Optimisation du système de géolocalisation pour les logements proches"
  ]'::jsonb,
  'a38f92e1041b89cd12e557102049e8a7bc12d8a9e0f31a4789b5c2d110f04e12',
  true
)
ON CONFLICT (id) DO NOTHING;

-- 2. Table : site_stats (Statistiques de visites)
CREATE TABLE IF NOT EXISTS public.site_stats (
  id TEXT PRIMARY KEY,
  total_visits INTEGER NOT NULL DEFAULT 0,
  unique_visitors INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_visit_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.site_stats (id, total_visits, unique_visitors)
VALUES ('global', 0, 0)
ON CONFLICT (id) DO NOTHING;

-- 3. Table : hotel_ads (Annonces d'hôtels, résidences, villas & lodges)
CREATE TABLE IF NOT EXISTS public.hotel_ads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'hotel',
  category_label TEXT NOT NULL DEFAULT 'Hôtel',
  city TEXT NOT NULL DEFAULT 'Dakar',
  neighborhood TEXT NOT NULL DEFAULT '',
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.8,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  hourly_rate TEXT NOT NULL DEFAULT '',
  pricing_details JSONB NOT NULL DEFAULT '[]'::jsonb,
  photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  video_url TEXT NOT NULL DEFAULT '',
  video_poster TEXT NOT NULL DEFAULT '',
  video_duration TEXT,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  badge_text TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Table : host_registrations (Candidatures bailleurs)
CREATE TABLE IF NOT EXISTS public.host_registrations (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  property_type TEXT NOT NULL,
  payout_wallet TEXT NOT NULL DEFAULT 'Wave',
  boost_option BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Table : partnership_contacts (Demandes de partenariat & contact)
CREATE TABLE IF NOT EXISTS public.partnership_contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT DEFAULT '',
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  source TEXT DEFAULT 'partnership_modal',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Table : newsletter_subscribers (Abonnés newsletter)
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  language TEXT DEFAULT 'fr',
  source TEXT DEFAULT 'landing_page',
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- Fonctions RPC atomiques (incrémentation sécurisée des compteurs)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.increment_apk_downloads(row_id TEXT DEFAULT 'apk_latest')
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_count INTEGER;
BEGIN
  UPDATE public.app_downloads
  SET total_downloads = total_downloads + 1,
      updated_at = now()
  WHERE id = row_id
  RETURNING total_downloads INTO new_count;

  RETURN COALESCE(new_count, 1421);
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_site_visits(is_unique BOOLEAN DEFAULT false)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.site_stats (id, total_visits, unique_visitors, created_at, last_visit_at)
  VALUES ('global', 1, CASE WHEN is_unique THEN 1 ELSE 0 END, now(), now())
  ON CONFLICT (id) DO UPDATE
  SET total_visits = public.site_stats.total_visits + 1,
      unique_visitors = public.site_stats.unique_visitors + CASE WHEN is_unique THEN 1 ELSE 0 END,
      last_visit_at = now();
END;
$$;

-- ============================================================================
-- Row Level Security (RLS)
-- Note : Pour conserver le même modèle d'accès que la config initiale,
-- les tables sont accessibles via la clé anon (et protégées côté UI Admin).
-- Vous pouvez restreindre davantage les politiques selon vos besoins.
-- ============================================================================

ALTER TABLE public.app_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotel_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partnership_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Politiques permissives pour le fonctionnement public + AdminModal
DROP POLICY IF EXISTS "Allow all on app_downloads" ON public.app_downloads;
CREATE POLICY "Allow all on app_downloads" ON public.app_downloads FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on site_stats" ON public.site_stats;
CREATE POLICY "Allow all on site_stats" ON public.site_stats FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on hotel_ads" ON public.hotel_ads;
CREATE POLICY "Allow all on hotel_ads" ON public.hotel_ads FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on host_registrations" ON public.host_registrations;
CREATE POLICY "Allow all on host_registrations" ON public.host_registrations FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on partnership_contacts" ON public.partnership_contacts;
CREATE POLICY "Allow all on partnership_contacts" ON public.partnership_contacts FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Allow all on newsletter_subscribers" ON public.newsletter_subscribers FOR ALL USING (true) WITH CHECK (true);

-- ============================================================================
-- Supabase Realtime (mises à jour en temps réel)
-- ============================================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE
        public.app_downloads,
        public.site_stats,
        public.hotel_ads,
        public.host_registrations,
        public.partnership_contacts,
        public.newsletter_subscribers;
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END IF;
END $$;

-- ============================================================================
-- Supabase Storage : Bucket public pour les images du blog
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('waaxtu-media', 'waaxtu-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read waaxtu-media" ON storage.objects;
CREATE POLICY "Public read waaxtu-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'waaxtu-media');

DROP POLICY IF EXISTS "Public upload waaxtu-media" ON storage.objects;
CREATE POLICY "Public upload waaxtu-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'waaxtu-media');

DROP POLICY IF EXISTS "Public update waaxtu-media" ON storage.objects;
CREATE POLICY "Public update waaxtu-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'waaxtu-media');
