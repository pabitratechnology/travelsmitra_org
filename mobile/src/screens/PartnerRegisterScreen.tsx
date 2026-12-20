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

const BUSINESS_TYPES = [
  'Luxury Hotel / Resort',
  'Wedding Banquet Hall',
  'Heritage Palace',
  'Boutique Villa',
];

export function PartnerRegisterScreen({ navigation }: any) {
  const [step, setStep] = useState<'form' | 'otp' | 'done'>('form');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0]);
  const [businessEmail, setBusinessEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('Odisha');
  const [pinCode, setPinCode] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [website, setWebsite] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    fade.setValue(0);
    slide.setValue(18);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true }),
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

  const handleSubmit = async () => {
    if (
      !fullName.trim() ||
      !businessName.trim() ||
      !businessEmail.trim().includes('@') ||
      mobileNumber.trim().length < 10 ||
      !city.trim() ||
      !pinCode.trim()
    ) {
      setError('Please complete all required (*) fields with a valid email and mobile number.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
      setError('Password must be 8+ characters with an uppercase letter and a number.');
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
      await mobileApi.registerPartner({
        fullName: fullName.trim(),
        businessName: businessName.trim(),
        businessType,
        businessEmail: businessEmail.trim().toLowerCase(),
        mobileNumber: mobileNumber.trim(),
        businessAddress: businessAddress.trim() || `${city.trim()}, ${stateVal.trim()}`,
        city: city.trim(),
        state: stateVal.trim(),
        pinCode: pinCode.trim(),
        country: 'India',
        gstNumber: gstNumber.trim() || undefined,
        panNumber: panNumber.trim() || undefined,
        website: website.trim() || undefined,
        password,
        confirmPassword,
        declaredTerms: true,
      });
      setInfo(`Verification OTP emailed to ${businessEmail.trim().toLowerCase()}.`);
      setCooldown(30);
      setStep('otp');
    } catch (err: any) {
      setError(err?.message || 'Could not register partner.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setError(null);
    setLoading(true);
    try {
      await mobileApi.resendOtp(businessEmail.trim().toLowerCase(), 'EMAIL_VERIFICATION');
      setCooldown(30);
      setInfo(`Fresh verification OTP sent to ${businessEmail.trim().toLowerCase()}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (otp.trim().length < 6) {
      setError('Enter the 6-digit OTP emailed to your business address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await mobileApi.verifyOtp(businessEmail.trim().toLowerCase(), otp.trim(), 'EMAIL_VERIFICATION');
      setStep('done');
    } catch (err: any) {
      setError(err?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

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
        {/* Partner Hero Header */}
        <View style={styles.hero}>
          <View style={styles.heroTopRow}>
            <TravelMitraLogo variant="dark" compact />
            <View style={styles.partnerBadge}>
              <Ionicons name="business" size={12} color="#5EEAD4" />
              <Text style={styles.partnerBadgeText}>PROPERTY ONBOARDING</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>
            {step === 'form'
              ? 'Register Hotel or Venue'
              : step === 'otp'
                ? 'Verify Business Email'
                : 'Property Account Ready!'}
          </Text>
          <Text style={styles.heroSub}>
            List your hotel, resort, or wedding venue on Hotel Travel Mitra and receive direct corporate &amp; wedding enquiries.
          </Text>

          {/* 2-Step Indicator */}
          <View style={styles.stepper}>
            <View style={[styles.stepPill, { backgroundColor: COLORS.gold }]}>
              <Text style={[styles.stepPillText, { color: COLORS.navy }]}>1. Property &amp; Tax</Text>
            </View>
            <View style={styles.stepLine} />
            <View
              style={[
                styles.stepPill,
                { backgroundColor: step !== 'form' ? '#5EEAD4' : 'rgba(255,255,255,0.16)' },
              ]}
            >
              <Text
                style={[
                  styles.stepPillText,
                  step !== 'form' ? { color: COLORS.navy } : { color: 'rgba(255,255,255,0.75)' },
                ]}
              >
                2. Verify Business Email
              </Text>
            </View>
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
              <Text style={styles.sectionHeading}>PROPERTY TYPE</Text>
              <View style={styles.chipGrid}>
                {BUSINESS_TYPES.map((type) => {
                  const selected = businessType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setBusinessType(type)}
                      style={[styles.typeChip, selected && styles.typeChipActive]}
                    >
                      <Text style={[styles.typeChipText, selected && styles.typeChipTextActive]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.sectionHeading}>REPRESENTATIVE &amp; CONTACT</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="Owner / Representative Name *"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
              <TextInput
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="Hotel / Venue / Business Name *"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
              <TextInput
                value={businessEmail}
                onChangeText={setBusinessEmail}
                placeholder="Business Email *"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
              <TextInput
                value={mobileNumber}
                onChangeText={setMobileNumber}
                placeholder="Mobile Number *"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                style={styles.input}
              />

              <Text style={styles.sectionHeading}>LOCATION &amp; TAX (OPTIONAL)</Text>
              <TextInput
                value={businessAddress}
                onChangeText={setBusinessAddress}
                placeholder="Street Address / Landmark"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
              <View style={styles.row2}>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="City *"
                  placeholderTextColor="#9CA3AF"
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={stateVal}
                  onChangeText={setStateVal}
                  placeholder="State *"
                  placeholderTextColor="#9CA3AF"
                  style={[styles.input, { flex: 1 }]}
                />
              </View>
              <View style={styles.row2}>
                <TextInput
                  value={pinCode}
                  onChangeText={setPinCode}
                  placeholder="PIN Code *"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={gstNumber}
                  onChangeText={setGstNumber}
                  placeholder="GSTIN (Optional)"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="characters"
                  style={[styles.input, { flex: 1 }]}
                />
              </View>
              <View style={styles.row2}>
                <TextInput
                  value={panNumber}
                  onChangeText={setPanNumber}
                  placeholder="PAN (Optional)"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="characters"
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="Website (Optional)"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                  style={[styles.input, { flex: 1 }]}
                />
              </View>

              <Text style={styles.sectionHeading}>PORTAL SECURITY</Text>
              <View style={styles.passWrap}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password (min 8 chars) *"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPass}
                  style={styles.passInput}
                />
                <TouchableOpacity onPress={() => setShowPass((v) => !v)}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
                </TouchableOpacity>
              </View>
              <View
                style={[
                  styles.passWrap,
                  confirmPassword.length > 0 && password !== confirmPassword && styles.passWrapError,
                  confirmPassword.length > 0 && password === confirmPassword && styles.passWrapMatch,
                ]}
              >
                <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm Password *"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showConfirmPass}
                  style={styles.passInput}
                />
                <TouchableOpacity onPress={() => setShowConfirmPass((v) => !v)}>
                  <Ionicons name={showConfirmPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
                </TouchableOpacity>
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

              <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                style={[styles.primaryBtn, loading && styles.btnDisabled]}
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <>
                    <Text style={styles.primaryText}>Register &amp; Send Email OTP</Text>
                    <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : step === 'otp' ? (
            <View style={styles.formBlock}>
              <View style={styles.otpTopRow}>
                <Text style={styles.sectionHeading}>6-DIGIT BUSINESS EMAIL OTP</Text>
                <TouchableOpacity
                  onPress={() => {
                    setStep('form');
                    setError(null);
                  }}
                >
                  <Text style={styles.inlineLink}>Edit Form</Text>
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
                  <Text style={styles.primaryText}>Verify Business Email →</Text>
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
                <Ionicons name="shield-checkmark" size={44} color={COLORS.teal} />
              </View>
              <Text style={styles.doneTitle}>Business Email Verified!</Text>
              <Text style={styles.doneSub}>
                {businessName} is registered. Sign in to manage your property details and enquiries.
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                style={[styles.primaryBtn, { width: '100%' }]}
              >
                <Text style={styles.primaryText}>Sign In to Your Account →</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.footerLinkBtn}>
          <Text style={styles.footerMuted}>
            Already registered? <Text style={styles.footerAccent}>Sign In →</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  scroll: { padding: 16, paddingTop: 14, paddingBottom: 38 },

  hero: {
    backgroundColor: COLORS.forest,
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.28)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  partnerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.35)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  partnerBadgeText: { color: '#5EEAD4', fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  heroTitle: { color: COLORS.white, fontSize: 22, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, lineHeight: 18, marginTop: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  stepPill: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  stepPillText: { fontSize: 10, fontWeight: '800' },
  stepLine: { flex: 1, height: 2, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 8 },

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

  formBlock: { gap: 9 },
  sectionHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.teal,
    letterSpacing: 1.2,
    marginTop: 6,
  },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 2 },
  typeChip: {
    backgroundColor: COLORS.ivory,
    borderWidth: 1,
    borderColor: COLORS.ivoryDeep,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  typeChipActive: { backgroundColor: COLORS.teal, borderColor: COLORS.teal },
  typeChipText: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  typeChipTextActive: { color: COLORS.white },

  row2: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: COLORS.ivory,
    borderWidth: 1,
    borderColor: COLORS.ivoryDeep,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '500',
  },
  passWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: COLORS.ivory,
    borderWidth: 1,
    borderColor: COLORS.ivoryDeep,
    borderRadius: 11,
    paddingHorizontal: 12,
    height: 46,
  },
  passInput: { flex: 1, fontSize: 13, color: COLORS.text, fontWeight: '500' },
  passWrapError: { borderColor: COLORS.danger, backgroundColor: '#FFF5F5' },
  passWrapMatch: { borderColor: COLORS.success, backgroundColor: '#F3FBF7' },
  checkRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 2 },
  checkPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  checkText: { fontSize: 11, fontWeight: '700', color: COLORS.muted },

  otpTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineLink: { fontSize: 12, fontWeight: '700', color: COLORS.terracotta },
  otpInput: {
    backgroundColor: COLORS.ivory,
    borderWidth: 1.5,
    borderColor: COLORS.teal,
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
    backgroundColor: COLORS.teal,
    borderRadius: 13,
    height: 50,
    marginTop: 8,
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
    backgroundColor: '#E6F7F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: { fontSize: 19, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  doneSub: { fontSize: 12, color: COLORS.muted, textAlign: 'center', lineHeight: 18, marginBottom: 6 },

  footerLinkBtn: { alignItems: 'center', paddingVertical: 14 },
  footerMuted: { fontSize: 13, color: COLORS.muted, fontWeight: '600' },
  footerAccent: { color: COLORS.teal, fontWeight: '800' },
});
