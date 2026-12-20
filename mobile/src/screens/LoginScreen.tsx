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
import { useAuth } from '../context/AuthContext';
import { mobileApi } from '../services/api';
import { TravelMitraLogo } from '../components/TravelMitraLogo';

type LoginMode = 'otp' | 'password';
type ViewMode = 'auth' | 'forgot' | 'verifyEmail';

export function LoginScreen({ navigation }: any) {
  const { signIn, signInWithOtp } = useAuth();

  const [viewMode, setViewMode] = useState<ViewMode>('auth');
  const [loginMode, setLoginMode] = useState<LoginMode>('otp');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Forgot password state
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);

  // Unverified email inline flow
  const [verifyCode, setVerifyCode] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [loading, setLoading] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(22)).current;
  const glow = useRef(new Animated.Value(0.88)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 480, useNativeDriver: true }),
      Animated.spring(slide, { toValue: 0, speed: 13, bounciness: 5, useNativeDriver: true }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.88, duration: 2200, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const routeByRole = (role?: string) => {
    const r = (role || '').toUpperCase();
    if (r === 'HOTEL_PARTNER') {
      navigation.navigate('PartnerDashboard');
    } else if (
      r === 'ADMIN' ||
      r === 'SUPER_ADMIN' ||
      r === 'OPERATIONS_MANAGER' ||
      r === 'SALES_EXECUTIVE'
    ) {
      navigation.navigate('AdminDashboard');
    } else {
      navigation.navigate('MainTabs', { screen: 'Profile' });
    }
  };

  const handleSendLoginOtp = async () => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setInfo(null);
    setNeedsVerify(false);
    setLoading(true);
    try {
      await mobileApi.sendLoginOtp(clean);
      setOtpSent(true);
      setCooldown(30);
      setInfo(`A 6-digit login code has been sent to ${clean}.`);
    } catch (err: any) {
      setError(err?.message || 'Unable to send OTP. Please check your email.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyLoginOtp = async () => {
    if (otp.trim().length < 6) {
      setError('Enter the 6-digit verification code from your email.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const user = await signInWithOtp(email, otp);
      routeByRole(user.role);
    } catch (err: any) {
      setError(err?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setError(null);
    setInfo(null);
    setNeedsVerify(false);
    setLoading(true);
    try {
      const user = await signIn(email, password);
      routeByRole(user.role);
    } catch (err: any) {
      const msg = err?.message || 'Check your credentials and try again.';
      setError(msg);
      if (msg.toLowerCase().includes('verify your email')) {
        setNeedsVerify(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartEmailVerify = async () => {
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      await mobileApi.resendOtp(clean, 'EMAIL_VERIFICATION');
      setViewMode('verifyEmail');
      setCooldown(30);
      setInfo(`Verification OTP sent to ${clean}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not send verification OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteEmailVerify = async () => {
    if (verifyCode.trim().length < 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await mobileApi.verifyOtp(email.trim().toLowerCase(), verifyCode.trim(), 'EMAIL_VERIFICATION');
      setViewMode('auth');
      setNeedsVerify(false);
      setInfo('Email verified! You can now sign in.');
    } catch (err: any) {
      setError(err?.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetOtp = async () => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setError('Enter your registered email address.');
      return;
    }
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      await mobileApi.forgotPassword(clean);
      setResetOtpSent(true);
      setCooldown(30);
      setInfo(`Password reset code sent to ${clean}.`);
    } catch (err: any) {
      setError(err?.message || 'Unable to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (resetOtp.trim().length < 6 || newPassword.length < 8) {
      setError('Enter the 6-digit OTP and a new password (min 8 characters).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await mobileApi.resetPassword(email.trim().toLowerCase(), resetOtp.trim(), newPassword);
      setViewMode('auth');
      setLoginMode('password');
      setResetOtpSent(false);
      setResetOtp('');
      setNewPassword('');
      setInfo('Password updated successfully! Sign in with your new password.');
    } catch (err: any) {
      setError(err?.message || 'Could not reset password.');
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
        {/* Luxury Branded Hero Banner */}
        <Animated.View style={[styles.hero, { opacity: fade, transform: [{ translateY: slide }] }]}>
          <Animated.View style={[styles.heroGlow, { opacity: glow }]} />
          <View style={styles.heroTopRow}>
            <TravelMitraLogo variant="dark" compact />
            <View style={styles.secureBadge}>
              <Ionicons name="shield-checkmark" size={13} color={COLORS.gold} />
              <Text style={styles.secureBadgeText}>VERIFIED ACCESS</Text>
            </View>
          </View>

          <Text style={styles.heroEyebrow}>HOSPITALITY &amp; STAY PORTAL</Text>
          <Text style={styles.heroTitle}>
            {viewMode === 'forgot'
              ? 'Reset Your Password'
              : viewMode === 'verifyEmail'
                ? 'Verify Your Email'
                : 'Sign In to Hotel Travel Mitra'}
          </Text>
          <Text style={styles.heroSub}>
            Access your stays, wedding enquiries, verified quotations, and bookings across Odisha &amp; India.
          </Text>

          <View style={styles.roleStrip}>
            {[
              { icon: 'bed-outline', label: 'Verified Stays' },
              { icon: 'mail-outline', label: 'Instant OTP' },
              { icon: 'shield-checkmark-outline', label: 'Secure Access' },
            ].map((item) => (
              <View key={item.label} style={styles.roleChip}>
                <Ionicons name={item.icon as any} size={12} color={COLORS.gold} />
                <Text style={styles.roleChipText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Main Auth Card */}
        <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide }] }]}>
          {error ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {info ? (
            <View style={styles.infoBanner}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.infoText}>{info}</Text>
            </View>
          ) : null}

          {needsVerify && viewMode === 'auth' ? (
            <TouchableOpacity onPress={handleStartEmailVerify} style={styles.verifyPromptBtn}>
              <Ionicons name="mail-unread-outline" size={16} color={COLORS.navy} />
              <Text style={styles.verifyPromptText}>Verify your email with OTP now →</Text>
            </TouchableOpacity>
          ) : null}

          {viewMode === 'auth' ? (
            <>
              {/* Segmented Mode Switch */}
              <View style={styles.segmentWrap}>
                <TouchableOpacity
                  onPress={() => {
                    setLoginMode('otp');
                    setError(null);
                    setInfo(null);
                  }}
                  style={[styles.segmentBtn, loginMode === 'otp' && styles.segmentActive]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={15}
                    color={loginMode === 'otp' ? COLORS.white : COLORS.muted}
                  />
                  <Text style={[styles.segmentText, loginMode === 'otp' && styles.segmentTextActive]}>
                    EMAIL OTP
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setLoginMode('password');
                    setError(null);
                    setInfo(null);
                  }}
                  style={[styles.segmentBtn, loginMode === 'password' && styles.segmentActive]}
                >
                  <Ionicons
                    name="key-outline"
                    size={15}
                    color={loginMode === 'password' ? COLORS.white : COLORS.muted}
                  />
                  <Text style={[styles.segmentText, loginMode === 'password' && styles.segmentTextActive]}>
                    PASSWORD
                  </Text>
                </TouchableOpacity>
              </View>

              {loginMode === 'otp' ? (
                !otpSent ? (
                  <View style={styles.formBlock}>
                    <Text style={styles.label}>EMAIL ADDRESS</Text>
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
                    <Text style={styles.helperText}>
                      Passwordless sign-in: we&apos;ll send a 6-digit verification code to your inbox.
                    </Text>
                    <TouchableOpacity
                      onPress={handleSendLoginOtp}
                      disabled={loading}
                      style={[styles.primaryBtn, loading && styles.btnDisabled]}
                    >
                      {loading ? (
                        <ActivityIndicator color={COLORS.white} />
                      ) : (
                        <>
                          <Text style={styles.primaryText}>Send Secure OTP</Text>
                          <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.formBlock}>
                    <View style={styles.otpHeaderRow}>
                      <Text style={styles.label}>6-DIGIT LOGIN CODE</Text>
                      <TouchableOpacity
                        onPress={() => {
                          setOtpSent(false);
                          setOtp('');
                          setError(null);
                        }}
                      >
                        <Text style={styles.inlineLink}>Change Email</Text>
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
                      onPress={handleVerifyLoginOtp}
                      disabled={loading}
                      style={[styles.primaryBtn, loading && styles.btnDisabled]}
                    >
                      {loading ? (
                        <ActivityIndicator color={COLORS.white} />
                      ) : (
                        <>
                          <Text style={styles.primaryText}>Verify &amp; Sign In</Text>
                          <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.white} />
                        </>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleSendLoginOtp}
                      disabled={cooldown > 0 || loading}
                      style={styles.resendBtn}
                    >
                      <Text style={[styles.resendText, cooldown > 0 && { color: COLORS.muted }]}>
                        {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend verification code'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )
              ) : (
                <View style={styles.formBlock}>
                  <Text style={styles.label}>EMAIL ADDRESS</Text>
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

                  <View style={styles.otpHeaderRow}>
                    <Text style={styles.label}>PASSWORD</Text>
                    <TouchableOpacity
                      onPress={() => {
                        setViewMode('forgot');
                        setError(null);
                        setInfo(null);
                      }}
                    >
                      <Text style={styles.inlineLink}>Forgot password?</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.inputWrap}>
                    <Ionicons name="lock-closed-outline" size={18} color={COLORS.muted} />
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Enter your password"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showPass}
                      style={styles.inputInner}
                    />
                    <TouchableOpacity onPress={() => setShowPass((v) => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={handlePasswordLogin}
                    disabled={loading}
                    style={[styles.primaryBtn, loading && styles.btnDisabled]}
                  >
                    {loading ? (
                      <ActivityIndicator color={COLORS.white} />
                    ) : (
                      <>
                        <Text style={styles.primaryText}>Sign In</Text>
                        <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </>
          ) : viewMode === 'verifyEmail' ? (
            <View style={styles.formBlock}>
              <Text style={styles.label}>ENTER 6-DIGIT VERIFICATION OTP</Text>
              <TextInput
                value={verifyCode}
                onChangeText={setVerifyCode}
                placeholder="••••••"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                maxLength={6}
                style={styles.otpInput}
              />
              <TouchableOpacity
                onPress={handleCompleteEmailVerify}
                disabled={loading}
                style={[styles.primaryBtn, loading && styles.btnDisabled]}
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.primaryText}>Confirm &amp; Verify Email</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setViewMode('auth');
                  setError(null);
                }}
                style={styles.resendBtn}
              >
                <Text style={styles.inlineLink}>← Back to Sign In</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.formBlock}>
              <Text style={styles.label}>REGISTERED EMAIL</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="mail-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!resetOtpSent}
                  style={styles.inputInner}
                />
              </View>

              {!resetOtpSent ? (
                <TouchableOpacity
                  onPress={handleSendResetOtp}
                  disabled={loading}
                  style={[styles.primaryBtn, loading && styles.btnDisabled]}
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <Text style={styles.primaryText}>Send Reset Code →</Text>
                  )}
                </TouchableOpacity>
              ) : (
                <>
                  <Text style={styles.label}>6-DIGIT RESET OTP</Text>
                  <TextInput
                    value={resetOtp}
                    onChangeText={setResetOtp}
                    placeholder="••••••"
                    keyboardType="number-pad"
                    maxLength={6}
                    style={styles.otpInput}
                  />
                  <Text style={styles.label}>NEW PASSWORD (MIN 8 CHARS)</Text>
                  <View style={styles.inputWrap}>
                    <Ionicons name="lock-closed-outline" size={18} color={COLORS.muted} />
                    <TextInput
                      value={newPassword}
                      onChangeText={setNewPassword}
                      placeholder="Create a strong password"
                      secureTextEntry={!showNewPass}
                      style={styles.inputInner}
                    />
                    <TouchableOpacity onPress={() => setShowNewPass((v) => !v)}>
                      <Ionicons name={showNewPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={handleResetPassword}
                    disabled={loading}
                    style={[styles.primaryBtn, loading && styles.btnDisabled]}
                  >
                    {loading ? (
                      <ActivityIndicator color={COLORS.white} />
                    ) : (
                      <Text style={styles.primaryText}>Update Password →</Text>
                    )}
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity
                onPress={() => {
                  setViewMode('auth');
                  setResetOtpSent(false);
                  setError(null);
                  setInfo(null);
                }}
                style={styles.resendBtn}
              >
                <Text style={styles.inlineLink}>← Back to Sign In</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        {/* New Account Portal Cards */}
        <View style={styles.portalSection}>
          <Text style={styles.portalHeading}>NEW TO HOTEL TRAVEL MITRA?</Text>
          <View style={styles.portalGrid}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.portalCard}
              activeOpacity={0.85}
            >
              <View style={[styles.portalIcon, { backgroundColor: '#EEF4FA' }]}>
                <Ionicons name="person-add-outline" size={20} color={COLORS.navy} />
              </View>
              <Text style={styles.portalTitle}>Personal Account</Text>
              <Text style={styles.portalDesc}>Track bookings, quotes &amp; saved stays</Text>
              <Text style={styles.portalAction}>Create Account →</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('PartnerRegister')}
              style={[styles.portalCard, styles.portalCardTeal]}
              activeOpacity={0.85}
            >
              <View style={[styles.portalIcon, { backgroundColor: '#E6F7F7' }]}>
                <Ionicons name="business-outline" size={20} color={COLORS.teal} />
              </View>
              <Text style={styles.portalTitle}>Business / Property</Text>
              <Text style={styles.portalDesc}>List properties &amp; manage enquiries</Text>
              <Text style={[styles.portalAction, { color: COLORS.teal }]}>Register Property →</Text>
            </TouchableOpacity>
          </View>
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
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(214,183,122,0.32)',
  },
  heroGlow: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(8,126,131,0.28)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(214,183,122,0.38)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  secureBadgeText: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  heroEyebrow: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  heroTitle: { color: COLORS.white, fontSize: 23, fontWeight: '800', marginTop: 4 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, lineHeight: 18, marginTop: 5 },
  roleStrip: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  roleChipText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },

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

  verifyPromptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 10,
    paddingVertical: 9,
    marginBottom: 12,
  },
  verifyPromptText: { color: COLORS.navy, fontSize: 12, fontWeight: '800' },

  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.ivory,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.ivoryDeep,
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 9,
  },
  segmentActive: { backgroundColor: COLORS.navy },
  segmentText: { fontSize: 11, fontWeight: '800', color: COLORS.muted, letterSpacing: 0.7 },
  segmentTextActive: { color: COLORS.white },

  formBlock: { gap: 8 },
  label: { fontSize: 10, fontWeight: '800', color: COLORS.muted, letterSpacing: 1.1 },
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
    marginBottom: 4,
  },
  inputInner: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500' },
  helperText: { fontSize: 11, color: COLORS.muted, lineHeight: 16, marginBottom: 4 },
  otpHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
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
  primaryText: { color: COLORS.white, fontWeight: '800', fontSize: 14, letterSpacing: 0.4 },
  resendBtn: { alignItems: 'center', paddingVertical: 8 },
  resendText: { fontSize: 12, fontWeight: '700', color: COLORS.teal },

  portalSection: { marginTop: 18 },
  portalHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 1.4,
    textAlign: 'center',
    marginBottom: 10,
  },
  portalGrid: { flexDirection: 'row', gap: 10 },
  portalCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.ivoryDeep,
    gap: 5,
  },
  portalCardTeal: { borderColor: 'rgba(8,126,131,0.35)' },
  portalIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  portalTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  portalDesc: { fontSize: 11, color: COLORS.muted, lineHeight: 15 },
  portalAction: { fontSize: 12, fontWeight: '800', color: COLORS.terracotta, marginTop: 4 },
});
