import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Star,
  MapPin,
  Sparkles,
  ShieldCheck,
  Check,
  X,
  Film,
  Image as ImageIcon,
  Building2,
  Calendar,
  Flame,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { HotelAd, Language } from '../types';
import { HOTEL_ADS } from '../data/hotelAdsData';
import { subscribeToHotelAds } from '../lib/hotelAdsService';

interface HotelAdsCarouselProps {
  currentLang: Language;
  onOpenDownload: () => void;
  onOpenContact: () => void;
  onOpenHostRegister?: () => void;
}

export const HotelAdsCarousel: React.FC<HotelAdsCarouselProps> = ({
  currentLang,
  onOpenDownload,
  onOpenContact,
  onOpenHostRegister,
}) => {
  const [adsList, setAdsList] = useState<HotelAd[]>(HOTEL_ADS);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mediaModes, setMediaModes] = useState<Record<string, 'photo' | 'video'>>({});
  const [photoIndices, setPhotoIndices] = useState<Record<string, number>>({});
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<Record<string, boolean>>({});
  const [modalAd, setModalAd] = useState<HotelAd | null>(null);
  const [modalMediaMode, setModalMediaMode] = useState<'photo' | 'video'>('video');
  const [modalPhotoIndex, setModalPhotoIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  // Subscribe to real-time ads from Firestore
  useEffect(() => {
    const unsub = subscribeToHotelAds((freshAds) => {
      if (freshAds && freshAds.length > 0) {
        setAdsList(freshAds);
      }
    });

    return () => {
      if (unsub) unsub();
    };
  }, []);

  // Filter ads by category
  const filteredAds = adsList.filter((ad) => {
    if (ad.isActive === false) return false;
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'hotel') return ad.category === 'hotel';
    if (selectedCategory === 'residence') return ad.category === 'residence';
    if (selectedCategory === 'villa') return ad.category === 'villa';
    if (selectedCategory === 'lodge') return ad.category === 'lodge';
    return true;
  });

  // Reset index when filter changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedCategory]);

  const activeAd = filteredAds[currentIndex] || filteredAds[0];

  // Auto-play carousel slides if user is not hovering and no video is explicitly playing
  useEffect(() => {
    if (isHovered || modalAd) return;

    const anyVideoPlaying = Object.values(isPlaying).some(Boolean);
    if (anyVideoPlaying) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % filteredAds.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [filteredAds.length, isHovered, isPlaying, modalAd]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? filteredAds.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % filteredAds.length);
  };

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
  };

  // Media mode toggle per ad
  const toggleMediaMode = (adId: string, mode: 'photo' | 'video') => {
    setMediaModes((prev) => ({ ...prev, [adId]: mode }));
    const vid = videoRefs.current[adId];
    if (mode === 'video' && vid) {
      vid.play().catch(() => {});
      setIsPlaying((prev) => ({ ...prev, [adId]: true }));
    } else if (mode === 'photo' && vid) {
      vid.pause();
      setIsPlaying((prev) => ({ ...prev, [adId]: false }));
    }
  };

  // Video play/pause toggle
  const togglePlay = (adId: string) => {
    const vid = videoRefs.current[adId];
    if (!vid) return;

    if (vid.paused) {
      vid.play().then(() => {
        setIsPlaying((prev) => ({ ...prev, [adId]: true }));
      }).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying((prev) => ({ ...prev, [adId]: false }));
    }
  };

  // Photo thumbnail change
  const selectPhoto = (adId: string, photoIdx: number) => {
    setPhotoIndices((prev) => ({ ...prev, [adId]: photoIdx }));
  };

  // Open modal
  const openModal = (ad: HotelAd, initialMode: 'photo' | 'video' = 'video') => {
    setModalAd(ad);
    setModalMediaMode(initialMode);
    setModalPhotoIndex(photoIndices[ad.id] || 0);
  };

  const closeModal = () => {
    if (modalVideoRef.current) {
      modalVideoRef.current.pause();
    }
    setModalAd(null);
  };

  // Translations dictionary
  const text = {
    badge: currentLang === 'wo' ? 'Hôtel ak Résidence yi ci kaw' : currentLang === 'en' ? 'Featured Hotels & Resorts' : 'Hôtels & Résidences à l\'Affiche',
    title: currentLang === 'wo' 
      ? 'Xoolal hôtel ak appartement yu baax ci photo ak vidéo' 
      : currentLang === 'en'
      ? 'Video & Photo Showcase: Partner Hotels & Villas'
      : 'Hôtels, Suites VIP & Résidences Partenaires',
    subtitle: currentLang === 'wo'
      ? 'Ay hôtel, villa ak studio yu am piscine ak climatisation, louable ci waxtu (1h ba 24h).'
      : currentLang === 'en'
      ? 'Explore our curated selection of luxury hotels, beachfront suites, and private villas available hourly with instant discrete booking.'
      : 'Explorez en photos et vidéos immersives les meilleurs hôtels, suites de luxe et villas privées réservables à l\'heure (1h, 3h, 6h, 12h ou 24h) au Sénégal.',
    categories: {
      all: currentLang === 'wo' ? 'Yépp' : currentLang === 'en' ? 'All' : 'Toutes les adresses',
      hotel: currentLang === 'wo' ? 'Hôtel & Suites' : currentLang === 'en' ? 'Hotels & Suites' : 'Hôtels & Suites VIP',
      residence: currentLang === 'wo' ? 'Appartement' : currentLang === 'en' ? 'Residences' : 'Résidences & Studios',
      villa: currentLang === 'wo' ? 'Villa ak Piscine' : currentLang === 'en' ? 'Private Villas' : 'Villas avec Piscine',
      lodge: currentLang === 'wo' ? 'Éco-Lodge' : currentLang === 'en' ? 'Lodges' : 'Éco-Lodges',
    },
    viewVideo: currentLang === 'en' ? 'Watch Video' : 'Voir Vidéo',
    viewPhotos: currentLang === 'en' ? 'View Photos' : 'Voir Photos',
    bookNow: currentLang === 'wo' ? 'Jël sa place ci App bi' : currentLang === 'en' ? 'Book on App' : 'Réserver ce lieu',
    moreDetails: currentLang === 'en' ? 'Full Preview' : 'Agrandir & Détails',
    sponsored: currentLang === 'en' ? 'Official Partner Ad' : 'Pub Partenaire Vérifiée',
    hostCtaTitle: currentLang === 'wo' 
      ? 'Yow mi yor hôtel walla villa ?' 
      : currentLang === 'en' 
      ? 'Do you operate a hotel or private residence?' 
      : 'Vous gérez un hôtel, une auberge ou une villa de luxe ?',
    hostCtaDesc: currentLang === 'wo'
      ? 'Defal sa publicité ci Waaxtu ngir am ay clients ci waxtu yi dara doxul.'
      : currentLang === 'en'
      ? 'Monetize vacant hours and promote your establishment to thousands of qualified guests with Waaxtu Ads.'
      : 'Monétisez vos chambres en journée, boostez votre taux d\'occupation et diffusez votre publicité vidéo auprès de milliers de clients qualifiés.',
    hostCtaButton: currentLang === 'wo' ? 'Bokk ci waa Waaxtu' : currentLang === 'en' ? 'Advertise Your Hotel' : 'Diffuser votre publicité hôtel',
  };

  if (!activeAd) return null;

  const currentMode = mediaModes[activeAd.id] || 'video';
  const currentPhotoIdx = photoIndices[activeAd.id] || 0;
  const currentPhoto = activeAd.photos[currentPhotoIdx] || activeAd.photos[0];
  const adIsPlaying = isPlaying[activeAd.id] ?? false;

  return (
    <section
      id="annonces-hotels"
      className="py-16 bg-slate-900 text-white relative overflow-hidden selection:bg-orange-500 selection:text-white"
      aria-label="Carrousel de publicités vidéo et photo d'hôtels"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Ambience / Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold tracking-wide uppercase shadow-inner">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>{text.badge}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span className="text-slate-300 font-medium normal-case">Vidéos & Photos</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            {text.title}
          </h2>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {text.subtitle}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {[
            { id: 'all', label: text.categories.all, count: adsList.filter(a => a.isActive !== false).length },
            { id: 'hotel', label: text.categories.hotel, count: adsList.filter(a => a.isActive !== false && a.category === 'hotel').length },
            { id: 'residence', label: text.categories.residence, count: adsList.filter(a => a.isActive !== false && a.category === 'residence').length },
            { id: 'villa', label: text.categories.villa, count: adsList.filter(a => a.isActive !== false && a.category === 'villa').length },
            { id: 'lodge', label: text.categories.lodge, count: adsList.filter(a => a.isActive !== false && a.category === 'lodge').length },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                selectedCategory === cat.id
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30 scale-105'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60'
              }`}
            >
              <span>{cat.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                selectedCategory === cat.id ? 'bg-orange-700 text-white' : 'bg-slate-700 text-slate-400'
              }`}>
                {cat.count}
              </span>
            </button>
          ))}
        </div>

        {/* Carousel Showcase Card */}
        <div
          className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl backdrop-blur-xl relative"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Carousel Nav & Progress Indicators */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Annonce {currentIndex + 1} sur {filteredAds.length}
              </span>
              <span className="hidden sm:inline-block text-xs bg-slate-700/80 text-orange-300 font-semibold px-2.5 py-0.5 rounded-md border border-orange-400/20">
                {activeAd.badgeText}
              </span>
            </div>

            {/* Prev / Next Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                aria-label="Annonce précédente"
                className="w-10 h-10 rounded-xl bg-slate-700/80 hover:bg-slate-700 active:scale-95 text-white flex items-center justify-center transition-all border border-slate-600 cursor-pointer shadow-sm"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Annonce suivante"
                className="w-10 h-10 rounded-xl bg-orange-600 hover:bg-orange-500 active:scale-95 text-white flex items-center justify-center transition-all shadow-md shadow-orange-600/30 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Content Grid: Media Preview on Left, Details & Rates on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            
            {/* Media Player / Photo Gallery Column */}
            <div className="lg:col-span-7 flex flex-col space-y-3">
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-xl border border-slate-700/80 group">
                
                {/* Media Render */}
                {currentMode === 'video' ? (
                  <div className="w-full h-full relative flex items-center justify-center">
                    <video
                      ref={(el) => {
                        videoRefs.current[activeAd.id] = el;
                      }}
                      src={activeAd.videoUrl}
                      poster={activeAd.videoPoster}
                      playsInline
                      loop
                      muted={isMuted}
                      className="w-full h-full object-cover"
                      onPlay={() => setIsPlaying((prev) => ({ ...prev, [activeAd.id]: true }))}
                      onPause={() => setIsPlaying((prev) => ({ ...prev, [activeAd.id]: false }))}
                    />

                    {/* Central Play/Pause Overlay */}
                    <button
                      onClick={() => togglePlay(activeAd.id)}
                      aria-label={adIsPlaying ? 'Mettre en pause' : 'Lancer la vidéo'}
                      className={`absolute inset-0 m-auto w-16 h-16 rounded-full bg-slate-950/70 hover:bg-orange-600 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-2xl ${
                        adIsPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100 scale-105'
                      }`}
                    >
                      {adIsPlaying ? (
                        <Pause className="w-7 h-7 fill-current" />
                      ) : (
                        <Play className="w-7 h-7 fill-current ml-1" />
                      )}
                    </button>

                    {/* Video Duration Badge */}
                    {activeAd.videoDuration && (
                      <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm text-slate-200 text-xs px-2 py-0.5 rounded-md font-mono flex items-center gap-1 border border-white/10">
                        <Film className="w-3 h-3 text-orange-400" />
                        <span>{activeAd.videoDuration}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-full relative">
                    <img
                      src={currentPhoto}
                      alt={`${activeAd.name} - Photo ${currentPhotoIdx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    
                    {/* Photo Counter */}
                    <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm text-slate-200 text-xs px-2 py-0.5 rounded-md font-medium flex items-center gap-1 border border-white/10">
                      <ImageIcon className="w-3 h-3 text-orange-400" />
                      <span>{currentPhotoIdx + 1} / {activeAd.photos.length} photos</span>
                    </div>
                  </div>
                )}

                {/* Top Overlay Controls: Media Switcher & Sound */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
                  {/* Photo / Video Switch Pills */}
                  <div className="flex items-center gap-1 p-1 bg-black/70 backdrop-blur-md rounded-xl border border-white/15">
                    <button
                      onClick={() => toggleMediaMode(activeAd.id, 'video')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        currentMode === 'video'
                          ? 'bg-orange-600 text-white shadow-sm'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Vidéo HD</span>
                    </button>
                    <button
                      onClick={() => toggleMediaMode(activeAd.id, 'photo')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        currentMode === 'photo'
                          ? 'bg-orange-600 text-white shadow-sm'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Photos ({activeAd.photos.length})</span>
                    </button>
                  </div>

                  {/* Right side: Mute toggle + Maximize modal */}
                  <div className="flex items-center gap-1.5">
                    {currentMode === 'video' && (
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
                        className="w-8 h-8 rounded-lg bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition-all cursor-pointer"
                        title={isMuted ? 'Activer le son' : 'Couper le son'}
                      >
                        {isMuted ? <VolumeX className="w-4 h-4 text-slate-300" /> : <Volume2 className="w-4 h-4 text-orange-400" />}
                      </button>
                    )}

                    <button
                      onClick={() => openModal(activeAd, currentMode)}
                      aria-label="Agrandir en plein écran"
                      className="w-8 h-8 rounded-lg bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition-all cursor-pointer"
                      title="Agrandir avec tous les détails"
                    >
                      <Maximize2 className="w-4 h-4 text-slate-300 hover:text-white" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Multi-Photo Thumbnails */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {activeAd.photos.map((photo, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => {
                      toggleMediaMode(activeAd.id, 'photo');
                      selectPhoto(activeAd.id, pIdx);
                    }}
                    className={`relative w-20 h-14 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${
                      currentMode === 'photo' && currentPhotoIdx === pIdx
                        ? 'border-orange-500 scale-105 shadow-md shadow-orange-500/20'
                        : 'border-slate-700 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}

                {/* Quick Video Switch Thumbnail */}
                <button
                  onClick={() => toggleMediaMode(activeAd.id, 'video')}
                  className={`relative w-24 h-14 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer bg-slate-950 flex flex-col items-center justify-center gap-0.5 ${
                    currentMode === 'video'
                      ? 'border-orange-500 scale-105 shadow-md shadow-orange-500/20 text-orange-400'
                      : 'border-slate-700 opacity-75 hover:opacity-100 text-slate-300'
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span className="text-[10px] font-bold">Teaser Vidéo</span>
                </button>
              </div>
            </div>

            {/* Hotel Ad Details & Pricing Column */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                {/* Meta line: Category pill + Location + Rating */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    {activeAd.categoryLabel}
                  </span>

                  <div className="flex items-center gap-1.5 bg-slate-700/60 px-2.5 py-1 rounded-md text-xs text-amber-300 font-bold border border-amber-400/20">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{activeAd.rating}</span>
                    <span className="text-slate-400 font-normal">({activeAd.reviewsCount} avis)</span>
                  </div>
                </div>

                {/* Hotel Name */}
                <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                  {activeAd.name}
                </h3>

                {/* Location */}
                <p className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-300 font-medium">
                  <MapPin className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>{activeAd.neighborhood}, {activeAd.city}</span>
                </p>

                {/* Tagline & Description */}
                <p className="text-xs sm:text-sm text-orange-200 font-semibold italic">
                  "{activeAd.tagline}"
                </p>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                  {activeAd.description}
                </p>

                {/* Amenities Chips */}
                <div className="pt-2">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block mb-1.5">
                    Équipements & Prestations
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeAd.amenities.map((item, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-slate-700/70 border border-slate-600/60 text-slate-200 text-xs font-medium flex items-center gap-1"
                      >
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Hourly Rates Pricing Box */}
                <div className="bg-slate-900/80 rounded-2xl p-3.5 border border-slate-700/70 mt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-orange-400" />
                      <span>Formules Horaires Disponibles</span>
                    </span>
                    <span className="text-xs font-extrabold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                      Discrétion 100%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    {activeAd.pricingDetails.map((rate, rIdx) => (
                      <div
                        key={rIdx}
                        className="bg-slate-800/90 rounded-xl p-2 border border-slate-700/60 hover:border-orange-500/50 transition-colors"
                      >
                        <span className="text-[11px] font-bold text-slate-300 block">
                          {rate.duration}
                        </span>
                        <span className="text-xs sm:text-sm font-black text-orange-400 block">
                          {rate.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={onOpenDownload}
                    className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 active:scale-95 text-white font-extrabold text-sm shadow-lg shadow-orange-600/40 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Flame className="w-4 h-4 fill-current" />
                    <span>{text.bookNow}</span>
                  </button>

                  <button
                    onClick={() => openModal(activeAd, 'video')}
                    className="w-full py-3 px-4 rounded-xl bg-slate-700 hover:bg-slate-600 active:scale-95 text-white font-bold text-sm border border-slate-600 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4 text-orange-400" />
                    <span>{text.moreDetails}</span>
                  </button>
                </div>

                <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Partenaire certifié Waaxtu
                  </span>
                  <span>•</span>
                  <span>Paiement Wave & Orange Money</span>
                </div>
              </div>
            </div>

          </div>

          {/* Dots Pagination */}
          <div className="flex items-center justify-center gap-2 pt-6 mt-6 border-t border-slate-700/60">
            {filteredAds.map((ad, idx) => (
              <button
                key={ad.id}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Aller à l'annonce ${idx + 1}: ${ad.name}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx
                    ? 'w-8 bg-orange-500 shadow-sm shadow-orange-500/50'
                    : 'w-2.5 bg-slate-700 hover:bg-slate-600'
                }`}
              />
            ))}
          </div>

        </div>

        {/* Hoteliers & Establishment Owners Advertising Banner */}
        <div className="mt-8 bg-gradient-to-r from-orange-950/60 via-slate-800 to-slate-800/90 border border-orange-500/30 rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="px-2 py-0.5 rounded bg-orange-500 text-white font-black text-[10px] uppercase tracking-wider">
                Espace Pro
              </span>
              <h4 className="text-base sm:text-lg font-bold text-white">
                {text.hostCtaTitle}
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              {text.hostCtaDesc}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenContact}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-600/30 flex items-center gap-2 transition-all cursor-pointer"
            >
              <span>{text.hostCtaButton}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {onOpenHostRegister && (
              <button
                onClick={onOpenHostRegister}
                className="px-4 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white text-xs sm:text-sm font-semibold border border-slate-600 transition-all cursor-pointer hidden sm:inline-flex"
              >
                Inscrire un logement
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Fullscreen Video / Photo Ad Modal */}
      {modalAd && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl relative my-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-0.5 rounded-md bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold uppercase">
                  {modalAd.categoryLabel}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white truncate max-w-md">
                  {modalAd.name}
                </h3>
              </div>

              <button
                onClick={closeModal}
                aria-label="Fermer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Media Showcase */}
            <div className="relative aspect-video w-full bg-black">
              {modalMediaMode === 'video' ? (
                <video
                  ref={modalVideoRef}
                  src={modalAd.videoUrl}
                  poster={modalAd.videoPoster}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full relative">
                  <img
                    src={modalAd.photos[modalPhotoIndex] || modalAd.photos[0]}
                    alt=""
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-md font-medium">
                    Photo {modalPhotoIndex + 1} / {modalAd.photos.length}
                  </div>
                </div>
              )}

              {/* Mode switch inside modal */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <button
                  onClick={() => setModalMediaMode('video')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md flex items-center gap-1.5 cursor-pointer ${
                    modalMediaMode === 'video'
                      ? 'bg-orange-600 text-white'
                      : 'bg-black/70 text-slate-300 hover:text-white'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Vidéo HD</span>
                </button>
                <button
                  onClick={() => setModalMediaMode('photo')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md flex items-center gap-1.5 cursor-pointer ${
                    modalMediaMode === 'photo'
                      ? 'bg-orange-600 text-white'
                      : 'bg-black/70 text-slate-300 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Galerie Photo</span>
                </button>
              </div>
            </div>

            {/* Modal Bottom Information & Booking */}
            <div className="p-6 space-y-4 bg-slate-900">
              {/* Photo thumbnails if in photo mode */}
              {modalMediaMode === 'photo' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {modalAd.photos.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => setModalPhotoIndex(i)}
                      className={`w-16 h-12 rounded-lg overflow-hidden border-2 flex-shrink-0 cursor-pointer ${
                        modalPhotoIndex === i ? 'border-orange-500 scale-105' : 'border-slate-700 opacity-60'
                      }`}
                    >
                      <img src={p} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-slate-300 font-medium">
                    <MapPin className="w-4 h-4 text-orange-400" />
                    <span>{modalAd.neighborhood}, {modalAd.city}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {modalAd.rating}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                    {modalAd.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => {
                      closeModal();
                      onOpenDownload();
                    }}
                    className="px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 active:scale-95 text-white font-extrabold text-sm shadow-lg shadow-orange-600/40 flex items-center gap-2 cursor-pointer"
                  >
                    <Flame className="w-4 h-4 fill-current" />
                    <span>{text.bookNow}</span>
                  </button>
                </div>
              </div>

              {/* Pricing breakdown inside modal */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800">
                {modalAd.pricingDetails.map((pd, pIndex) => (
                  <div key={pIndex} className="bg-slate-800/80 p-2.5 rounded-xl text-center border border-slate-700/60">
                    <span className="text-xs text-slate-400 font-medium block">{pd.duration}</span>
                    <span className="text-sm font-bold text-orange-400 block">{pd.price}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </section>
  );
};
