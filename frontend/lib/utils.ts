import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function hasNumericTariff(amount?: number | string | null): boolean {
  if (amount === undefined || amount === null || amount === '') return false;
  const num = Number(amount);
  return !Number.isNaN(num) && num > 0;
}

export function formatInr(amount?: number | string | null): string {
  if (amount === undefined || amount === null || amount === '') return 'Price on Request';
  const num = Number(amount);
  if (Number.isNaN(num) || num <= 0) return 'Price on Request';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export const CATEGORY_LABELS: Record<string, string> = {
  LUXURY_HOTEL: 'Luxury Hotel',
  LUXURY_RESORT: 'Luxury Resort',
  BOUTIQUE_HOTEL: 'Boutique Hotel',
  HERITAGE_HOTEL: 'Heritage Hotel',
  BEACH_RESORT: 'Beach Resort',
  FAMILY_HOTEL: 'Family Hotel',
  BUDGET_HOTEL: 'Budget Hotel',
  BUSINESS_HOTEL: 'Business Hotel',
  WEDDING_RESORT: 'Wedding Resort',
};

export const VENDOR_CATEGORY_LABELS: Record<string, string> = {
  WEDDING_PLANNER: 'Wedding Planner',
  DECORATOR: 'Decorator',
  CATERER: 'Caterer',
  PHOTOGRAPHER: 'Photographer',
  VIDEOGRAPHER: 'Videographer',
  MAKEUP_ARTIST: 'Makeup Artist',
  EVENT_COORDINATOR: 'Event Coordinator',
  ENTERTAINMENT: 'Entertainment',
};
