'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { authService } from '@/services/auth.service';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';
import { FloatingOrnament } from '@/components/MotionPrimitives';
import { cn } from '@/lib/utils';

const signupSchema = z
  .object({
    fullName: z.string().min(2, 'Please enter your full name'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().min(10, 'Enter a valid 10-digit mobile number'),
    city: z.string().optional(),
    state: z.string().optional(),
    password: z
      .string()
      .min(8, 'At least 8 characters required')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(8, 'Confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupValues = z.infer<typeof signupSchema>;

const STEPS = [
  { id: 'form', label: 'Details', num: 1 },
  { id: 'otp', label: 'Verify Email', num: 2 },
  { id: 'done', label: 'Ready', num: 3 },
] as const;

export default function SignUpPage() {
  const [step, setStep] = useState<'form' | 'otp' | 'done'>('form');
  const [showPassword, setShowPassword] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
    defaultValues: { state: 'Odisha' },
  });

  const pw = watch('password') || '';
  const confirmPw = watch('confirmPassword') || '';

  const checks = [
    { label: '8+ characters', ok: pw.length >= 8 },
    { label: '1 uppercase (A-Z)', ok: /[A-Z]/.test(pw) },
    { label: '1 number (0-9)', ok: /[0-9]/.test(pw) },
    { label: 'Passwords match', ok: Boolean(pw) && pw === confirmPw },
  ];

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const currentIdx = STEPS.findIndex((s) => s.id === step);

  const onSubmit = async (values: SignupValues) => {
    setServerError(null);
    try {
      const res = await authService.registerCustomer({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        password: values.password,
        city: values.city,
        state: values.state,
      });
      setRegisteredEmail(res.email);
      setInfoMsg(res.message);
      setCooldown(60);
      setStep('otp');
    } catch (err) {
      setServerError((err as Error).message);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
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
    if (cooldown > 0) return;
    setServerError(null);
    setInfoMsg(null);
    try {
      const res = await authService.resendOtp(registeredEmail);
      setInfoMsg(res.message);
      setCooldown(60);
    } catch (err) {
      setServerError((err as Error).message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] bg-ivory flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white border border-ivory-deep shadow-luxury"
      >
        {/* Left Editorial Visual Panel */}
        <div className="relative lg:col-span-5 bg-forest-dark text-white p-8 sm:p-10 flex flex-col justify-between min-h-[280px] lg:min-h-[640px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding-beach.jpg"
            alt="Luxury coastal destination wedding mandap"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/95 via-forest-dark/75 to-forest-dark/70" />
          <div className="hidden lg:block absolute -left-24 -bottom-24 w-72 h-72">
            <FloatingOrnament />
          </div>

          <div className="relative">
            <TravelMitraLogo variant="dark" compact />
          </div>

          <div className="relative space-y-5 mt-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-dark/80 border border-gold/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              Verified Registration
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-white">
              Begin your next stay or celebration journey.
            </h2>
            <p className="text-sm text-ivory/95 leading-relaxed">
              Every account is verified with a one-time 6-digit email OTP before activation — keeping enquiries and reservations secure.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-white pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                Strong password rules &amp; bcrypt encryption
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                Mandatory 6-digit email OTP verification
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                Zero charges at the enquiry stage
              </li>
            </ul>
          </div>
        </div>

        {/* Right Animated Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
          {/* Clear 3-Step Authentication Progress Stepper */}
          <div className="mb-8 flex items-center justify-between gap-2">
            {STEPS.map((s, idx) => {
              const done = idx < currentIdx;
              const active = idx === currentIdx;
              return (
                <div key={s.id} className="flex-1 flex items-center gap-2">
                  <span
                    className={cn(
                      'h-8 w-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors',
                      done
                        ? 'bg-forest text-white'
                        : active
                          ? 'bg-gold text-white shadow-sm'
                          : 'bg-ivory border border-ivory-deep text-muted',
                    )}
                  >
                    {done ? <Check className="h-4 w-4" /> : s.num}
                  </span>
                  <span
                    className={cn(
                      'text-xs font-semibold whitespace-nowrap',
                      active ? 'text-forest' : done ? 'text-forest' : 'text-muted',
                    )}
                  >
                    {s.label}
                  </span>
                  {idx < STEPS.length - 1 && (
                    <span
                      className={cn(
                        'h-0.5 flex-1 mx-1 rounded-full',
                        done ? 'bg-forest' : 'bg-ivory-deep',
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {step === 'form' && (
              <motion.div
                key="signup-form"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-6">
                  <h1 className="font-serif text-3xl font-semibold text-forest">
                    Create your Hotel Travel Mitra account
                  </h1>
                  <p className="mt-1 text-sm text-muted">
                    Already registered?{' '}
                    <Link href="/login" className="font-bold text-gold-dark hover:underline">
                      Sign in here
                    </Link>
                  </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-luxury">Full Name</label>
                      <div className="relative">
                        <User className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input {...register('fullName')} placeholder="Your full name" className="input-luxury h-11 pl-10" />
                      </div>
                      {errors.fullName && <p className="text-xs font-medium text-red-700 mt-1">{errors.fullName.message}</p>}
                    </div>

                    <div>
                      <label className="label-luxury">Mobile Number</label>
                      <div className="relative">
                        <Phone className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input {...register('phone')} placeholder="+91 98XXXXXXXX" className="input-luxury h-11 pl-10" />
                      </div>
                      {errors.phone && <p className="text-xs font-medium text-red-700 mt-1">{errors.phone.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="label-luxury">Email Address (OTP will be sent here)</label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input type="email" {...register('email')} placeholder="you@example.com" className="input-luxury h-11 pl-10" />
                    </div>
                    {errors.email && <p className="text-xs font-medium text-red-700 mt-1">{errors.email.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-luxury">City (Optional)</label>
                      <div className="relative">
                        <MapPin className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input {...register('city')} placeholder="Bhubaneswar" className="input-luxury h-11 pl-10" />
                      </div>
                    </div>
                    <div>
                      <label className="label-luxury">State (Optional)</label>
                      <input {...register('state')} placeholder="Odisha" className="input-luxury h-11" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-luxury">Password</label>
                      <div className="relative">
                        <Lock className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          {...register('password')}
                          placeholder="Create strong password"
                          className="input-luxury h-11 pl-10 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-xs font-semibold text-red-700 mt-1">
                          {errors.password.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="label-luxury">Confirm Password</label>
                      <div className="relative">
                        <Lock className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          {...register('confirmPassword')}
                          placeholder="Re-enter password"
                          className="input-luxury h-11 pl-10"
                        />
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-xs font-semibold text-red-700 mt-1">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Live Password Validation Checklist */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-md bg-ivory border border-ivory-deep px-3 py-2.5">
                    {checks.map((c) => (
                      <div
                        key={c.label}
                        className={cn(
                          'flex items-center gap-1.5 text-[11px] font-semibold',
                          c.ok
                            ? 'text-emerald-800'
                            : errors.password || errors.confirmPassword
                              ? 'text-red-700'
                              : 'text-muted',
                        )}
                      >
                        <CheckCircle2
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            c.ok
                              ? 'text-emerald-700'
                              : errors.password || errors.confirmPassword
                                ? 'text-red-500'
                                : 'text-ivory-deep',
                          )}
                        />
                        <span>{c.label}</span>
                      </div>
                    ))}
                  </div>

                  {serverError && (
                    <div className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800">
                      {serverError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest mt-2"
                  >
                    {isSubmitting ? 'Creating Account & Sending OTP...' : 'Continue & Verify Email'}
                    {!isSubmitting && <ArrowRight className="h-4 w-4" />}
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-ivory-deep text-center">
                  <Link
                    href="/partner-register"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold-dark transition-colors"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Registering a Hotel, Resort or Banquet Venue? Click here
                  </Link>
                </div>
              </motion.div>
            )}

            {step === 'otp' && (
              <motion.form
                key="signup-otp"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                onSubmit={handleVerifyOtp}
                className="max-w-md mx-auto text-center space-y-5 py-4"
              >
                <ShieldCheck className="h-14 w-14 text-forest mx-auto" />
                <h2 className="font-serif text-3xl font-semibold text-forest">
                  Verify Your Email Address
                </h2>
                <p className="text-sm text-charcoal">
                  We sent a 6-digit verification code to{' '}
                  <strong className="text-forest">{registeredEmail}</strong>.
                </p>
                {infoMsg && (
                  <p className="text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 p-2.5 rounded-md">
                    {infoMsg}
                  </p>
                )}
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="input-luxury text-center text-2xl tracking-[0.55em] font-mono h-14"
                />
                {serverError && (
                  <p className="text-xs font-medium text-red-700">{serverError}</p>
                )}
                <button
                  type="submit"
                  disabled={verifying || otp.length !== 6}
                  className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest"
                >
                  {verifying ? 'Verifying Code...' : 'Verify OTP & Activate Account'}
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0}
                  className="text-xs font-semibold text-forest hover:text-gold-dark hover:underline disabled:text-muted disabled:no-underline"
                >
                  {cooldown > 0
                    ? `Resend OTP available in ${cooldown}s`
                    : "Didn't receive a code? Resend OTP"}
                </button>
              </motion.form>
            )}

            {step === 'done' && (
              <motion.div
                key="signup-done"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-10 space-y-4"
              >
                <CheckCircle2 className="h-16 w-16 text-forest mx-auto" />
                <h2 className="font-serif text-3xl font-semibold text-forest">
                  Account Verified &amp; Ready!
                </h2>
                <p className="text-sm text-charcoal max-w-md mx-auto">
                  Your email address has been verified. You can now sign in with your password or an Email OTP.
                </p>
                <Link href="/login" className="btn-gold px-8 h-12 mt-2 inline-flex">
                  Sign In to Your Account <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
