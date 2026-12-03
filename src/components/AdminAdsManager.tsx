import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Film,
  Image as ImageIcon,
  Check,
  RefreshCw,
  AlertTriangle,
  MapPin,
  Building2,
  Sparkles,
  X,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { HotelAd, HotelAdCategory } from '../types';
import {
  subscribeToHotelAds,
  saveHotelAd,
  deleteHotelAd,
  toggleHotelAdActive,
  toggleHotelAdFeatured,
  resetHotelAdsToDefault,
} from '../lib/hotelAdsService';
import { useToast } from '../contexts/ToastContext';

interface AdminAdsManagerProps {
  onAdUpdated?: () => void;
}

const CATEGORY_OPTIONS: { value: HotelAdCategory; label: string; defaultBadge: string }[] = [
  { value: 'hotel', label: 'Hôtel & Suites VIP', defaultBadge: 'Hôtel & Spa VIP' },
  { value: 'residence', label: 'Résidence & Studio Meublé', defaultBadge: 'Appart-Hôtel' },
  { value: 'villa', label: 'Villa avec Piscine Privée', defaultBadge: 'Villa Privatisée' },
  { value: 'lodge', label: 'Éco-Lodge & Nature', defaultBadge: 'Lodge Zen' },
];

const DEFAULT_DURATIONS = ['1h', '3h', '6h', '12h', '24h'];

