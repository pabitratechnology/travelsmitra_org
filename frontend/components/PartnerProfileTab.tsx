'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  CheckCircle2,
  FileText,
  Globe2,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { AvatarUploader } from '@/components/AvatarUploader';

interface PartnerRecord {
  businessName?: string;
  businessType?: string;
  businessEmail?: string;
  mobileNumber?: string;
  businessAddress?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  country?: string;
  gstNumber?: string | null;
  panNumber?: string | null;
  website?: string | null;
  commissionRate?: number;
  approvalStatus?: string;
  approvalNotes?: string | null;
  declaredTerms?: boolean;
  createdAt?: string;
  user?: {
    fullName?: string;
    email?: string;
    phone?: string | null;
    avatarUrl?: string | null;
    isEmailVerified?: boolean;
    createdAt?: string;
  };
}

export function PartnerProfileTab({ partner }: { partner: PartnerRecord }) {
  const qc = useQueryClient();

  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [country, setCountry] = useState('India');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [website, setWebsite] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setBusinessName(partner.businessName || '');
    setBusinessType(partner.businessType || 'Luxury Hotel / Resort');
    setMobileNumber(partner.mobileNumber || '');
    setBusinessAddress(partner.businessAddress || '');
    setCity(partner.city || '');
    setStateVal(partner.state || 'Odisha');
    setPinCode(partner.pinCode || '');
    setCountry(partner.country || 'India');
    setGstNumber(partner.gstNumber || '');
    setPanNumber(partner.panNumber || '');
    setWebsite(partner.website || '');
  }, [partner]);

  const saveMut = useMutation({
    mutationFn: () =>
      dashboardService.updatePartnerProfile({
        businessName,
        businessType,
        mobileNumber,
        businessAddress,
        city,
        state: stateVal,
        pinCode,
        country,
        gstNumber,
        panNumber,
        website,
      }),
    onSuccess: (res) => {
      setMsg(res?.message || 'Business profile saved successfully.');
      setErr(null);
      qc.invalidateQueries({ queryKey: ['partner-overview'] });
    },
    onError: (e) => {
      setErr((e as Error).message);
      setMsg(null);
    },
  });

  const registeredDate = partner.createdAt
    ? new Date(partner.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Business Logo & Verification Header Card */}
      <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-5">
        <AvatarUploader
          avatarUrl={partner.user?.avatarUrl}
          name={partner.businessName || partner.user?.fullName}
          label="Business Logo / Owner Photo"
          hint="Shown in your Partner Portal sidebar, footer & account header · Square JPG, PNG or WEBP · Max 5 MB"
          shape="rounded"
        />

        <div className="pt-4 border-t border-ivory-deep grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg bg-[#FAF8F4] border border-ivory-deep p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
              Approval Status
            </span>
            <span className="inline-block mt-1 badge-gold">
              {partner.approvalStatus || 'PENDING'}
            </span>
          </div>
          <div className="rounded-lg bg-[#FAF8F4] border border-ivory-deep p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
              Commission Rate
            </span>
            <strong className="font-serif text-lg text-forest">
              {partner.commissionRate ?? 12}%
            </strong>
          </div>
          <div className="rounded-lg bg-[#FAF8F4] border border-ivory-deep p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
              Email Verified
            </span>
            <strong className={partner.user?.isEmailVerified ? 'text-emerald-700' : 'text-amber-700'}>
              {partner.user?.isEmailVerified ? 'Verified ✓' : 'Pending'}
            </strong>
          </div>
          <div className="rounded-lg bg-[#FAF8F4] border border-ivory-deep p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
              Member Since
            </span>
            <strong className="text-forest">{registeredDate}</strong>
          </div>
        </div>

        {partner.approvalNotes && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
            <strong>Admin Note:</strong> {partner.approvalNotes}
          </div>
        )}
      </div>

      {/* Complete Registration & Editable Business Details Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMut.mutate();
        }}
        className="space-y-5"
      >
        {msg && (
          <p className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 w-full">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {msg}
          </p>
        )}
        {err && (
          <p className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-800">
            {err}
          </p>
        )}

        {/* Account & Business Identity */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-forest flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gold-dark" /> Registered Business Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-luxury">Owner / Authorized Representative</label>
              <input
                disabled
                value={partner.user?.fullName || ''}
                className="input-luxury h-10 text-xs bg-ivory text-muted cursor-not-allowed"
              />
            </div>
            <div>
              <label className="label-luxury flex items-center gap-1">
                <Mail className="h-3 w-3 text-gold-dark" /> Verified Business Email
              </label>
              <input
                disabled
                value={partner.businessEmail || partner.user?.email || ''}
                className="input-luxury h-10 text-xs bg-ivory text-muted cursor-not-allowed"
              />
            </div>
            <div>
              <label className="label-luxury">Business / Property Name *</label>
              <input
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="input-luxury h-10 text-xs"
              />
            </div>
            <div>
              <label className="label-luxury">Business Type</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="input-luxury h-10 text-xs"
              >
                <option value="Luxury Hotel / Resort">Luxury Hotel / Resort</option>
                <option value="Boutique / Heritage Property">Boutique / Heritage Property</option>
                <option value="Family / Budget Hotel">Family / Budget Hotel</option>
                <option value="Wedding Venue / Banquet">Wedding Venue / Banquet</option>
              </select>
            </div>
            <div>
              <label className="label-luxury">Mobile Number *</label>
              <input
                required
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="input-luxury h-10 text-xs"
              />
            </div>
            <div>
              <label className="label-luxury flex items-center gap-1">
                <Globe2 className="h-3 w-3 text-gold-dark" /> Website (Optional)
              </label>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://"
                className="input-luxury h-10 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Business Address */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-forest flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gold-dark" /> Registered Business Address
          </h3>
          <div>
            <label className="label-luxury">Street Address *</label>
            <input
              required
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              className="input-luxury h-10 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="label-luxury">City *</label>
              <input required value={city} onChange={(e) => setCity(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">State *</label>
              <input required value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">PIN Code *</label>
              <input required value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Country</label>
              <input value={country} onChange={(e) => setCountry(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
          </div>
        </div>

        {/* Tax & Compliance */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-forest flex items-center gap-2">
            <FileText className="h-4 w-4 text-gold-dark" /> Tax &amp; Compliance Documents
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-luxury">GST Number (Optional)</label>
              <input
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="21XXXXX..."
                className="input-luxury h-10 text-xs font-mono"
              />
            </div>
            <div>
              <label className="label-luxury">PAN Number (Optional)</label>
              <input
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value)}
                placeholder="ABCDE1234F"
                className="input-luxury h-10 text-xs font-mono"
              />
            </div>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-emerald-800 font-medium">
            <ShieldCheck className="h-4 w-4" />
            Business declaration {partner.declaredTerms !== false ? 'accepted during onboarding.' : 'pending.'}
          </p>
        </div>

        <button
          type="submit"
          disabled={saveMut.isPending}
          className="btn-gold h-11 px-8 text-xs uppercase tracking-widest"
        >
          <Save className="h-4 w-4" />
          {saveMut.isPending ? 'Saving Profile...' : 'Save Business Profile'}
        </button>
      </form>
    </div>
  );
}
