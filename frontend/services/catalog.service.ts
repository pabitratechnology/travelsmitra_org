import { apiFetch } from './api-client';
import type {
  ApiResponse,
  BanquetSummary,
  Destination,
  HotelSummary,
  PlannerSummary,
  VendorSummary,
  WeddingVenueSummary,
} from '@/types';

export interface HotelFilters {
  search?: string;
  destination?: string;
  state?: string;
  category?: string;
  starRating?: number;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  weddingOnly?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export const catalogService = {
  getHotels: (filters: HotelFilters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== false) {
        params.set(k, String(v));
      }
    });
    const qs = params.toString();
    return apiFetch<ApiResponse<HotelSummary[]>>(`/hotels${qs ? `?${qs}` : ''}`);
  },

  getHotelBySlug: (slug: string) => apiFetch<ApiResponse<HotelSummary>>(`/hotels/${slug}`),

  getDestinations: () => apiFetch<ApiResponse<Destination[]>>('/hotels/destinations'),

  getWeddingVenues: (params: { style?: string; destination?: string } = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => Boolean(v)) as [string, string][],
    ).toString();
    return apiFetch<ApiResponse<WeddingVenueSummary[]>>(`/wedding-venues${qs ? `?${qs}` : ''}`);
  },

  getWeddingPlanners: () => apiFetch<ApiResponse<PlannerSummary[]>>('/wedding-planners'),

  getBanquets: (city?: string) =>
    apiFetch<ApiResponse<BanquetSummary[]>>(`/banquets${city ? `?city=${encodeURIComponent(city)}` : ''}`),

  getVendors: (category?: string) =>
    apiFetch<ApiResponse<VendorSummary[]>>(`/vendors${category ? `?category=${category}` : ''}`),

  getRecentReviews: () =>
    apiFetch<
      ApiResponse<
        {
          id: string;
          authorName: string;
          rating: number;
          title?: string | null;
          comment: string;
          source: string;
          createdAt: string;
          hotel: { name: string; city: string; slug: string };
        }[]
      >
    >('/hotels/reviews/recent'),

  submitReview: (
    hotelId: string,
    payload: { authorName: string; rating: number; title?: string; comment: string },
  ) =>
    apiFetch<{ success: boolean; message: string }>(`/hotels/${hotelId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getEventsMarketplace: (params?: { city?: string; venueType?: string; minGuests?: number }) => {
    const q = new URLSearchParams();
    if (params?.city) q.set('city', params.city);
    if (params?.venueType) q.set('venueType', params.venueType);
    if (params?.minGuests) q.set('minGuests', String(params.minGuests));
    const qs = q.toString();
    return apiFetch<
      ApiResponse<{
        venues: Array<
          Record<string, unknown> & {
            hotel?: { id: string; name: string; slug: string; city: string; state: string; starRating: number; category: string };
          }
        >;
        packages: Array<
          Record<string, unknown> & {
            hotel?: { name: string; slug: string; city: string; state: string };
          }
        >;
      }>
    >(`/hotels/events/marketplace${qs ? `?${qs}` : ''}`);
  },
};

export const enquiryService = {
  submitHotelEnquiry: (payload: Record<string, unknown>) =>
    apiFetch<{ success: boolean; message: string; data: { referenceCode: string } }>(
      '/enquiries/hotel',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  submitWeddingEnquiry: (payload: Record<string, unknown>) =>
    apiFetch<{ success: boolean; message: string; data: { referenceCode: string } }>(
      '/enquiries/wedding',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  submitBanquetEnquiry: (payload: Record<string, unknown>) =>
    apiFetch<{ success: boolean; message: string; data: { referenceCode: string } }>(
      '/enquiries/banquet',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  getMyEnquiries: () => apiFetch<ApiResponse<Record<string, unknown>[]>>('/enquiries/my', { auth: true }),

  getMyBookings: () => apiFetch<ApiResponse<Record<string, unknown>[]>>('/bookings/my', { auth: true }),
};

export const dashboardService = {
  getPartnerOverview: () =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/partners/dashboard', { auth: true }),
  getPartnerHotels: () =>
    apiFetch<ApiResponse<HotelSummary[]>>('/partners/hotels', { auth: true }),
  getPartnerEnquiries: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/partners/enquiries', { auth: true }),
  updatePartnerProfile: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/partners/profile', {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),

  getAdminOverview: () =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/admin/overview', { auth: true }),
  getAdminPartners: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/admin/partners', { auth: true }),
  updatePartnerStatus: (id: string, status: string, notes?: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/admin/partners/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status, notes }),
    }),
  getAdminEnquiries: (status?: string) =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>(
      `/enquiries/admin${status ? `?status=${status}` : ''}`,
      { auth: true },
    ),
  updateEnquiryCrm: (id: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  addEnquiryActivity: (id: string, payload: { activityType: string; summary: string }) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/${id}/activities`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  getAdminCommissions: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/admin/commissions', { auth: true }),
  getAdminHotels: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/admin/hotels', { auth: true }),
  updateHotelApproval: (id: string, payload: { approvalStatus: string; isFeatured?: boolean; isVisible?: boolean }) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}/approval`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  getAdminBookings: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/admin/bookings', { auth: true }),
  getAdminWeddings: () =>
    apiFetch<
      ApiResponse<{
        venues: Record<string, unknown>[];
        banquets: Record<string, unknown>[];
        planners: Record<string, unknown>[];
        vendors: Record<string, unknown>[];
      }>
    >('/admin/weddings', { auth: true }),
  updateVendorStatus: (id: string, status: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/admin/vendors/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    }),
  getAdminUsers: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/admin/users', { auth: true }),
  getAdminUserDetail: (id: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/admin/users/${id}`, { auth: true }),
  createAdminUser: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/admin/users', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  createAdminHotel: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/admin/hotels', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  createAdminVenue: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/admin/wedding-venues', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  createAdminBanquet: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/admin/banquets', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  updateAdminUser: (
    id: string,
    payload: {
      fullName?: string;
      phone?: string;
      role?: string;
      isEmailVerified?: boolean;
      isActive?: boolean;
    },
  ) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/admin/users/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  getAdminReviews: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/admin/reviews', { auth: true }),
  toggleReviewApproval: (id: string, isApproved: boolean) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/admin/reviews/${id}/approval`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ isApproved }),
    }),
  getAdminAuditLogs: () =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>('/admin/audit-logs', { auth: true }),
  getAdminSettings: () =>
    apiFetch<
      ApiResponse<{
        seoSettings: Record<string, unknown>[];
        destinations: Record<string, unknown>[];
        defaults: {
          commissionRate: number;
          gstRate: number;
          otpExpiryMinutes: number;
          smtpConfigured: boolean;
          smtpUser: string;
        };
      }>
    >('/admin/settings', { auth: true }),
  saveSeoSetting: (payload: { pageKey: string; title: string; description: string; canonicalUrl?: string; keywords?: string }) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/admin/settings/seo', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  getAdminAnalytics: () =>
    apiFetch<
      ApiResponse<{
        totalEnquiries: number;
        enquiriesByType: Record<string, number>;
        enquiriesByStatus: Record<string, number>;
        hotelsByCity: Record<string, number>;
        hotelsByCategory: Record<string, number>;
        hotelsByApproval: Record<string, number>;
        bookingsByStatus: Record<string, number>;
        grossBookingValue: number;
        totalCommission: number;
      }>
    >('/admin/analytics', { auth: true }),
  getHotelManageDetail: (id: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}/manage`, { auth: true }),
  updateHotel: (id: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  addHotelImage: (id: string, payload: { url: string; altText?: string; isCover?: boolean; displayOrder?: number }) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}/images`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  updateHotelImage: (id: string, imageId: string, payload: { isCover?: boolean; altText?: string; displayOrder?: number }) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}/images/${imageId}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  deleteHotelImage: (id: string, imageId: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}/images/${imageId}`, {
      method: 'DELETE',
      auth: true,
    }),
  upsertHotelSeo: (id: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}/seo`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  reviewHotelDocument: (id: string, docId: string, payload: { status: string; notes?: string }) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${id}/documents/${docId}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  uploadHotelImage: async (id: string, file: File, altText?: string, isCover?: boolean) => {
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
    const form = new FormData();
    form.append('file', file);
    if (altText) form.append('altText', altText);
    if (isCover) form.append('isCover', 'true');
    const res = await fetch(`${base}/hotels/${id}/images/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(payload?.message || 'Image upload failed');
    return payload as ApiResponse<Record<string, unknown>>;
  },
  createHotel: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/hotels', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  createRoomType: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/room-types', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  updateRoomType: (id: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/room-types/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  deleteRoomType: (id: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/room-types/${id}`, {
      method: 'DELETE',
      auth: true,
    }),
  createUserSupportTicket: (payload: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    category: string;
    priority?: string;
    subject: string;
    message: string;
  }) =>
    apiFetch<ApiResponse<{ id: string; referenceCode: string; type: string; leadStatus: string }>>('/enquiries/support/user', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createPartnerSupportTicket: (payload: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    category: string;
    priority?: string;
    subject: string;
    message: string;
    businessName?: string;
    hotelId?: string;
    hotelName?: string;
  }) =>
    apiFetch<ApiResponse<{ id: string; referenceCode: string; type: string; leadStatus: string }>>('/enquiries/support/partner', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMySupportTickets: (desk?: 'USER' | 'PARTNER') =>
    apiFetch<ApiResponse<Record<string, unknown>[]>>(
      `/enquiries/my-support${desk ? `?desk=${desk}` : ''}`,
      { auth: true },
    ),
  replyToSupportTicket: (id: string, payload: { message: string; leadStatus?: string }) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/${id}/support-reply`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  getHotelEvents: (hotelId: string) =>
    apiFetch<
      ApiResponse<{
        config: Record<string, unknown> | null;
        venues: Record<string, unknown>[];
        packages: Record<string, unknown>[];
      }>
    >(`/hotels/${hotelId}/events`, { auth: true }),
  saveHotelEventConfig: (hotelId: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${hotelId}/events/config`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(payload),
    }),
  createPropertyVenue: (hotelId: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${hotelId}/events/venues`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  updatePropertyVenue: (hotelId: string, venueId: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${hotelId}/events/venues/${venueId}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),
  deletePropertyVenue: (hotelId: string, venueId: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${hotelId}/events/venues/${venueId}`, {
      method: 'DELETE',
      auth: true,
    }),
  createEventPackage: (hotelId: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${hotelId}/events/packages`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  deleteEventPackage: (hotelId: string, packageId: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/hotels/${hotelId}/events/packages/${packageId}`, {
      method: 'DELETE',
      auth: true,
    }),
  sendEnquiryQuotation: (enquiryId: string, payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/${enquiryId}/send-quotation`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  sendDirectQuotation: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/enquiries/send-quotation-direct', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  listQuotations: () =>
    apiFetch<
      ApiResponse<{
        quotations: Record<string, unknown>[];
        trashedQuotations: Record<string, unknown>[];
        presets: Record<string, unknown>[];
        stats: {
          total: number;
          draft: number;
          sent: number;
          confirmed: number;
          completed: number;
          cancelled: number;
          trashed: number;
          totalQuotedValue: number;
          confirmedValue: number;
          conversionRate: number;
        };
      }>
    >('/enquiries/quotations', { auth: true }),
  updateQuotationStatus: (qid: string, status: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/quotations/${qid}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    }),
  restoreQuotation: (qid: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/quotations/${qid}/restore`, {
      method: 'POST',
      auth: true,
    }),
  permanentDeleteQuotation: (qid: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/quotations/${qid}/permanent`, {
      method: 'DELETE',
      auth: true,
    }),
  saveQuotation: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>> & { presets?: Record<string, unknown>[] }>(
      '/enquiries/quotations',
      {
        method: 'POST',
        auth: true,
        body: JSON.stringify(payload),
      },
    ),
  sendSavedQuotation: (qid: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/quotations/${qid}/send`, {
      method: 'POST',
      auth: true,
    }),
  confirmQuotation: (qid: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/quotations/${qid}/confirm`, {
      method: 'POST',
      auth: true,
    }),
  deleteQuotation: (qid: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/quotations/${qid}`, {
      method: 'DELETE',
      auth: true,
    }),
  saveQuotationPreset: (payload: Record<string, unknown>) =>
    apiFetch<ApiResponse<Record<string, unknown>>>('/enquiries/quotation-presets', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  deleteQuotationPreset: (pid: string) =>
    apiFetch<ApiResponse<Record<string, unknown>>>(`/enquiries/quotation-presets/${pid}`, {
      method: 'DELETE',
      auth: true,
    }),
};
