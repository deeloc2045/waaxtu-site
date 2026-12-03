export type Language = 'fr' | 'wo' | 'en';

export type DurationOption = '1h' | '3h' | '6h' | '12h' | '24h';

export interface ListingSample {
  id: string;
  title: string;
  neighborhood: string;
  city: string;
  image: string;
  rating: number;
  reviewsCount: number;
  hourlyRates: Record<DurationOption, number>; // in FCFA
  amenities: string[];
  hostName: string;
  verified: boolean;
  isPopular?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: 'client' | 'bailleur';
  location: string;
  avatar: string;
  rating: number;
  comment: string;
  tag: string;
}

export interface HostCalculatorParams {
  studiosCount: number;
  location: string;
  averageOccupancyHours: number;
}

export interface ABTestVariant {
  id: 'A' | 'B';
  name: string;
  heroHeadline: string;
  heroBadge: string;
  ctaText: string;
}

export interface AuditMetric {
  name: string;
  score: number;
  status: 'excellent' | 'good' | 'warning';
  detail: string;
}

export type HotelAdCategory = 'hotel' | 'residence' | 'villa' | 'lodge';

export interface HotelAd {
  id: string;
  name: string;
  category: HotelAdCategory;
  categoryLabel: string;
  city: string;
  neighborhood: string;
  rating: number;
  reviewsCount: number;
  tagline: string;
  description: string;
  hourlyRate: string;
  pricingDetails: { duration: string; price: string }[];
  photos: string[];
  videoUrl: string;
  videoPoster: string;
  videoDuration?: string;
  amenities: string[];
  badgeText: string;
  isFeatured?: boolean;
  isActive?: boolean;
  order?: number;
  createdAt?: any;
  updatedAt?: any;
}
