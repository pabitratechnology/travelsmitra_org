'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { authService } from '@/services/auth.service';
import { setStoredSession } from '@/services/api-client';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';
import { FloatingOrnament } from '@/components/MotionPrimitives';
import { cn } from '@/lib/utils';

type LoginMode = 'password' | 'otp';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<LoginMode>('otp');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Email OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Unverified-email inline verification state
  const [needsEmailVerify, setNeedsEmailVerify] = useState(false);
  const [verifyOtpStep, setVerifyOtpStep] = useState(false);
  const [verifyOtpCode, setVerifyOtpCode] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const token = window.localStorage.getItem('tm_access_token');
      const raw = window.localStorage.getItem('tm_user');
      if (!token || !raw) return;
      const u = JSON.parse(raw) as { role?: string };
      const r = (u?.role || '').toUpperCase();
      if (r === 'SUPER_ADMIN' || r === 'ADMIN' || r === 'OPERATIONS_MANAGER' || r === 'SALES_EXECUTIVE') {
        router.replace('/dashboard/admin');
      } else if (r === 'HOTEL_PARTNER') {
        router.replace('/dashboard/partner');
      } else {
        router.replace('/dashboard');
      }
    } catch {
      // Ignore invalid localStorage
    }
  }, [router]);

  const finishLogin = (res: Awaited<ReturnType<typeof authService.login>>) => {
    setStoredSession(res.accessToken, res.refreshToken, res.user);
    if (
      res.user.role === 'SUPER_ADMIN' ||
      res.user.role === 'ADMIN' ||
      res.user.role === 'OPERATIONS_MANAGER' ||
      res.user.role === 'SALES_EXECUTIVE'
    ) {
      router.push('/dashboard/admin');
    } else if (res.user.role === 'HOTEL_PARTNER') {
      router.push('/dashboard/partner');
    } else {
      router.push('/dashboard');
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNeedsEmailVerify(false);
    setLoading(true);
    try {
      const res = await authService.login(email, password);
      finishLogin(res);
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      if (msg.toLowerCase().includes('verify your email')) {
        setNeedsEmailVerify(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartEmailVerify = async () => {
    if (!email.trim()) {
      setError('Please enter your email address first.');
      return;
    }
    setError(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await authService.resendOtp(email.trim());
      setVerifyOtpStep(true);
      setNeedsEmailVerify(false);
      setInfoMsg(res.message || `Verification OTP sent to ${email.trim()}.`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteEmailVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authService.verifyOtp(email.trim(), verifyOtpCode.trim());
      if (password) {
        const res = await authService.login(email.trim(), password);
        finishLogin(res);
      } else {
        setVerifyOtpStep(false);
        setVerifyOtpCode('');
        setInfoMsg('Email verified! You can now sign in.');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await authService.sendLoginOtp(email);
      setOtpSent(true);
      setInfoMsg(res.message);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authService.verifyLoginOtp(email, otp.trim());
      finishLogin(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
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
        <div className="relative lg:col-span-6 bg-forest-dark text-white p-8 sm:p-10 flex flex-col justify-between min-h-[300px] lg:min-h-[580px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-resort.jpg"
            alt="Luxury resort pool at twilight"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/95 via-forest-dark/70 to-forest-dark/65" />
          <div className="hidden lg:block absolute -right-24 -top-24 w-80 h-80">
            <FloatingOrnament />
          </div>

          <div className="relative">
            <TravelMitraLogo variant="dark" compact />
          </div>

          <div className="relative space-y-5 mt-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-dark/80 border border-gold/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              Secure Member Portal
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-white">
              Welcome back to curated stays &amp; celebrations.
            </h2>
            <p className="text-sm text-ivory/95 leading-relaxed max-w-md">
              Verify instantly with a 6-digit Email OTP or sign in with your password to manage enquiries, reservations, and partner properties.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-white pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                One-time 6-digit Email OTP verification
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                Hashed OTPs with expiry &amp; resend cooldown
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                Role-isolated Guest, Partner &amp; Admin portals
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark mb-1.5">
              Account Access
            </p>
            <h1 className="font-serif text-3xl font-semibold text-forest">
              Sign in to Hotel Travel Mitra
            </h1>
          </div>

          {/* Auth Mode Toggle: Email OTP vs Password */}
          <div className="grid grid-cols-2 rounded-lg bg-ivory p-1 border border-ivory-deep mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('otp');
                setError(null);
                setInfoMsg(null);
              }}
              className={cn(
                'flex items-center justify-center gap-2 rounded-md py-2.5 text-xs font-bold uppercase tracking-wider transition-all',
                mode === 'otp'
                  ? 'bg-forest text-white shadow-sm'
                  : 'text-muted hover:text-forest',
              )}
            >
              <Mail className="h-3.5 w-3.5" /> Email OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('password');
                setError(null);
                setInfoMsg(null);
              }}
              className={cn(
                'flex items-center justify-center gap-2 rounded-md py-2.5 text-xs font-bold uppercase tracking-wider transition-all',
                mode === 'password'
                  ? 'bg-forest text-white shadow-sm'
                  : 'text-muted hover:text-forest',
              )}
            >
              <KeyRound className="h-3.5 w-3.5" /> Password
            </button>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'otp' ? (
              <motion.div
                key="mode-otp"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.22 }}
              >
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-5">
                    <div>
                      <label htmlFor="otp-email" className="label-luxury">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="otp-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="input-luxury h-12 pl-10"
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-muted">
                        We&apos;ll send a secure 6-digit verification code to your email.
                      </p>
                    </div>

                    {error && (
                      <div className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest"
                    >
                      {loading ? 'Sending OTP...' : 'Send Mail OTP'}
                      {!loading && <ArrowRight className="h-4 w-4" />}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-5">
                    <div className="rounded-md bg-ivory border border-ivory-deep px-3.5 py-2.5 text-xs text-charcoal">
                      <span className="font-semibold text-forest">OTP sent to:</span> {email}{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtp('');
                          setInfoMsg(null);
                        }}
                        className="ml-2 text-gold-dark font-semibold hover:underline"
                      >
                        Change
                      </button>
                    </div>

                    {infoMsg && (
                      <div className="rounded-md bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                        {infoMsg}
                      </div>
                    )}

                    <div>
                      <label htmlFor="otp-code" className="label-luxury">
                        Enter 6-Digit Email OTP
                      </label>
                      <input
                        id="otp-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        className="input-luxury h-14 text-center text-2xl tracking-[0.55em] font-mono"
                      />
                    </div>

                    {error && (
                      <div className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading || otp.length !== 6}
                      className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest"
                    >
                      {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
                      {!loading && <ArrowRight className="h-4 w-4" />}
                    </button>

                    <div className="text-center">
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={loading}
                        className="text-xs font-semibold text-forest hover:text-gold-dark hover:underline"
                      >
                        Didn&apos;t receive the code? Resend OTP
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            ) : verifyOtpStep ? (
              <motion.form
                key="mode-verify-email"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.22 }}
                onSubmit={handleCompleteEmailVerify}
                className="space-y-4"
              >
                <div className="rounded-xl bg-teal/10 border border-teal/25 p-3.5 text-xs text-forest">
                  <p className="font-bold text-navy">Verify Your Email Address</p>
                  <p className="mt-1">
                    {infoMsg || `We sent a 6-digit verification OTP to ${email}. Enter it below to activate your account and sign in.`}
                  </p>
                </div>

                <div>
                  <label htmlFor="verify-email-otp" className="label-luxury">
                    6-Digit Verification OTP
                  </label>
                  <input
                    id="verify-email-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={verifyOtpCode}
                    onChange={(e) => setVerifyOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="input-luxury h-14 text-center text-2xl tracking-[0.55em] font-mono"
                  />
                </div>

                {error && (
                  <div className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || verifyOtpCode.length !== 6}
                  className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest"
                >
                  {loading ? 'Verifying...' : 'Verify Email & Sign In'}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={handleStartEmailVerify}
                    disabled={loading}
                    className="font-semibold text-teal hover:underline"
                  >
                    Resend Verification OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyOtpStep(false);
                      setError(null);
                    }}
                    className="font-semibold text-muted hover:text-navy"
                  >
                    ← Back to Sign In
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.form
                key="mode-password"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.22 }}
                onSubmit={handlePasswordLogin}
                className="space-y-5"
              >
                <div>
                  <label htmlFor="login-email" className="label-luxury">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-luxury h-12 pl-10"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="label-luxury mb-0">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-gold-dark hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="input-luxury h-12 pl-10 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-forest"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {infoMsg && (
                  <div className="rounded-md bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                    {infoMsg}
                  </div>
                )}

                {error && (
                  <div className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800 space-y-2">
                    <p>{error}</p>
                    {needsEmailVerify && (
                      <button
                        type="button"
                        onClick={handleStartEmailVerify}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-forest-dark transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5 text-gold" />
                        {loading ? 'Sending OTP...' : 'Verify Email with OTP →'}
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-8 pt-6 border-t border-ivory-deep space-y-3 text-center">
            <p className="text-sm text-charcoal">
              New to Hotel Travel Mitra?{' '}
              <Link href="/signup" className="font-bold text-gold-dark hover:underline">
                Create an Account
              </Link>
            </p>
            <Link
              href="/partner-register"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold-dark transition-colors"
            >
              <Building2 className="h-3.5 w-3.5" />
              Own a hotel or venue? Register as a Partner
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