export const AdminAdsManager: React.FC<AdminAdsManagerProps> = () => {
  const [ads, setAds] = useState<HotelAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [previewMedia, setPreviewMedia] = useState<{ url: string; type: 'photo' | 'video' } | null>(null);

  const { toast } = useToast();

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<HotelAdCategory>('hotel');
  const [categoryLabel, setCategoryLabel] = useState('Hôtel & Spa VIP');
  const [city, setCity] = useState('Dakar');
  const [neighborhood, setNeighborhood] = useState('Les Almadies');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [rating, setRating] = useState('4.9');
  const [reviewsCount, setReviewsCount] = useState('120');
  const [badgeText, setBadgeText] = useState('Partenaire Officiel • Pub Vérifiée');
  const [hourlyRate, setHourlyRate] = useState('Dès 15 000 FCFA / 3h');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoPoster, setVideoPoster] = useState('');
  const [videoDuration, setVideoDuration] = useState('0:25');
  const [photosInput, setPhotosInput] = useState('');
  const [amenitiesInput, setAmenitiesInput] = useState('');
  const [pricingList, setPricingList] = useState<{ duration: string; price: string }[]>([
    { duration: '1h', price: '10 000 FCFA' },
    { duration: '3h', price: '15 000 FCFA' },
    { duration: '6h', price: '25 000 FCFA' },
    { duration: '24h', price: '45 000 FCFA' },
  ]);
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Subscribe to real-time hotel ads (including inactive ones for admin)
  useEffect(() => {
    const unsub = subscribeToHotelAds(
      (freshAds) => {
        setAds(freshAds);
        setLoading(false);
      },
      { includeInactive: true }
    );

    return () => {
      if (unsub) unsub();
    };
  }, []);

  const resetForm = () => {
    setName('');
    setCategory('hotel');
    setCategoryLabel('Hôtel & Spa VIP');
    setCity('Dakar');
    setNeighborhood('Les Almadies');
    setTagline('');
    setDescription('');
    setRating('4.9');
    setReviewsCount('120');
    setBadgeText('Partenaire Officiel • Pub Vérifiée');
    setHourlyRate('Dès 15 000 FCFA / 3h');
    setVideoUrl('');
    setVideoPoster('');
    setVideoDuration('0:25');
    setPhotosInput('');
    setAmenitiesInput('Climatisation, Wi-Fi Fibre, Piscine, Parking sécurisé');
    setPricingList([
      { duration: '1h', price: '10 000 FCFA' },
      { duration: '3h', price: '15 000 FCFA' },
      { duration: '6h', price: '25 000 FCFA' },
      { duration: '24h', price: '45 000 FCFA' },
    ]);
    setIsActive(true);
    setIsFeatured(false);
    setEditingAdId(null);
    setIsEditing(false);
  };

  const handleStartCreate = () => {
    resetForm();
    setIsEditing(true);
  };

  const handleStartEdit = (ad: HotelAd) => {
    setEditingAdId(ad.id);
    setName(ad.name || '');
    setCategory(ad.category || 'hotel');
    setCategoryLabel(ad.categoryLabel || 'Hôtel');
    setCity(ad.city || 'Dakar');
    setNeighborhood(ad.neighborhood || '');
    setTagline(ad.tagline || '');
    setDescription(ad.description || '');
    setRating(String(ad.rating || 4.9));
    setReviewsCount(String(ad.reviewsCount || 100));
    setBadgeText(ad.badgeText || 'Partenaire Officiel');
    setHourlyRate(ad.hourlyRate || '');
    setVideoUrl(ad.videoUrl || '');
    setVideoPoster(ad.videoPoster || '');
    setVideoDuration(ad.videoDuration || '0:25');
    setPhotosInput((ad.photos || []).join('\n'));
    setAmenitiesInput((ad.amenities || []).join(', '));
    setPricingList(
      ad.pricingDetails && ad.pricingDetails.length > 0
        ? ad.pricingDetails
        : [
            { duration: '3h', price: '15 000 FCFA' },
            { duration: '6h', price: '25 000 FCFA' },
            { duration: '24h', price: '45 000 FCFA' },
          ]
    );
    setIsActive(ad.isActive !== false);
    setIsFeatured(Boolean(ad.isFeatured));
    setIsEditing(true);
  };

  const handleCategoryChange = (newCat: HotelAdCategory) => {
    setCategory(newCat);
    const opt = CATEGORY_OPTIONS.find((c) => c.value === newCat);
    if (opt && (!categoryLabel || CATEGORY_OPTIONS.some((o) => o.defaultBadge === categoryLabel))) {
      setCategoryLabel(opt.defaultBadge);
    }
  };

  const handleAddPricingRow = () => {
    setPricingList((prev) => [...prev, { duration: '3h', price: '15 000 FCFA' }]);
  };

  const handleRemovePricingRow = (index: number) => {
    setPricingList((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePricingChange = (index: number, field: 'duration' | 'price', val: string) => {
    setPricingList((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: val };
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast('Veuillez renseigner le nom de l’établissement', 'error');
      return;
    }

    setSaving(true);
    try {
      // Clean photos list
      const photosArray = photosInput
        .split('\n')
        .map((p) => p.trim())
        .filter((p) => p.length > 0);

      // Clean amenities list
      const amenitiesArray = amenitiesInput
        .split(',')
        .map((a) => a.trim())
        .filter((a) => a.length > 0);

      const payload: Partial<HotelAd> & { name: string } = {
        name: name.trim(),
        category,
        categoryLabel: categoryLabel.trim() || 'Hôtel',
        city: city.trim() || 'Dakar',
        neighborhood: neighborhood.trim() || 'Dakar',
        tagline: tagline.trim() || `Séjour d'exception à ${neighborhood || city}`,
        description: description.trim() || 'Établissement vérifié et disponible à la réservation horaire.',
        rating: parseFloat(rating) || 4.9,
        reviewsCount: parseInt(reviewsCount, 10) || 50,
        badgeText: badgeText.trim() || 'Pub Vérifiée Waaxtu',
        hourlyRate: hourlyRate.trim() || 'Sur demande',
        pricingDetails: pricingList.filter((p) => p.duration && p.price),
        photos: photosArray.length > 0 ? photosArray : [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
        ],
        videoUrl: videoUrl.trim() || 'https://upload.wikimedia.org/wikipedia/commons/d/d9/Germia_pool_from_the_drone.webm',
        videoPoster: videoPoster.trim() || (photosArray[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'),
        videoDuration: videoDuration.trim() || '0:25',
        amenities: amenitiesArray.length > 0 ? amenitiesArray : ['Climatisation', 'Wi-Fi Fibre', 'Parking sécurisé'],
        isActive,
        isFeatured,
      };

      if (editingAdId) {
        payload.id = editingAdId;
      }

      await saveHotelAd(payload);
      toast(editingAdId ? 'Publicité mise à jour avec succès !' : 'Nouvelle publicité ajoutée au carrousel !');
      resetForm();
    } catch (err) {
      console.error('Save ad error:', err);
      toast('Erreur lors de l’enregistrement de la publicité.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (adId: string) => {
    try {
      await deleteHotelAd(adId);
      toast('Publicité retirée du carrousel avec succès.');
      setConfirmDeleteId(null);
    } catch (err) {
      console.error('Delete ad error:', err);
      toast('Impossible de supprimer la publicité.', 'error');
    }
  };

  const handleToggleActive = async (ad: HotelAd) => {
    try {
      await toggleHotelAdActive(ad.id, ad.isActive !== false);
      toast(ad.isActive !== false ? `Publicité "${ad.name}" masquée du carrousel.` : `Publicité "${ad.name}" activée.`);
    } catch (err) {
      toast('Erreur lors de la modification du statut.', 'error');
    }
  };

  const handleToggleFeatured = async (ad: HotelAd) => {
    try {
      await toggleHotelAdFeatured(ad.id, Boolean(ad.isFeatured));
      toast(ad.isFeatured ? `Retiré des annonces en vedette.` : `Marqué comme annonce en vedette ⭐`);
    } catch (err) {
      toast('Erreur lors de la modification.', 'error');
    }
  };

  const handleResetToDefault = async () => {
    setSaving(true);
    try {
      await resetHotelAdsToDefault();
      toast('Carrousel réinitialisé avec les publicités partenaires par défaut !');
      setConfirmReset(false);
    } catch (err) {
      toast('Erreur lors de la réinitialisation.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredAds = ads.filter((ad) => {
    if (filterCategory === 'all') return true;
    return ad.category === filterCategory;
  });

  return (
    <div className="space-y-4 py-2 text-xs">
      
      {/* Top Banner / Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-orange-950/80 via-slate-900 to-slate-900 rounded-2xl border border-orange-500/30 text-white">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-orange-600 text-white">
              <Film className="w-4 h-4" />
            </span>
            <h4 className="font-extrabold text-sm text-white">
              Gestion du Carrousel Vidéo & Photo
            </h4>
          </div>
          <p className="text-[11px] text-slate-300">
            Gérez les spots vidéo et galeries photos des hôtels et résidences affichés sur la page d'accueil.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={handleStartCreate}
                className="px-3 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-orange-600/30 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouvelle Pub</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium rounded-xl text-[11px] border border-slate-700 transition-colors cursor-pointer"
                title="Restaurer les publicités de démonstration"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Annuler</span>
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Reset Defaults */}
      {confirmReset && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-amber-900 space-y-3 animate-fade-in">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h5 className="font-bold text-xs text-amber-950">
                Restaurer les 6 publicités par défaut ?
              </h5>
              <p className="text-[11px] text-amber-800">
                Cette action écrasera la liste actuelle dans Firestore et rechargera les publicités officielles de démonstration (Palais Almadies, Saly Palm Resort, Plateau Executive, etc.).
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleResetToDefault}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>Confirmer la restauration</span>
            </button>
          </div>
        </div>
      )}

      {/* FORM: ADD OR EDIT AD */}
      {isEditing ? (
        <form onSubmit={handleSave} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <h5 className="font-black text-xs uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-orange-600" />
              <span>{editingAdId ? 'Modifier la Publicité Établissement' : 'Créer une Nouvelle Publicité Établissement'}</span>
            </h5>
            <span className="text-[10px] text-slate-500 font-mono">
              {editingAdId ? `ID: ${editingAdId}` : 'Nouvelle annonce'}
            </span>
          </div>

          {/* Core Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Nom de l’établissement *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Hôtel & Suites Océan VIP"
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900 text-xs focus:ring-2 focus:ring-orange-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as HotelAdCategory)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900 text-xs focus:ring-2 focus:ring-orange-500 outline-none"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Badge Catégorie (Affiché)</label>
              <input
                type="text"
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                placeholder="Ex: Hôtel & Spa VIP"
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Ville</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Dakar, Saly, Thiès..."
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Quartier / Zone</label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Almadies, Virage, Plateau..."
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-semibold text-slate-900"
              />
            </div>
          </div>

          {/* Slogan & Description */}
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Slogan Accrocheur (Tagline)</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Ex: Chambres de luxe et suites avec jacuzzi privatif à 3 min de la mer"
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Description Détaillée</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Présentation des lieux, discrétion des accès, prestations de l'hôtel..."
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs text-slate-900 leading-relaxed"
              />
            </div>
          </div>

          {/* Pricing & Ratings */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Tarif d'appel affiché</label>
              <input
                type="text"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                placeholder="Dès 15 000 FCFA / 3h"
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-orange-600"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Note (sur 5)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Nombre d'avis</label>
              <input
                type="number"
                value={reviewsCount}
                onChange={(e) => setReviewsCount(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Badge Pub</label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="Partenaire Vérifié"
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-semibold text-slate-900"
              />
            </div>
          </div>

          {/* Pricing Details Breakdown */}
          <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-600" />
                <span>Formules Horaires Détaillées</span>
              </span>
              <button
                type="button"
                onClick={handleAddPricingRow}
                className="text-[11px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Ajouter un palier</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {pricingList.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-1.5 bg-slate-50 rounded-lg border border-slate-200">
                  <input
                    type="text"
                    value={item.duration}
                    onChange={(e) => handlePricingChange(idx, 'duration', e.target.value)}
                    placeholder="ex: 3h"
                    className="w-16 bg-white border border-slate-300 rounded px-2 py-1 text-xs font-bold text-center"
                  />
                  <input
                    type="text"
                    value={item.price}
                    onChange={(e) => handlePricingChange(idx, 'price', e.target.value)}
                    placeholder="ex: 15 000 FCFA"
                    className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 text-xs font-bold text-orange-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePricingRow(idx)}
                    className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                    title="Supprimer ce palier"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Video Settings */}
          <div className="p-3 bg-slate-900 text-white rounded-xl space-y-3 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5" />
                <span>Vidéo Promotionnelle HD</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Format .mp4 ou .webm</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-300 font-medium mb-1">URL Directe Vidéo</label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://.../video.webm ou .mp4"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 font-mono text-[11px] text-white outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-300 font-medium mb-1">Durée Vidéo</label>
                <input
                  type="text"
                  value={videoDuration}
                  onChange={(e) => setVideoDuration(e.target.value)}
                  placeholder="0:25"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-300 font-medium mb-1">Image Affiche Vidéo (Poster URL)</label>
              <input
                type="url"
                value={videoPoster}
                onChange={(e) => setVideoPoster(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 font-mono text-[11px] text-white outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Photo Gallery URLs */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-bold text-slate-800">
                Galerie Photos (Une URL par ligne)
              </label>
              <span className="text-[10px] text-slate-500">
                {photosInput.split('\n').filter((p) => p.trim()).length} photo(s)
              </span>
            </div>
            <textarea
              rows={3}
              value={photosInput}
              onChange={(e) => setPhotosInput(e.target.value)}
              placeholder="https://images.unsplash.com/photo-1...&#10;https://images.unsplash.com/photo-2...&#10;https://images.unsplash.com/photo-3..."
              className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono text-[11px] text-slate-800"
            />
          </div>

          {/* Amenities */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Équipements & Prestations (Séparés par des virgules)
            </label>
            <input
              type="text"
              value={amenitiesInput}
              onChange={(e) => setAmenitiesInput(e.target.value)}
              placeholder="Piscine à débordement, Climatisation, Wi-Fi Fibre, Jacuzzi, Parking gardé"
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs text-slate-800"
            />
          </div>

          {/* Options: Visible & Featured */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-200">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-orange-600 rounded"
              />
              <span className="font-bold text-slate-800">Actif (Visible dans le carrousel)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded"
              />
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>Mettre en avant (En vedette)</span>
              </span>
            </label>
          </div>

          {/* Save / Cancel buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-xl text-xs flex items-center gap-2 shadow-md shadow-orange-600/30 cursor-pointer"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{editingAdId ? 'Mettre à jour la publicité' : 'Enregistrer la publicité'}</span>
            </button>
          </div>
        </form>
      ) : null}

      {/* ADS LIST & FILTER */}
      {!isEditing && (
        <div className="space-y-3">
          {/* Filter Pills */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 no-scrollbar">
            <div className="flex items-center gap-1.5">
              {[
                { id: 'all', label: 'Toutes' },
                { id: 'hotel', label: 'Hôtels' },
                { id: 'residence', label: 'Résidences' },
                { id: 'villa', label: 'Villas' },
                { id: 'lodge', label: 'Lodges' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilterCategory(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    filterCategory === f.id
                      ? 'bg-purple-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <span className="text-[11px] text-slate-500 font-medium shrink-0">
              {filteredAds.length} annonce(s)
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-orange-600" />
              <span>Chargement des publicités en direct...</span>
            </div>
          ) : filteredAds.length === 0 ? (
            <div className="p-8 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
              <p className="text-slate-500">Aucune publicité trouvée dans cette catégorie.</p>
              <button
                onClick={handleStartCreate}
                className="px-4 py-2 bg-orange-600 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter la première publicité</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
              {filteredAds.map((ad) => {
                const isItemActive = ad.isActive !== false;
                const photoCount = ad.photos?.length || 0;
                const hasVideo = Boolean(ad.videoUrl);

                return (
                  <div
                    key={ad.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isItemActive
                        ? 'bg-white border-slate-200 shadow-sm hover:border-orange-300'
                        : 'bg-slate-100/70 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      
                      {/* Left thumbnail & ad details */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {/* Thumbnail */}
                        <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200">
                          <img
                            src={ad.photos?.[0] || ad.videoPoster || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80'}
                            alt={ad.name}
                            className="w-full h-full object-cover"
                          />
                          {hasVideo && (
                            <span className="absolute bottom-1 right-1 bg-black/70 text-orange-400 p-0.5 rounded">
                              <Film className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>

                        {/* Text info */}
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-1.5 py-0.5 bg-orange-100 text-orange-800 font-bold text-[10px] rounded uppercase tracking-wider">
                              {ad.categoryLabel || ad.category}
                            </span>
                            {ad.isFeatured && (
                              <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 font-bold text-[10px] rounded flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                                Vedette
                              </span>
                            )}
                            <span className={`px-1.5 py-0.5 font-bold text-[10px] rounded ${
                              isItemActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                            }`}>
                              {isItemActive ? 'En ligne' : 'Masquée'}
                            </span>
                          </div>

                          <h5 className="font-extrabold text-sm text-slate-900 truncate">
                            {ad.name}
                          </h5>

                          <div className="flex flex-wrap items-center gap-2 text-slate-500 text-[11px]">
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3 text-orange-600" />
                              {ad.neighborhood}, {ad.city}
                            </span>
                            <span>•</span>
                            <span className="font-bold text-orange-600">{ad.hourlyRate}</span>
                            <span>•</span>
                            <span>{photoCount} photo(s)</span>
                          </div>
                        </div>
                      </div>

                      {/* Right action controls */}
                      <div className="flex items-center justify-end gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        {/* Toggle Active Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleActive(ad)}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                            isItemActive
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
                          }`}
                          title={isItemActive ? 'Masquer du carrousel' : 'Afficher sur le carrousel'}
                        >
                          {isItemActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>

                        {/* Toggle Featured Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(ad)}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                            ad.isFeatured
                              ? 'bg-amber-50 border-amber-300 text-amber-600'
                              : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-500'
                          }`}
                          title={ad.isFeatured ? 'Retirer de la mise en avant' : 'Mettre en avant'}
                        >
                          <Star className={`w-3.5 h-3.5 ${ad.isFeatured ? 'fill-amber-500' : ''}`} />
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => handleStartEdit(ad)}
                          className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition-colors cursor-pointer"
                          title="Modifier les détails et les médias"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        {confirmDeleteId === ad.id ? (
                          <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 p-1 rounded-xl">
                            <span className="text-[10px] text-rose-700 font-bold px-1">Supprimer ?</span>
                            <button
                              type="button"
                              onClick={() => handleDelete(ad.id)}
                              className="px-2 py-1 bg-rose-600 text-white font-bold rounded-lg text-[10px] cursor-pointer hover:bg-rose-700"
                            >
                              Oui
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-1 text-slate-600 text-[10px] cursor-pointer"
                            >
                              Non
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(ad.id)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                            title="Supprimer la publicité"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
