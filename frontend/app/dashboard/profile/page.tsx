'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Save, User } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { DashboardShell } from '@/components/DashboardShell';
import { AvatarUploader } from '@/components/AvatarUploader';

export default function ProfilePage() {
  const qc = useQueryClient();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const { data: meRes } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.getMe(),
  });
  const user = meRes?.user;

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || '');
    setPhone(user.phone || '');
    setCity(user.customer?.city || '');
    setStateVal(user.customer?.state || '');
  }, [user]);

  const mut = useMutation({
    mutationFn: () => authService.updateProfile({ fullName, phone, city, state: stateVal }),
    onSuccess: (res) => {
      setMsg(res.message);
      setErr(null);
      qc.invalidateQueries({ queryKey: ['auth-me'] });
      try {
        const stored = window.localStorage.getItem('tm_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          window.localStorage.setItem(
            'tm_user',
            JSON.stringify({ ...parsed, fullName: res.user.fullName, phone: res.user.phone }),
          );
        }
      } catch {}
    },
    onError: (e) => {
      setErr((e as Error).message);
      setMsg(null);
    },
  });

  return (
    <DashboardShell
      title="Personal Details"
      subtitle="Update your name, mobile number, and location for accurate hotel & wedding quotations."
    >
      <div className="bg-white border border-ivory-deep rounded-2xl p-6 sm:p-8 shadow-sm max-w-2xl">
        <AvatarUploader
          avatarUrl={(user as { avatarUrl?: string | null } | undefined)?.avatarUrl}
          name={user?.fullName}
          label="Profile Photo"
          hint="Shown in your account menu and dashboard · Square JPG, PNG or WEBP · Max 5 MB"
          shape="circle"
        />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mut.mutate();
        }}
        className="bg-white border border-ivory-deep rounded-2xl p-6 sm:p-8 shadow-sm max-w-2xl space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-ivory-deep">
          <div className="h-12 w-12 rounded-xl bg-forest text-amber-300 flex items-center justify-center">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-forest">Profile Information</h2>
            <p className="text-xs text-muted">Role: {user?.role || 'CUSTOMER'}</p>
          </div>
        </div>

        <div>
          <label className="label-luxury">Verified Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="input-luxury h-11 bg-ivory text-muted cursor-not-allowed"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-luxury">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-luxury h-11"
            />
          </div>
          <div>
            <label className="label-luxury">Mobile Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-luxury h-11"
            />
          </div>
          <div>
            <label className="label-luxury">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Bhubaneswar"
              className="input-luxury h-11"
            />
          </div>
          <div>
            <label className="label-luxury">State</label>
            <input
              type="text"
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              placeholder="Odisha"
              className="input-luxury h-11"
            />
          </div>
        </div>

        {err && <p className="text-xs font-semibold text-red-700">{err}</p>}
        {msg && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> {msg}
          </p>
        )}

        <button type="submit" disabled={mut.isPending} className="btn-gold h-11 px-6 text-xs uppercase tracking-wider">
          <Save className="h-4 w-4" />
          {mut.isPending ? 'Saving...' : 'Save Personal Details'}
        </button>
      </form>
    </DashboardShell>
  );
}
