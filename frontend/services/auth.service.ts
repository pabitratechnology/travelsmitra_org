import { apiFetch } from './api-client';
import type { AuthUser } from '@/types';

export interface LoginResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export const authService = {
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  sendLoginOtp: (email: string) =>
    apiFetch<{ success: boolean; message: string; email: string }>('/auth/login/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  verifyLoginOtp: (email: string, otp: string) =>
    apiFetch<LoginResponse>('/auth/login/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  registerCustomer: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city?: string;
    state?: string;
  }) =>
    apiFetch<{ success: boolean; message: string; email: string }>('/auth/register/customer', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  registerPartner: (data: Record<string, unknown>) =>
    apiFetch<{ success: boolean; message: string; email: string; approvalStatus: string }>(
      '/auth/register/partner',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    ),

  verifyOtp: (email: string, otp: string) =>
    apiFetch<{ success: boolean; message: string }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp, purpose: 'EMAIL_VERIFICATION' }),
    }),

  resendOtp: (email: string) =>
    apiFetch<{ success: boolean; message: string }>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email, purpose: 'EMAIL_VERIFICATION' }),
    }),

  getMe: () => apiFetch<{ success: boolean; user: AuthUser & { customer?: { city?: string | null; state?: string | null } | null } }>('/auth/me', { auth: true }),

  forgotPassword: (email: string) =>
    apiFetch<{ success: boolean; message: string; email?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    apiFetch<{ success: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    }),

  updateProfile: (payload: { fullName?: string; phone?: string; city?: string; state?: string }) =>
    apiFetch<{ success: boolean; message: string; user: AuthUser }>('/auth/profile', {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch<{ success: boolean; message: string }>('/auth/change-password', {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  logout: () => apiFetch<{ success: boolean }>('/auth/logout', { method: 'POST', auth: true }),
};
