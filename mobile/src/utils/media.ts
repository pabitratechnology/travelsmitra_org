import { API_BASE_URL } from '../services/api';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export const LOCAL_IMAGES = {
  heroResort: require('../../assets/images/hero-resort.jpg'),
  puri: require('../../assets/images/dest-puri.jpg'),
  bhubaneswar: require('../../assets/images/dest-bhubaneswar.jpg'),
  konark: require('../../assets/images/dest-konark.jpg'),
  chilika: require('../../assets/images/dest-chilika.jpg'),
  goa: require('../../assets/images/dest-goa.jpg'),
  banquet: require('../../assets/images/banquet-hall.jpg'),
  weddingBeach: require('../../assets/images/wedding-beach.jpg'),
  luxurySuite: require('../../assets/images/luxury-suite.jpg'),
  logo: require('../../assets/images/logo-travel-mitra.jpg'),
};

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${API_ORIGIN}${trimmed}`;
  return `${API_ORIGIN}/${trimmed}`;
}

export function getHotelFallbackImage(hotel?: {
  city?: string | null;
  category?: string | null;
  hasWeddingFacilities?: boolean;
  hasBanquetFacilities?: boolean;
}) {
  const city = (hotel?.city || '').toLowerCase();
  if (city.includes('puri')) return LOCAL_IMAGES.puri;
  if (city.includes('bhubaneswar')) return LOCAL_IMAGES.bhubaneswar;
  if (city.includes('konark')) return LOCAL_IMAGES.konark;
  if (city.includes('chilika') || city.includes('satapada')) return LOCAL_IMAGES.chilika;
  if (city.includes('goa')) return LOCAL_IMAGES.goa;

  const cat = (hotel?.category || '').toUpperCase();
  if (cat.includes('BEACH')) return LOCAL_IMAGES.puri;
  if (cat.includes('HERITAGE')) return LOCAL_IMAGES.konark;
  if (cat.includes('LUXURY') || cat.includes('BOUTIQUE')) return LOCAL_IMAGES.luxurySuite;
  if (hotel?.hasBanquetFacilities) return LOCAL_IMAGES.banquet;
  if (hotel?.hasWeddingFacilities) return LOCAL_IMAGES.weddingBeach;
  return LOCAL_IMAGES.heroResort;
}

export function getHotelImageSource(hotel?: {
  images?: Array<{ url?: string | null }>;
  coverImage?: string | null;
  city?: string | null;
  category?: string | null;
  hasWeddingFacilities?: boolean;
  hasBanquetFacilities?: boolean;
}) {
  const remote =
    resolveMediaUrl(hotel?.images?.[0]?.url) ||
    resolveMediaUrl(hotel?.coverImage);
  if (remote) return { uri: remote };
  return getHotelFallbackImage(hotel);
}
