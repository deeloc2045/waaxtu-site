import { tonssbase } from './tonssbase';
import { HotelAd, HotelAdCategory } from '../types';
import { HOTEL_ADS } from '../data/hotelAdsData';

const TABLE_NAME = 'hotel_ads';
const LOCAL_STORAGE_KEY = 'waaxtu_hotel_ads_cache';

function getCachedAds(): HotelAd[] {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Could not read cached hotel ads:', e);
  }
  return HOTEL_ADS;
}

function setCachedAds(ads: HotelAd[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(ads));
  } catch (e) {
    console.warn('Could not cache hotel ads:', e);
  }
}

function mapRowToHotelAd(row: any, fallbackIndex = 0): HotelAd {
  return {
    id: row.id,
    name: row.name,
    category: (row.category || 'hotel') as HotelAdCategory,
    categoryLabel: row.category_label ?? row.categoryLabel ?? 'Hôtel',
    city: row.city ?? 'Dakar',
    neighborhood: row.neighborhood ?? '',
    rating: Number(row.rating ?? 4.8),
    reviewsCount: Number(row.reviews_count ?? row.reviewsCount ?? 0),
    tagline: row.tagline ?? '',
    description: row.description ?? '',
    hourlyRate: row.hourly_rate ?? row.hourlyRate ?? '',
    pricingDetails: Array.isArray(row.pricing_details)
      ? row.pricing_details
      : Array.isArray(row.pricingDetails)
        ? row.pricingDetails
        : [],
    photos: Array.isArray(row.photos) ? row.photos : [],
    videoUrl: row.video_url ?? row.videoUrl ?? '',
    videoPoster: row.video_poster ?? row.videoPoster ?? '',
    videoDuration: row.video_duration ?? row.videoDuration ?? undefined,
    amenities: Array.isArray(row.amenities) ? row.amenities : [],
    badgeText: row.badge_text ?? row.badgeText ?? '',
    isFeatured: Boolean(row.is_featured ?? row.isFeatured ?? false),
    isActive: row.is_active !== undefined ? Boolean(row.is_active) : row.isActive !== false,
    order: typeof row.display_order === 'number' ? row.display_order : fallbackIndex,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapHotelAdToRow(ad: Partial<HotelAd> & { id: string }, isNew = false): Record<string, any> {
  const row: Record<string, any> = {
    id: ad.id,
    updated_at: new Date().toISOString(),
  };

  if (ad.name !== undefined) row.name = ad.name;
  if (ad.category !== undefined) row.category = ad.category;
  if (ad.categoryLabel !== undefined) row.category_label = ad.categoryLabel;
  if (ad.city !== undefined) row.city = ad.city;
  if (ad.neighborhood !== undefined) row.neighborhood = ad.neighborhood;
  if (ad.rating !== undefined) row.rating = ad.rating;
  if (ad.reviewsCount !== undefined) row.reviews_count = ad.reviewsCount;
  if (ad.tagline !== undefined) row.tagline = ad.tagline;
  if (ad.description !== undefined) row.description = ad.description;
  if (ad.hourlyRate !== undefined) row.hourly_rate = ad.hourlyRate;
  if (ad.pricingDetails !== undefined) row.pricing_details = ad.pricingDetails;
  if (ad.photos !== undefined) row.photos = ad.photos;
  if (ad.videoUrl !== undefined) row.video_url = ad.videoUrl;
  if (ad.videoPoster !== undefined) row.video_poster = ad.videoPoster;
  if (ad.videoDuration !== undefined) row.video_duration = ad.videoDuration;
  if (ad.amenities !== undefined) row.amenities = ad.amenities;
  if (ad.badgeText !== undefined) row.badge_text = ad.badgeText;
  if (ad.isFeatured !== undefined) row.is_featured = ad.isFeatured;
  if (ad.isActive !== undefined) row.is_active = ad.isActive;
  if (ad.order !== undefined) row.display_order = ad.order;
  if (isNew) row.created_at = new Date().toISOString();

  return row;
}

/**
 * Real-time listener for hotel ads from TonssBase.
 * Automatically seeds the database if empty on initial launch.
 */
export function subscribeToHotelAds(
  callback: (ads: HotelAd[]) => void,
  options?: { includeInactive?: boolean }
) {
  if (!tonssbase) {
    const fallback = getCachedAds();
    callback(options?.includeInactive ? fallback : fallback.filter((a) => a.isActive !== false));
    return () => {};
  }

  let active = true;
  let hasSeeded = false;

  const fetchAndEmit = async () => {
    if (!tonssbase || !active) return;
    try {
      const { data, error } = await tonssbase
        .from(TABLE_NAME)
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;

      if ((!data || data.length === 0) && !hasSeeded) {
        hasSeeded = true;
        console.log('Hotel ads table is empty. Seeding default ads into TonssBase...');
        try {
          await seedDefaultHotelAds();
          const { data: seededData } = await tonssbase
            .from(TABLE_NAME)
            .select('*')
            .order('display_order', { ascending: true });
          const list = (seededData || []).map((r, i) => mapRowToHotelAd(r, i));
          setCachedAds(list);
          const filtered = options?.includeInactive ? list : list.filter((a) => a.isActive !== false);
          if (active) callback(filtered.length > 0 ? filtered : HOTEL_ADS);
        } catch (seedErr) {
          console.warn('Error seeding default ads into TonssBase:', seedErr);
          const fallback = getCachedAds();
          if (active) {
            callback(options?.includeInactive ? fallback : fallback.filter((a) => a.isActive !== false));
          }
        }
        return;
      }

      const list = (data || []).map((r, i) => mapRowToHotelAd(r, i));
      list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setCachedAds(list);
      const filtered = options?.includeInactive ? list : list.filter((a) => a.isActive !== false);
      if (active) callback(filtered.length > 0 ? filtered : HOTEL_ADS);
    } catch (err) {
      console.warn('TonssBase hotel ads fetch error, using cache/fallback:', err);
      const fallback = getCachedAds();
      if (active) {
        callback(options?.includeInactive ? fallback : fallback.filter((a) => a.isActive !== false));
      }
    }
  };

  fetchAndEmit();

  const channel = tonssbase
    .channel(`hotel_ads_${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: TABLE_NAME },
      () => {
        fetchAndEmit();
      }
    )
    .subscribe();

  return () => {
    active = false;
    tonssbase.removeChannel(channel);
  };
}

/**
 * Seed TonssBase with initial default ads
 */
export async function seedDefaultHotelAds(): Promise<void> {
  if (!tonssbase) return;
  const rows = HOTEL_ADS.map((ad, index) =>
    mapHotelAdToRow(
      {
        ...ad,
        order: index,
        isActive: true,
      },
      true
    )
  );
  const { error } = await tonssbase.from(TABLE_NAME).upsert(rows, { onConflict: 'id' });
  if (error) throw error;
}

/**
 * Reset all ads in TonssBase back to the original demo ads
 */
export async function resetHotelAdsToDefault(): Promise<void> {
  if (!tonssbase) return;
  const { error: deleteError } = await tonssbase.from(TABLE_NAME).delete().neq('id', '');
  if (deleteError) throw deleteError;
  await seedDefaultHotelAds();
}

/**
 * Create or save a new hotel ad
 */
export async function saveHotelAd(ad: Partial<HotelAd> & { name: string }): Promise<string> {
  if (!tonssbase) throw new Error('TonssBase non configuré');
  const adId = ad.id || `ad-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const row = mapHotelAdToRow(
    {
      ...ad,
      id: adId,
      isActive: ad.isActive !== false,
      order: typeof ad.order === 'number' ? ad.order : Date.now(),
    },
    !ad.id
  );

  const { error } = await tonssbase.from(TABLE_NAME).upsert(row, { onConflict: 'id' });
  if (error) throw error;
  return adId;
}

/**
 * Update an existing hotel ad
 */
export async function updateHotelAd(adId: string, updates: Partial<HotelAd>): Promise<void> {
  if (!tonssbase) throw new Error('TonssBase non configuré');
  const row = mapHotelAdToRow({ ...updates, id: adId }, false);
  const { error } = await tonssbase.from(TABLE_NAME).update(row).eq('id', adId);
  if (error) throw error;
}

/**
 * Toggle visibility of an ad in the carousel
 */
export async function toggleHotelAdActive(adId: string, currentIsActive: boolean): Promise<void> {
  await updateHotelAd(adId, { isActive: !currentIsActive });
}

/**
 * Toggle featured status of an ad
 */
export async function toggleHotelAdFeatured(adId: string, currentIsFeatured: boolean): Promise<void> {
  await updateHotelAd(adId, { isFeatured: !currentIsFeatured });
}

/**
 * Delete an ad from TonssBase
 */
export async function deleteHotelAd(adId: string): Promise<void> {
  if (!tonssbase) throw new Error('TonssBase non configuré');
  const { error } = await tonssbase.from(TABLE_NAME).delete().eq('id', adId);
  if (error) throw error;
}
