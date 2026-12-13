'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { DashboardShell } from '@/components/DashboardShell';

export default function SecurityPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const { data: meRes } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.getMe(),
  });
  const user = meRes?.user;

  const mut = useMutation({
    mutationFn: () => authService.changePassword(currentPassword, newPassword),
    onSuccess: (res) => {
      setMsg(res.message);
      setErr(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (e) => {
      setErr((e as Error).message);
      setMsg(null);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (newPassword.length < 8) {
      setErr('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr('New passwords do not match.');
      return;
    }
    mut.mutate();
  };

  return (
    <DashboardShell
      title="Security & Password"
      subtitle="Manage password protection, email verification status, and account recovery."
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-ivory-deep rounded-2xl p-6 sm:p-8 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-ivory-deep">
            <h2 className="font-serif text-2xl font-bold text-forest">Change Password</h2>
            <KeyRound className="h-5 w-5 text-gold-dark" />
          </div>

          <div>
            <label className="label-luxury">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-luxury h-11"
            />
          </div>
          <div>
            <label className="label-luxury">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className="input-luxury h-11"
            />
          </div>
          <div>
            <label className="label-luxury">Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-luxury h-11"
            />
          </div>

          {err && <p className="text-xs font-semibold text-red-700">{err}</p>}
          {msg && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> {msg}
            </p>
          )}

          <button type="submit" disabled={mut.isPending} className="btn-gold h-11 px-6 text-xs uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4" />
            {mut.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        <div className="bg-white border border-ivory-deep rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="font-serif text-2xl font-bold text-forest pb-3 border-b border-ivory-deep">
            Account Verification
          </h2>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-emerald-900">
                {user?.isEmailVerified ? 'Email Address Verified' : 'Verification Pending'}
              </p>
              <p className="text-xs text-emerald-800 mt-0.5">{user?.email}</p>
            </div>
          </div>
          <div className="rounded-xl bg-ivory border border-ivory-deep p-4 space-y-2">
            <p className="text-sm font-bold text-forest">Forgot your current password?</p>
            <p className="text-xs text-muted">
              Recover your account securely using a one-time 6-digit OTP sent to your email.
            </p>
            <Link href="/forgot-password" className="btn-outline py-2 px-4 text-xs mt-2">
              Reset via Email OTP
            </Link>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
