'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';
import { cn } from '@/lib/utils';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setInfoMsg(res.message);
      setCooldown(60);
      setStep('reset');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(email, otp.trim(), newPassword);
      setStep('done');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-ivory flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg rounded-2xl bg-white border border-ivory-deep shadow-luxury p-8 sm:p-10"
      >
        <div className="mb-6 flex justify-center">
          <TravelMitraLogo variant="light" compact />
        </div>

        <AnimatePresence mode="wait">
          {step === 'email' && (
            <motion.form
              key="fp-email"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleSendOtp}
              className="space-y-5"
            >
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark mb-1">
                  Password Recovery
                </p>
                <h1 className="font-serif text-3xl font-semibold text-forest">Forgot your password?</h1>
                <p className="mt-1.5 text-sm text-muted">
                  Enter your registered email and we&apos;ll send a 6-digit OTP to reset your password.
                </p>
              </div>

              <div>
                <label className="label-luxury">Registered Email Address</label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-luxury h-12 pl-10"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading} className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest">
                {loading ? 'Sending Reset OTP...' : 'Send Reset OTP'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>

              <div className="text-center pt-2">
                <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-gold-dark">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
                </Link>
              </div>
            </motion.form>
          )}

          {step === 'reset' && (
            <motion.form
              key="fp-reset"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleReset}
              className="space-y-4"
            >
              <div className="text-center mb-2">
                <ShieldCheck className="h-10 w-10 text-forest mx-auto mb-2" />
                <h2 className="font-serif text-2xl font-semibold text-forest">Verify OTP &amp; Set New Password</h2>
                <p className="text-xs text-muted mt-1">Sent to <strong>{email}</strong></p>
              </div>

              {infoMsg && (
                <p className="rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-900">
                  {infoMsg}
                </p>
              )}

              <div>
                <label className="label-luxury">6-Digit OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="input-luxury h-12 text-center text-xl tracking-[0.5em] font-mono"
                />
              </div>

              <div>
                <label className="label-luxury">New Password</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="input-luxury h-11 pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label-luxury">Confirm New Password</label>
                <div className="relative">
                  <KeyRound className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="input-luxury h-11 pl-10"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="btn-gold w-full h-12 text-sm font-bold uppercase tracking-widest"
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={cooldown > 0}
                  className={cn(
                    'text-xs font-semibold',
                    cooldown > 0 ? 'text-muted' : 'text-forest hover:text-gold-dark hover:underline',
                  )}
                >
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>
            </motion.form>
          )}

          {step === 'done' && (
            <motion.div
              key="fp-done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6 space-y-4"
            >
              <CheckCircle2 className="h-14 w-14 text-forest mx-auto" />
              <h2 className="font-serif text-3xl font-semibold text-forest">Password Reset!</h2>
              <p className="text-sm text-charcoal">
                Your password has been updated securely. Sign in now with your new password.
              </p>
              <Link href="/login" className="btn-gold w-full h-12 inline-flex">
                Sign In Now <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
