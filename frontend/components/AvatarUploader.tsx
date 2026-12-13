'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Camera, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AvatarUploader({
  avatarUrl,
  name,
  label = 'Profile Photo',
  hint = 'Square JPG, PNG or WEBP · Max 5 MB',
  shape = 'circle',
  onUpdated,
}: {
  avatarUrl?: string | null;
  name?: string;
  label?: string;
  hint?: string;
  shape?: 'circle' | 'rounded';
  onUpdated?: (url: string | null) => void;
}) {
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const initials = (name || 'TM')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const syncLocalSession = (nextUrl: string | null) => {
    try {
      const raw = window.localStorage.getItem('tm_user');
      if (raw) {
        const parsed = JSON.parse(raw);
        window.localStorage.setItem('tm_user', JSON.stringify({ ...parsed, avatarUrl: nextUrl }));
        window.dispatchEvent(new Event('tm-auth-change'));
      }
    } catch {}
    qc.invalidateQueries({ queryKey: ['auth-me'] });
    qc.invalidateQueries({ queryKey: ['partner-overview'] });
    onUpdated?.(nextUrl);
  };

  const handleUpload = async (file?: File | null) => {
    if (!file) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/.test(file.type)) {
      setErr('Only JPG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr('File size must be under 5 MB.');
      return;
    }
    setUploading(true);
    setErr(null);
    setMsg(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${apiUrl}/auth/profile/avatar`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Upload failed.');
      const nextUrl = json?.user?.avatarUrl || null;
      syncLocalSession(nextUrl);
      setMsg(json?.message || 'Updated successfully.');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    setErr(null);
    setMsg(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
      const res = await fetch(`${apiUrl}/auth/profile/avatar`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Remove failed.');
      syncLocalSession(null);
      setMsg('Photo removed.');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
      <div
        className={cn(
          'relative h-20 w-20 bg-forest text-amber-300 flex items-center justify-center overflow-hidden border-2 border-gold/50 shadow-sm shrink-0',
          shape === 'circle' ? 'rounded-full' : 'rounded-2xl',
        )}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={name || label} className="h-full w-full object-cover" />
        ) : (
          <span className="font-serif text-2xl font-bold">{initials}</span>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-white" />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div>
          <p className="text-sm font-bold text-forest">{label}</p>
          <p className="text-[11px] text-muted">{hint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="btn-gold py-1.5 px-3.5 text-xs cursor-pointer inline-flex items-center gap-1.5">
            <Camera className="h-3.5 w-3.5" />
            {uploading ? 'Uploading...' : avatarUrl ? 'Change Photo' : 'Upload Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
              disabled={uploading}
              className="hidden"
            />
          </label>
          {avatarUrl && (
            <button
              type="button"
              disabled={removing}
              onClick={handleRemove}
              className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          )}
        </div>

        {msg && (
          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> {msg}
          </p>
        )}
        {err && <p className="text-[11px] font-semibold text-red-700">{err}</p>}
      </div>
    </div>
  );
}
