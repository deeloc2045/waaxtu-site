import { createTonssbaseClient, type TonssBaseClient } from '@tonssbase/tonssbase-js';

export const ADMIN_UID = 'e6224cec-fc0a-40f1-888c-7180f44186ff';
export const ADMIN_EMAIL = 'deeloc2045@gmail.com';
export const PROJECT_NAME = 'Waaxtu Sénégal (TonssBase Self-Hosted)';
export const STORAGE_BUCKET = import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'waaxtu-media';

const supabaseUrl = (import.meta.env.VITE_TONSSBASE_URL || import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_TONSSBASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export function isSuperAdminUser(user: any): boolean {
  if (!user) return false;
  const role = user?.app_metadata?.role;
  const email = String(user?.email || '').toLowerCase();
  return role === 'super_admin' || (email === ADMIN_EMAIL.toLowerCase() && user?.id === ADMIN_UID) || email === ADMIN_EMAIL.toLowerCase();
}

export async function getAdminAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    const session = data?.session;
    if (!session || !isSuperAdminUser(session.user)) return null;
    return session.access_token;
  } catch {
    return null;
  }
}

export const supabase: TonssBaseClient | null = isSupabaseConfigured
  ? createTonssbaseClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

if (!isSupabaseConfigured) {
  console.warn(
    '[Supabase] VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY manquant. Mode fallback local activé.'
  );
}

/**
 * Converts a File or Blob into a Base64 Data URL
 */
export function fileToDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a File or Blob to self-hosted Supabase Storage bucket (`waaxtu-media`).
 * Falls back gracefully to a Base64 Data URL if Storage is unavailable.
 */
