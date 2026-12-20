import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { mobileApi } from '../services/api';
import { TravelMitraLogo } from '../components/TravelMitraLogo';

type Step = 'form' | 'otp' | 'done';

const STEPS: { id: Step; label: string; num: number }[] = [
  { id: 'form', label: 'Details', num: 1 },
  { id: 'otp', label: 'Verify OTP', num: 2 },
  { id: 'done', label: 'Ready', num: 3 },
];

export function RegisterScreen({ navigation }: any) {
  const [step, setStep] = useState<Step>('form');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const slide = useRef(new Animated.Value(20)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    slide.setValue(16);
    fade.setValue(0);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.spring(slide, { toValue: 0, speed: 14, useNativeDriver: true }),
    ]).start();
  }, [step]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const checks = [
    { label: '8+ chars', ok: password.length >= 8 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Passwords match', ok: Boolean(password) && password === confirmPassword },
  ];
  const score = checks.filter((c) => c.ok).length;
  const strengthColor =
    score === 4 ? COLORS.success : score >= 2 ? COLORS.goldDark : score === 1 ? COLORS.terracotta : COLORS.ivoryDeep;

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim().includes('@') || phone.trim().length < 10) {
      setError('Please enter your full name, a valid email, and a 10-digit mobile number.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
      setError('Password must be 8+ characters and include an uppercase letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter the same password.');
      return;
    }
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await mobileApi.registerCustomer({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });
      setInfo(`A 6-digit verification code was sent to ${email.trim().toLowerCase()}.`);
      setCooldown(30);
      setStep('otp');
    } catch (err: any) {
      setError(err?.message || 'Could not create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setError(null);
    setLoading(true);
    try {
      await mobileApi.resendOtp(email.trim().toLowerCase(), 'EMAIL_VERIFICATION');
      setCooldown(30);
      setInfo(`A fresh 6-digit OTP was sent to ${email.trim().toLowerCase()}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (otp.trim().length < 6) {
      setError('Enter the 6-digit verification code sent to your email.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await mobileApi.verifyOtp(email.trim().toLowerCase(), otp.trim(), 'EMAIL_VERIFICATION');
      setInfo('Your email is verified! Welcome to Hotel Travel Mitra.');
      setStep('done');
    } catch (err: any) {
      setError(err?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = STEPS.findIndex((s) => s.id === step);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Luxury Navy Header */}
        <View style={styles.hero}>
          <View style={styles.heroTopRow}>
            <TravelMitraLogo variant="dark" compact />
            <View style={styles.guestBadge}>
              <Ionicons name="sparkles" size={12} color={COLORS.gold} />
              <Text style={styles.guestBadgeText}>NEW ACCOUNT</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>
            {step === 'form'
              ? 'Create Your Account'
              : step === 'otp'
                ? 'Verify Your Email'
                : 'Account Verified!'}
          </Text>
          <Text style={styles.heroSub}>
            {step === 'form'
              ? 'Track hotel & wedding quotations, save favourite resorts, and unlock member-only concierge offers.'
              : step === 'otp'
                ? `Enter the 6-digit verification code emailed to ${email.trim().toLowerCase()}`
                : 'You are all set to explore verified stays across Odisha & India.'}
          </Text>

          {/* 3-Step Progress Bar */}
          <View style={styles.stepper}>
            {STEPS.map((s, idx) => {
              const active = idx === currentIdx;
              const done = idx < currentIdx;
              return (
                <React.Fragment key={s.id}>
                  <View style={styles.stepItem}>
                    <View
                      style={[
                        styles.stepCircle,
                        done && styles.stepCircleDone,
                        active && styles.stepCircleActive,
                      ]}
                    >
                      {done ? (
                        <Ionicons name="checkmark" size={13} color={COLORS.navy} />
                      ) : (
                        <Text
                          style={[
                            styles.stepNum,
                            (active || done) && { color: COLORS.navy },
                          ]}
                        >
                          {s.num}
                        </Text>
                      )}
                    </View>
                    <Text style={[styles.stepLabel, (active || done) && styles.stepLabelActive]}>
                      {s.label}
                    </Text>
                  </View>
                  {idx < STEPS.length - 1 ? (
                    <View style={[styles.stepConnector, done && styles.stepConnectorDone]} />
                  ) : null}
                </React.Fragment>
              );
            })}
          </View>
        </View>

        <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide }] }]}>
          {error ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {info && step !== 'done' ? (
            <View style={styles.infoBanner}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.infoText}>{info}</Text>
            </View>
          ) : null}

          {step === 'form' ? (
            <View style={styles.formBlock}>
              <Text style={styles.label}>FULL NAME *</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="person-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Your full name"
                  placeholderTextColor="#9CA3AF"
                  style={styles.inputInner}
                />
              </View>

              <Text style={styles.label}>EMAIL ADDRESS *</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="mail-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.inputInner}
                />
              </View>

              <Text style={styles.label}>MOBILE NUMBER *</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="call-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+91 98XXXXXXXX"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  style={styles.inputInner}
                />
              </View>

              <Text style={styles.label}>PASSWORD *</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Create a strong password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPass}
                  style={styles.inputInner}
                />
                <TouchableOpacity onPress={() => setShowPass((v) => !v)}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>CONFIRM PASSWORD *</Text>
              <View
                style={[
                  styles.inputWrap,
                  confirmPassword.length > 0 && password !== confirmPassword && styles.inputWrapError,
                  confirmPassword.length > 0 && password === confirmPassword && styles.inputWrapMatch,
                ]}
              >
                <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showConfirmPass}
                  style={styles.inputInner}
                />
                <TouchableOpacity onPress={() => setShowConfirmPass((v) => !v)}>
                  <Ionicons name={showConfirmPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
                </TouchableOpacity>
              </View>

              {/* Password Strength Meter */}
              <View style={styles.strengthWrap}>
                <View style={styles.strengthBarBg}>
                  <View
                    style={[
                      styles.strengthBarFill,
                      { width: `${(score / 4) * 100}%`, backgroundColor: strengthColor },
                    ]}
                  />
                </View>
                <View style={styles.checkRow}>
                  {checks.map((c) => (
                    <View key={c.label} style={styles.checkPill}>
                      <Ionicons
                        name={c.ok ? 'checkmark-circle' : 'ellipse-outline'}
                        size={13}
                        color={c.ok ? COLORS.success : COLORS.muted}
                      />
                      <Text style={[styles.checkText, c.ok && { color: COLORS.success }]}>{c.label}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                onPress={handleRegister}
                disabled={loading}
                style={[styles.primaryBtn, loading && styles.btnDisabled]}
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <>
                    <Text style={styles.primaryText}>Continue &amp; Verify Email</Text>
                    <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : step === 'otp' ? (
            <View style={styles.formBlock}>
              <View style={styles.otpTopRow}>
                <Text style={styles.label}>ENTER 6-DIGIT EMAIL OTP</Text>
                <TouchableOpacity
                  onPress={() => {
                    setStep('form');
                    setError(null);
                  }}
                >
                  <Text style={styles.inlineLink}>Edit Details</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                placeholder="••••••"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                maxLength={6}
                style={styles.otpInput}
              />
              <TouchableOpacity
                onPress={handleVerify}
                disabled={loading}
                style={[styles.primaryBtn, loading && styles.btnDisabled]}
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <>
                    <Text style={styles.primaryText}>Verify &amp; Complete</Text>
                    <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.white} />
                  </>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleResendOtp}
                disabled={cooldown > 0 || loading}
                style={styles.resendBtn}
              >
                <Text style={[styles.resendText, cooldown > 0 && { color: COLORS.muted }]}>
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend verification code'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.doneBox}>
              <View style={styles.doneIcon}>
                <Ionicons name="checkmark-done-circle" size={46} color={COLORS.success} />
              </View>
              <Text style={styles.doneTitle}>Welcome to Hotel Travel Mitra!</Text>
              <Text style={styles.doneSub}>
                Your account ({email.trim().toLowerCase()}) is verified and ready.
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                style={[styles.primaryBtn, { width: '100%' }]}
              >
                <Text style={styles.primaryText}>Sign In to Your Account</Text>
                <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        {/* Footer Switch */}
        <View style={styles.footerBox}>
          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.footerLinkBtn}>
            <Text style={styles.footerMuted}>
              Already have an account? <Text style={styles.footerAccent}>Sign In →</Text>
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('PartnerRegister')}
            style={styles.partnerBanner}
          >
            <View style={styles.partnerBannerIcon}>
              <Ionicons name="business-outline" size={18} color={COLORS.teal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.partnerBannerTitle}>Hotel or Venue Owner?</Text>
              <Text style={styles.partnerBannerSub}>Register your property on Hotel Travel Mitra</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.teal} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  scroll: { padding: 16, paddingTop: 14, paddingBottom: 38 },

  hero: {
    backgroundColor: COLORS.navy,
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(214,183,122,0.32)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  guestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(214,183,122,0.35)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  guestBadgeText: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  heroTitle: { color: COLORS.white, fontSize: 23, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, lineHeight: 18, marginTop: 4 },

  stepper: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  stepItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: { backgroundColor: COLORS.gold },
  stepCircleDone: { backgroundColor: '#5EEAD4' },
  stepNum: { fontSize: 11, fontWeight: '800', color: COLORS.white },
  stepLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.65)' },
  stepLabelActive: { color: COLORS.white },
  stepConnector: { flex: 1, height: 2, backgroundColor: 'rgba(255,255,255,0.18)', marginHorizontal: 8 },
  stepConnectorDone: { backgroundColor: '#5EEAD4' },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.ivoryDeep,
    shadowColor: '#0C1E2B',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 11,
    marginBottom: 12,
  },
  errorText: { flex: 1, color: COLORS.danger, fontSize: 12, fontWeight: '600', lineHeight: 17 },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    padding: 11,
    marginBottom: 12,
  },
  infoText: { flex: 1, color: COLORS.success, fontSize: 12, fontWeight: '600', lineHeight: 17 },

  formBlock: { gap: 7 },
  label: { fontSize: 10, fontWeight: '800', color: COLORS.muted, letterSpacing: 1.1, marginTop: 2 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.ivory,
    borderWidth: 1,
    borderColor: COLORS.ivoryDeep,
    borderRadius: 12,
    paddingHorizontal: 13,
    height: 48,
    marginBottom: 2,
  },
  inputInner: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500' },
  inputWrapError: { borderColor: COLORS.danger, backgroundColor: '#FFF5F5' },
  inputWrapMatch: { borderColor: COLORS.success, backgroundColor: '#F3FBF7' },

  strengthWrap: { gap: 7, marginTop: 4, marginBottom: 4 },
  strengthBarBg: { height: 5, borderRadius: 3, backgroundColor: COLORS.ivoryDeep, overflow: 'hidden' },
  strengthBarFill: { height: '100%', borderRadius: 3 },
  checkRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  checkPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  checkText: { fontSize: 11, fontWeight: '700', color: COLORS.muted },

  otpTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineLink: { fontSize: 12, fontWeight: '700', color: COLORS.terracotta },
  otpInput: {
    backgroundColor: COLORS.ivory,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 13,
    textAlign: 'center',
    fontSize: 24,
    letterSpacing: 10,
    fontWeight: '800',
    color: COLORS.navy,
    marginVertical: 4,
  },

  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.terracotta,
    borderRadius: 13,
    height: 50,
    marginTop: 6,
  },
  btnDisabled: { opacity: 0.65 },
  primaryText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  resendBtn: { alignItems: 'center', paddingVertical: 8 },
  resendText: { fontSize: 12, fontWeight: '700', color: COLORS.teal },

  doneBox: { alignItems: 'center', paddingVertical: 12, gap: 8 },
  doneIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: { fontSize: 19, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  doneSub: { fontSize: 12, color: COLORS.muted, textAlign: 'center', lineHeight: 18, marginBottom: 6 },

  footerBox: { marginTop: 16, gap: 12 },
  footerLinkBtn: { alignItems: 'center', paddingVertical: 4 },
  footerMuted: { fontSize: 13, color: COLORS.muted, fontWeight: '600' },
  footerAccent: { color: COLORS.terracotta, fontWeight: '800' },
  partnerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(8,126,131,0.35)',
  },
  partnerBannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#E6F7F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerBannerTitle: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  partnerBannerSub: { fontSize: 11, color: COLORS.muted, marginTop: 1 },
});
