import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const TOKEN_KEY = 'tm_mobile_access_token';
export const REFRESH_KEY = 'tm_mobile_refresh_token';
export const USER_KEY = 'tm_mobile_user';

declare const process: { env?: Record<string, string | undefined> };

// Android Emulator maps host localhost -> 10.0.2.2.
// For a physical Android phone on Wi-Fi, set EXPO_PUBLIC_API_URL=http://<YOUR_PC_LAN_IP>:4000/api/v1
export const API_BASE_URL =
  process?.env?.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android'
    ? 'http://10.0.2.2:4000/api/v1'
    : 'http://localhost:4000/api/v1');

async function tryRefreshMobileToken(): Promise<string | null> {
  try {
    const refreshToken = await AsyncStorage.getItem(REFRESH_KEY);
    if (!refreshToken) return null;
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.accessToken && data?.refreshToken) {
      await AsyncStorage.setItem(TOKEN_KEY, data.accessToken);
      await AsyncStorage.setItem(REFRESH_KEY, data.refreshToken);
      if (data.user) await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const buildHeaders = async (bearerOverride?: string | null): Promise<Record<string, string>> => {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };
    if (options.auth) {
      const token = bearerOverride ?? (await AsyncStorage.getItem(TOKEN_KEY));
      if (token) h.Authorization = `Bearer ${token}`;
    }
    return h;
  };

  let res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: await buildHeaders(),
  });

  if (res.status === 401 && options.auth) {
    const fresh = await tryRefreshMobileToken();
    if (fresh) {
      res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: await buildHeaders(fresh),
      });
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export const mobileApi = {
  // Hotels & Events
  getHotels: (params?: {
    search?: string;
    destination?: string;
    state?: string;
    category?: string;
    starRating?: number;
    minPrice?: number;
    maxPrice?: number;
    guests?: number;
    weddingOnly?: boolean;
    sort?: 'featured' | 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';
    limit?: number;
    page?: number;
  }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.destination) q.set('destination', params.destination);
    if (params?.state) q.set('state', params.state);
    if (params?.category) q.set('category', params.category);
    if (params?.starRating) q.set('starRating', String(params.starRating));
    if (params?.minPrice !== undefined) q.set('minPrice', String(params.minPrice));
    if (params?.maxPrice !== undefined) q.set('maxPrice', String(params.maxPrice));
    if (params?.guests) q.set('guests', String(params.guests));
    if (params?.weddingOnly) q.set('weddingOnly', 'true');
    if (params?.sort) q.set('sort', params.sort);
    q.set('limit', String(params?.limit ?? 30));
    q.set('page', String(params?.page ?? 1));
    return apiFetch(`/hotels?${q.toString()}`);
  },
  getDestinations: () => apiFetch('/hotels/destinations'),
  getRecentReviews: () => apiFetch('/hotels/reviews/recent'),
  getHotelBySlug: (slug: string) => apiFetch(`/hotels/${slug}`),
  getMyWishlist: () => apiFetch('/hotels/wishlist/my', { auth: true }),
  toggleWishlist: (hotelId: string) =>
    apiFetch(`/hotels/wishlist/${hotelId}/toggle`, { method: 'POST', auth: true }),
  getEventsMarketplace: (params?: { city?: string; venueType?: string }) => {
    const q = new URLSearchParams();
    if (params?.city) q.set('city', params.city);
    if (params?.venueType) q.set('venueType', params.venueType);
    const qs = q.toString();
    return apiFetch(`/hotels/events/marketplace${qs ? `?${qs}` : ''}`);
  },

  // Auth
  login: (email: string, password: string) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  sendLoginOtp: (email: string) =>
    apiFetch('/auth/login/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  verifyLoginOtp: (email: string, otp: string) =>
    apiFetch('/auth/login/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),
  registerCustomer: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) =>
    apiFetch('/auth/register/customer', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  registerPartner: (payload: Record<string, unknown>) =>
    apiFetch('/auth/register/partner', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyOtp: (email: string, otp: string, purpose: 'EMAIL_VERIFICATION' | 'LOGIN_OTP' = 'EMAIL_VERIFICATION') =>
    apiFetch('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp, purpose }),
    }),
  resendOtp: (email: string, purpose: 'EMAIL_VERIFICATION' | 'LOGIN_OTP' = 'EMAIL_VERIFICATION') =>
    apiFetch('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email, purpose }),
    }),
  forgotPassword: (email: string) =>
    apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  resetPassword: (email: string, otp: string, newPassword: string) =>
    apiFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    }),
  getMe: () => apiFetch('/auth/me', { auth: true }),
  updateProfile: (payload: { fullName?: string; phone?: string }) =>
    apiFetch('/auth/profile', {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),

  // Enquiries, Bookings & Support
  submitHotelEnquiry: (payload: Record<string, unknown>) =>
    apiFetch('/enquiries/hotel', { method: 'POST', body: JSON.stringify(payload) }),
  submitUserSupport: (payload: Record<string, unknown>) =>
    apiFetch('/enquiries/support/user', { method: 'POST', body: JSON.stringify(payload) }),
  submitPartnerSupport: (payload: Record<string, unknown>) =>
    apiFetch('/enquiries/support/partner', { method: 'POST', body: JSON.stringify(payload) }),
  getMyEnquiries: () => apiFetch('/enquiries/my', { auth: true }),
  getMyBookings: () => apiFetch('/bookings/my', { auth: true }),
  getMySupportTickets: (desk?: 'USER' | 'PARTNER') =>
    apiFetch(`/enquiries/my-support${desk ? `?desk=${desk}` : ''}`, { auth: true }),

  // Partner Dashboard
  getPartnerDashboard: () => apiFetch('/partners/dashboard', { auth: true }),
  getPartnerHotels: () => apiFetch('/partners/hotels', { auth: true }),
  getPartnerEnquiries: () => apiFetch('/partners/enquiries', { auth: true }),

  // Admin Dashboard
  getAdminOverview: () => apiFetch('/admin/overview', { auth: true }),
  getAdminBookings: () => apiFetch('/bookings', { auth: true }),
  getAdminEnquiries: () => apiFetch('/enquiries/admin?limit=25', { auth: true }),
  getAdminPartners: () => apiFetch('/admin/partners', { auth: true }),
};