export async function uploadFileToStorage(
  file: File | Blob,
  folderName: string = 'uploads',
  customFilename?: string
): Promise<string> {
  if (!supabase) {
    return await fileToDataUrl(file);
  }

  try {
    const rawName = customFilename || `${Date.now()}_${(file as File).name || 'file'}`;
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${folderName}/${safeName}`;

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      throw error;
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    return publicUrlData.publicUrl;
  } catch (error: any) {
    console.warn(
      `Supabase Storage upload fallback (${STORAGE_BUCKET}):`,
      error?.message || error
    );
    return await fileToDataUrl(file);
  }
}

export interface ApkReleaseInfo {
  version: string;
  buildNumber: number;
  fileName: string;
  fileSize: string;
  downloadUrl: string;
  totalDownloads: number;
  releaseDate: string;
  minAndroidVersion: string;
  changelog: string[];
  sha256: string;
  isLatest: boolean;
}

export const DEFAULT_APK_RELEASE: ApkReleaseInfo = {
  version: '1.2.0',
  buildNumber: 12,
  fileName: 'Waaxtu_Senegal_v1.2.0.apk',
  fileSize: '18.4 MB',
  downloadUrl: 'https://drive.usercontent.google.com/download?id=1mb3MwWPbJEUMmZAhJhe8U32U9lUmF-ig&export=download&confirm=t',
  totalDownloads: 1420,
  releaseDate: '27 Juillet 2026',
  minAndroidVersion: 'Android 7.0 (API 24)',
  changelog: [
    'Réservation instantanée de studios meublés à l’heure à Dakar, Thiès et Saly',
    'Paiement direct Wave Sénégal & Orange Money sécurisé',
    'Confirmation immédiate par SMS & notifications push en temps réel',
    'Optimisation du système de géolocalisation pour les logements proches',
  ],
  sha256: 'a38f92e1041b89cd12e557102049e8a7bc12d8a9e0f31a4789b5c2d110f04e12',
  isLatest: true,
};

function mapApkRow(row: any): ApkReleaseInfo {
  if (!row) return DEFAULT_APK_RELEASE;
  return {
    version: row.version ?? DEFAULT_APK_RELEASE.version,
    buildNumber: row.build_number ?? DEFAULT_APK_RELEASE.buildNumber,
    fileName: row.file_name ?? DEFAULT_APK_RELEASE.fileName,
    fileSize: row.file_size ?? DEFAULT_APK_RELEASE.fileSize,
    downloadUrl: row.download_url ?? DEFAULT_APK_RELEASE.downloadUrl,
    totalDownloads: row.total_downloads ?? DEFAULT_APK_RELEASE.totalDownloads,
    releaseDate: row.release_date ?? DEFAULT_APK_RELEASE.releaseDate,
    minAndroidVersion: row.min_android_version ?? DEFAULT_APK_RELEASE.minAndroidVersion,
    changelog: Array.isArray(row.changelog) ? row.changelog : DEFAULT_APK_RELEASE.changelog,
    sha256: row.sha256 ?? DEFAULT_APK_RELEASE.sha256,
    isLatest: row.is_latest ?? true,
  };
}

export async function getApkReleaseInfo(): Promise<ApkReleaseInfo> {
  if (!supabase) return DEFAULT_APK_RELEASE;
  try {
    const { data, error } = await supabase
      .from('app_downloads')
      .select('*')
      .eq('id', 'apk_latest')
      .maybeSingle();

    if (error) throw error;
    if (data) return mapApkRow(data);

    await supabase.from('app_downloads').upsert({
      id: 'apk_latest',
      version: DEFAULT_APK_RELEASE.version,
      build_number: DEFAULT_APK_RELEASE.buildNumber,
      file_name: DEFAULT_APK_RELEASE.fileName,
      file_size: DEFAULT_APK_RELEASE.fileSize,
      download_url: DEFAULT_APK_RELEASE.downloadUrl,
      total_downloads: DEFAULT_APK_RELEASE.totalDownloads,
      release_date: DEFAULT_APK_RELEASE.releaseDate,
      min_android_version: DEFAULT_APK_RELEASE.minAndroidVersion,
      changelog: DEFAULT_APK_RELEASE.changelog,
      sha256: DEFAULT_APK_RELEASE.sha256,
      is_latest: DEFAULT_APK_RELEASE.isLatest,
    });
    return DEFAULT_APK_RELEASE;
  } catch (err) {
    console.warn('Supabase APK read warning, fallback to default release:', err);
    return DEFAULT_APK_RELEASE;
  }
}

export function subscribeToApkInfo(callback: (info: ApkReleaseInfo) => void) {
  if (!supabase) {
    callback(DEFAULT_APK_RELEASE);
    return () => {};
  }

  let active = true;

  getApkReleaseInfo().then((info) => {
    if (active) callback(info);
  });

  const channel = supabase
    .channel(`apk_latest_${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'app_downloads',
        filter: 'id=eq.apk_latest',
      },
      (payload) => {
        if (active && payload.new) {
          callback(mapApkRow(payload.new));
        }
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase.removeChannel(channel);
  };
}

export async function trackApkDownload(): Promise<number> {
  if (!supabase) return DEFAULT_APK_RELEASE.totalDownloads + 1;
  try {
    const { data, error } = await supabase.rpc('increment_apk_downloads', {
      row_id: 'apk_latest',
    });
    if (error) throw error;
    return typeof data === 'number' ? data : DEFAULT_APK_RELEASE.totalDownloads + 1;
  } catch (err) {
    console.warn('Could not update Supabase download counter:', err);
    return DEFAULT_APK_RELEASE.totalDownloads + 1;
  }
}

export async function updateApkReleaseInfo(newInfo: Partial<ApkReleaseInfo>): Promise<void> {
  if (!supabase) throw new Error('Supabase non configuré');

  const updatePayload: Record<string, any> = {
    id: 'apk_latest',
    updated_at: new Date().toISOString(),
  };

  if (newInfo.version !== undefined) updatePayload.version = newInfo.version;
  if (newInfo.buildNumber !== undefined) updatePayload.build_number = newInfo.buildNumber;
  if (newInfo.fileName !== undefined) updatePayload.file_name = newInfo.fileName;
  if (newInfo.fileSize !== undefined) updatePayload.file_size = newInfo.fileSize;
  if (newInfo.downloadUrl !== undefined) updatePayload.download_url = newInfo.downloadUrl;
  if (newInfo.totalDownloads !== undefined) updatePayload.total_downloads = newInfo.totalDownloads;
  if (newInfo.releaseDate !== undefined) updatePayload.release_date = newInfo.releaseDate;
  if (newInfo.minAndroidVersion !== undefined) updatePayload.min_android_version = newInfo.minAndroidVersion;
  if (newInfo.changelog !== undefined) updatePayload.changelog = newInfo.changelog;
  if (newInfo.sha256 !== undefined) updatePayload.sha256 = newInfo.sha256;
  if (newInfo.isLatest !== undefined) updatePayload.is_latest = newInfo.isLatest;

  const { error } = await supabase
    .from('app_downloads')
    .upsert(updatePayload, { onConflict: 'id' });

  if (error) {
    console.error('Error updating APK release info in Supabase:', error);
    throw error;
  }
}

export async function trackSiteVisit(): Promise<void> {
  if (!supabase) return;
  try {
    const hasVisited = localStorage.getItem('waaxtu_has_visited');
    const isUnique = !hasVisited;

    if (isUnique) {
      localStorage.setItem('waaxtu_has_visited', 'true');
    }

    const { error } = await supabase.rpc('increment_site_visits', {
      is_unique: isUnique,
    });
    if (error) throw error;
  } catch (err) {
    console.warn('Could not update site stats:', err);
  }
}

export interface SiteStats {
  totalVisits: number;
  uniqueVisitors: number;
  lastVisitAt?: any;
}

function mapStatsRow(row: any): SiteStats {
  if (!row) return { totalVisits: 0, uniqueVisitors: 0 };
  return {
    totalVisits: row.total_visits ?? 0,
    uniqueVisitors: row.unique_visitors ?? 0,
    lastVisitAt: row.last_visit_at,
  };
}

export function subscribeToSiteStats(callback: (stats: SiteStats) => void) {
  if (!supabase) {
    callback({ totalVisits: 0, uniqueVisitors: 0 });
    return () => {};
  }

  let active = true;

  supabase
    .from('site_stats')
    .select('*')
    .eq('id', 'global')
    .maybeSingle()
    .then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.warn('Supabase site stats read error:', error);
        callback({ totalVisits: 0, uniqueVisitors: 0 });
      } else {
        callback(mapStatsRow(data));
      }
    });

  const channel = supabase
    .channel(`site_stats_${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'site_stats',
        filter: 'id=eq.global',
      },
      (payload) => {
        if (active && payload.new) {
          callback(mapStatsRow(payload.new));
        }
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase.removeChannel(channel);
  };
}
