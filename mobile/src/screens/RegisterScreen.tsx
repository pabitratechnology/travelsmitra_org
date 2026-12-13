import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { mobileApi } from '../services/api';

export function RegisterScreen({ navigation }: any) {
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const slide = useRef(new Animated.Value(20)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    slide.setValue(18);
    fade.setValue(0);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.spring(slide, { toValue: 0, speed: 14, useNativeDriver: true }),
    ]).start();
  }, [step]);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !phone.trim() || password.length < 8) {
      Alert.alert('Validation', 'Enter name, valid email, phone, and password (8+ characters).');
      return;
    }
    setLoading(true);
    try {
      await mobileApi.registerCustomer({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });
      Alert.alert('OTP Sent', `A 6-digit verification code was sent to ${email.trim()}.`);
      setStep('otp');
    } catch (err: any) {
      Alert.alert('Registration Failed', err?.message || 'Could not register.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (otp.trim().length < 6) {
      Alert.alert('OTP Required', 'Enter the 6-digit code sent to your email.');
      return;
    }
    setLoading(true);
    try {
      await mobileApi.verifyOtp(email.trim().toLowerCase(), otp.trim(), 'EMAIL_VERIFICATION');
      Alert.alert('Verified!', 'Your account is verified. Please sign in now.');
      navigation.navigate('Login');
    } catch (err: any) {
      Alert.alert('Verification Failed', err?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Stepper */}
      <View style={styles.stepper}>
        <View style={[styles.stepPill, { backgroundColor: COLORS.navy }]}>
          <Text style={styles.stepPillText}>1. Details</Text>
        </View>
        <View style={styles.stepLine} />
        <View style={[styles.stepPill, { backgroundColor: step === 'otp' ? COLORS.teal : COLORS.ivoryDeep }]}>
          <Text style={[styles.stepPillText, step !== 'otp' && { color: COLORS.muted }]}>2. Verify OTP</Text>
        </View>
      </View>

      <Text style={styles.title}>{step === 'form' ? 'Create Guest Account' : 'Verify Email OTP'}</Text>
      <Text style={styles.sub}>
        {step === 'form'
          ? 'Register to track hotel & wedding enquiries and access member offers.'
          : `Enter the 6-digit code emailed to ${email}`}
      </Text>

      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide }] }]}>
        {step === 'form' ? (
          <>
            <TextInput value={fullName} onChangeText={setFullName} placeholder="Full Name *" style={styles.input} />
            <TextInput value={email} onChangeText={setEmail} placeholder="Email Address *" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
            <TextInput value={phone} onChangeText={setPhone} placeholder="Mobile Number *" keyboardType="phone-pad" style={styles.input} />
            <TextInput value={password} onChangeText={setPassword} placeholder="Password (min 8 chars) *" secureTextEntry style={styles.input} />
            <View style={styles.checkRow}>
              <Text style={[styles.checkText, password.length >= 8 && { color: COLORS.success }]}>
                {password.length >= 8 ? '✓' : '○'} 8+ chars
              </Text>
              <Text style={[styles.checkText, /[A-Z]/.test(password) && { color: COLORS.success }]}>
                {/[A-Z]/.test(password) ? '✓' : '○'} Uppercase
              </Text>
              <Text style={[styles.checkText, /\d/.test(password) && { color: COLORS.success }]}>
                {/\d/.test(password) ? '✓' : '○'} Number
              </Text>
            </View>
            <TouchableOpacity onPress={handleRegister} disabled={loading} style={styles.btn}>
              <Text style={styles.btnText}>{loading ? 'Sending OTP...' : 'Continue & Verify Email →'}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              value={otp}
              onChangeText={setOtp}
              placeholder="Enter 6-digit OTP"
              keyboardType="number-pad"
              maxLength={6}
              style={[styles.input, { textAlign: 'center', fontSize: 22, letterSpacing: 8, fontWeight: '800' }]}
            />
            <TouchableOpacity onPress={handleVerify} disabled={loading} style={styles.btn}>
              <Text style={styles.btnText}>{loading ? 'Verifying...' : 'Verify & Complete'}</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity onPress={() => navigation.navigate('PartnerRegister')} style={{ marginTop: 8 }}>
          <Text style={styles.link}>Are you a hotel or venue owner? Register Business →</Text>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  scroll: { padding: 20, paddingTop: 20 },
  stepper: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  stepPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  stepPillText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.ivoryDeep, marginHorizontal: 8 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.navy },
  sub: { fontSize: 13, color: COLORS.muted, marginTop: 4, marginBottom: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: COLORS.ivoryDeep, gap: 10 },
  input: { backgroundColor: COLORS.ivory, borderWidth: 1, borderColor: COLORS.ivoryDeep, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: COLORS.text },
  checkRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 4 },
  checkText: { fontSize: 11, fontWeight: '700', color: COLORS.muted },
  btn: { backgroundColor: COLORS.navy, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  btnText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  link: { color: COLORS.teal, fontWeight: '700', fontSize: 12, textAlign: 'center' },
});
