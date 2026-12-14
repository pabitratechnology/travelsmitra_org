'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { authService } from '@/services/auth.service';
import { SectionHeading } from '@/components/SectionHeading';
import { cn } from '@/lib/utils';

const partnerSchema = z
  .object({
    fullName: z.string().min(2, 'Enter full name (min 2 characters)'),
    businessName: z.string().min(2, 'Enter business or property name'),
    businessEmail: z.string().email('Enter a valid business email address'),
    mobileNumber: z.string().min(8, 'Enter a valid mobile number'),
    password: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter (A–Z)')
      .regex(/[0-9]/, 'Include at least 1 number (0–9)'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
    businessType: z.string().min(2),
    businessAddress: z.string().min(5, 'Enter complete business address'),
    city: z.string().min(2, 'Enter city'),
    state: z.string().min(2, 'Enter state'),
    pinCode: z.string().min(5, 'Enter valid PIN code'),
    country: z.string().min(2, 'Enter country'),
    gstNumber: z.string().optional(),
    panNumber: z.string().optional(),
    website: z.string().optional(),
    declaredTerms: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the business declaration to continue' }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type PartnerFormValues = z.infer<typeof partnerSchema>;

export default function PartnerRegisterPage() {
  const [step, setStep] = useState<'register' | 'otp' | 'done'>('register');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [showPass, setShowPass] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerSchema),
    mode: 'onTouched',
    defaultValues: {
      country: 'India',
      state: 'Odisha',
      businessType: 'Luxury Hotel / Resort',
    },
  });

  const passwordVal = watch('password') || '';
  const confirmVal = watch('confirmPassword') || '';
  const rules = [
    { ok: passwordVal.length >= 8, label: '8+ characters' },
    { ok: /[A-Z]/.test(passwordVal), label: '1 uppercase (A–Z)' },
    { ok: /[0-9]/.test(passwordVal), label: '1 number (0–9)' },
    { ok: Boolean(confirmVal) && passwordVal === confirmVal, label: 'Passwords match' },
  ];

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const onSubmit = async (values: PartnerFormValues) => {
    setServerError(null);
    setInfoMsg(null);
    try {
      const res = await authService.registerPartner(values);
      setRegisteredEmail(res.email || values.businessEmail);
      setInfoMsg(
        res.message ||
          `A 6-digit verification OTP has been sent to ${res.email || values.businessEmail}.`,
      );
      setCooldown(60);
      setStep('otp');
    } catch (err) {
      setServerError((err as Error).message);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setInfoMsg(null);
    setVerifying(true);
    try {
      await authService.verifyOtp(registeredEmail, otp.trim());
      setStep('done');
    } catch (err) {
      setServerError((err as Error).message);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setServerError(null);
    setInfoMsg(null);
    setResending(true);
    try {
      const res = await authService.resendOtp(registeredEmail);
      setInfoMsg(res.message || `A fresh OTP has been sent to ${registeredEmail}.`);
      setCooldown(60);
    } catch (err) {
      setServerError((err as Error).message);
    } finally {
      setResending(false);
    }
  };

  const activeIdx = step === 'register' ? 1 : step === 'otp' ? 2 : 3;

  return (
    <div className="container-luxury py-12 lg:py-16 max-w-3xl">
      <div className="mb-8">
        <SectionHeading
          eyebrow="Hotel Partner Onboarding"
          title="List your property on Hotel Travel Mitra."
          description="Register your business details and verify your Business Email via a 6-digit OTP to activate your partner dashboard."
          align="center"
        />
      </div>

      {/* 3-Step Visual Stepper */}
      <div className="mb-8 flex items-center justify-center gap-2 sm:gap-4 text-xs font-bold">
        {[
          { n: 1, label: 'Business Details' },
          { n: 2, label: 'Verify Email OTP' },
          { n: 3, label: 'Account Ready' },
        ].map((s, idx) => (
          <div key={s.n} className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border transition-colors',
                  activeIdx > s.n
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : activeIdx === s.n
                      ? 'bg-gold border-gold text-white shadow-sm'
                      : 'bg-white border-ivory-deep text-muted',
                )}
              >
                {activeIdx > s.n ? <CheckCircle2 className="h-4 w-4" /> : s.n}
              </span>
              <span className={cn(activeIdx >= s.n ? 'text-forest' : 'text-muted', 'hidden sm:inline')}>
                {s.label}
              </span>
            </div>
            {idx < 2 && <span className="w-6 sm:w-10 h-px bg-ivory-deep" />}
          </div>
        ))}
      </div>

      <div className="bg-white border border-gold/40 rounded-2xl shadow-luxury p-6 sm:p-10">
        {step === 'register' && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-luxury">Full Name *</label>
                <input
                  {...register('fullName')}
                  className={cn('input-luxury', errors.fullName && 'border-red-400')}
                  placeholder="Authorized representative"
                />
                {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="label-luxury">Business / Property Name *</label>
                <input
                  {...register('businessName')}
                  className={cn('input-luxury', errors.businessName && 'border-red-400')}
                  placeholder="e.g. Bayview Heritage Resort"
                />
                {errors.businessName && <p className="text-xs text-red-700 mt-1">{errors.businessName.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label className="label-luxury mb-0 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-gold-dark" />
                    Business Email *
                  </label>
                  <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-forest">
                    6-digit OTP will be sent here
                  </span>
                </div>
                <input
                  type="email"
                  {...register('businessEmail')}
                  className={cn('input-luxury', errors.businessEmail && 'border-red-400')}
                  placeholder="reservations@property.in"
                />
                {errors.businessEmail && (
                  <p className="text-xs text-red-700 mt-1">{errors.businessEmail.message}</p>
                )}
              </div>

              <div>
                <label className="label-luxury">Mobile Number *</label>
                <input
                  {...register('mobileNumber')}
                  className={cn('input-luxury', errors.mobileNumber && 'border-red-400')}
                  placeholder="+91 98XXXXXXXX"
                />
                {errors.mobileNumber && <p className="text-xs text-red-700 mt-1">{errors.mobileNumber.message}</p>}
              </div>
              <div>
                <label className="label-luxury">Business Type *</label>
                <select {...register('businessType')} className="input-luxury">
                  <option value="Luxury Hotel / Resort">Luxury Hotel / Resort</option>
                  <option value="Boutique / Heritage Property">Boutique / Heritage Property</option>
                  <option value="Family / Budget Hotel">Family / Budget Hotel</option>
                  <option value="Wedding Venue / Banquet">Wedding Venue / Banquet</option>
                </select>
              </div>

              <div>
                <label className="label-luxury">Password *</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    {...register('password')}
                    className={cn('input-luxury pr-10', errors.password && 'border-red-400')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-700 mt-1">{errors.password.message}</p>}
              </div>
              <div>
                <label className="label-luxury">Confirm Password *</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  {...register('confirmPassword')}
                  className={cn('input-luxury', errors.confirmPassword && 'border-red-400')}
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-700 mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            {/* Live Password Checklist */}
            <div className="rounded-lg bg-ivory border border-ivory-deep p-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px] font-semibold">
              {rules.map((r) => (
                <span
                  key={r.label}
                  className={cn(
                    'inline-flex items-center gap-1',
                    r.ok ? 'text-emerald-700' : passwordVal ? 'text-red-700' : 'text-muted',
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> {r.label}
                </span>
              ))}
            </div>

            <div>
              <label className="label-luxury">Business Address *</label>
              <input
                {...register('businessAddress')}
                className={cn('input-luxury', errors.businessAddress && 'border-red-400')}
                placeholder="Street address / Landmark"
              />
              {errors.businessAddress && (
                <p className="text-xs text-red-700 mt-1">{errors.businessAddress.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="label-luxury">City *</label>
                <input
                  {...register('city')}
                  className={cn('input-luxury', errors.city && 'border-red-400')}
                  placeholder="Puri"
                />
                {errors.city && <p className="text-xs text-red-700 mt-1">{errors.city.message}</p>}
              </div>
              <div>
                <label className="label-luxury">State *</label>
                <input
                  {...register('state')}
                  className={cn('input-luxury', errors.state && 'border-red-400')}
                />
                {errors.state && <p className="text-xs text-red-700 mt-1">{errors.state.message}</p>}
              </div>
              <div>
                <label className="label-luxury">PIN Code *</label>
                <input
                  {...register('pinCode')}
                  className={cn('input-luxury', errors.pinCode && 'border-red-400')}
                />
                {errors.pinCode && <p className="text-xs text-red-700 mt-1">{errors.pinCode.message}</p>}
              </div>
              <div>
                <label className="label-luxury">Country *</label>
                <input
                  {...register('country')}
                  className={cn('input-luxury', errors.country && 'border-red-400')}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="label-luxury">Website (Optional)</label>
                <input {...register('website')} className="input-luxury" placeholder="https://" />
              </div>
              <div>
                <label className="label-luxury">GST Number (Optional)</label>
                <input {...register('gstNumber')} className="input-luxury" placeholder="21XXXXX..." />
              </div>
              <div>
                <label className="label-luxury">PAN Number (Optional)</label>
                <input {...register('panNumber')} className="input-luxury" placeholder="ABCDE1234F" />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-charcoal cursor-pointer pt-1">
              <input type="checkbox" {...register('declaredTerms')} className="accent-forest mt-0.5 h-4 w-4" />
              <span>
                I declare that the business details provided are accurate and agree to the Hotel Travel Mitra partner onboarding terms and verification policy.
              </span>
            </label>
            {errors.declaredTerms && (
              <p className="text-xs text-red-700">{errors.declaredTerms.message}</p>
            )}

            {serverError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-gold w-full py-3.5 text-xs uppercase tracking-widest"
            >
              {isSubmitting ? 'Submitting & Sending Email OTP...' : 'Continue & Send Business Email OTP'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="max-w-md mx-auto text-center space-y-5 py-6">
            <span className="inline-flex h-14 w-14 rounded-2xl bg-forest/10 text-forest items-center justify-center mx-auto">
              <ShieldCheck className="h-8 w-8 text-gold-dark" />
            </span>
            <h2 className="font-serif text-3xl font-bold text-forest">
              Verify Your Business Email
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              We sent a 6-digit OTP to <strong className="text-forest">{registeredEmail}</strong>. Check your inbox (and spam folder) to activate your partner portal.
            </p>

            {infoMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                {infoMsg}
              </div>
            )}

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="input-luxury text-center text-3xl tracking-[0.5em] font-mono h-14"
            />

            {serverError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={verifying || otp.length !== 6}
              className="btn-gold w-full py-3.5 text-xs uppercase tracking-widest disabled:opacity-50"
            >
              {verifying ? 'Verifying OTP...' : 'Verify Business Email OTP'}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep('register');
                  setServerError(null);
                  setInfoMsg(null);
                }}
                className="inline-flex items-center gap-1 font-semibold text-muted hover:text-forest"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Edit Email / Details
              </button>
              <button
                type="button"
                disabled={cooldown > 0 || resending}
                onClick={handleResend}
                className="inline-flex items-center gap-1 font-bold text-forest hover:text-gold-dark disabled:text-muted disabled:cursor-not-allowed"
              >
                <RefreshCw className={cn('h-3.5 w-3.5', resending && 'animate-spin')} />
                {cooldown > 0 ? `Resend OTP in ${cooldown}s` : resending ? 'Sending...' : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center py-10 space-y-4">
            <span className="inline-flex h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 items-center justify-center mx-auto">
              <Building2 className="h-8 w-8" />
            </span>
            <h2 className="font-serif text-3xl font-bold text-forest">
              Business Email Verified!
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
              Your partner account for <strong className="text-forest">{registeredEmail}</strong> is now verified and marked <strong>Pending Approval</strong>. Sign in to access your Partner Portal and add your properties while our team reviews your account.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link href="/login" className="btn-gold px-6 py-3 text-xs uppercase tracking-widest">
                Sign In to Partner Portal <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/" className="btn-outline px-6 py-3 text-xs uppercase tracking-widest">
                Back to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
