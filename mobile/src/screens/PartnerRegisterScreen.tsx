import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { mobileApi } from '../services/api';

export function PartnerRegisterScreen({ navigation }: any) {
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Luxury Hotel / Resort');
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
  const [otp, setOtp] = useState('');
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

  const handleSubmit = async () => {
    if (!fullName.trim() || !businessName.trim() || !businessEmail.trim() || !mobileNumber.trim() || !city.trim() || !pinCode.trim() || password.length < 8) {
      Alert.alert('Missing Fields', 'Please complete all required (*) fields and password (8+ chars).');
      return;
    }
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
        confirmPassword: password,
        declaredTerms: true,
      });
      Alert.alert('OTP Sent', `Verification code emailed to ${businessEmail.trim()}.`);
      setStep('otp');
    } catch (err: any) {
      Alert.alert('Registration Failed', err?.message || 'Could not register partner.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    try {
      await mobileApi.verifyOtp(businessEmail.trim().toLowerCase(), otp.trim(), 'EMAIL_VERIFICATION');
      Alert.alert('Partner Email Verified!', 'Your business account is ready. Sign in to access the Partner Portal.');
      navigation.navigate('Login');
    } catch (err: any) {
      Alert.alert('Invalid OTP', err?.message || 'Check your code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <View style={styles.stepper}>
        <View style={[styles.stepPill, { backgroundColor: COLORS.navy }]}>
          <Text style={styles.stepPillText}>1. Business Info</Text>
        </View>
        <View style={styles.stepLine} />
        <View style={[styles.stepPill, { backgroundColor: step === 'otp' ? COLORS.teal : COLORS.ivoryDeep }]}>
          <Text style={[styles.stepPillText, step !== 'otp' && { color: COLORS.muted }]}>2. Verify Business Email</Text>
        </View>
      </View>

      <Text style={styles.eyebrow}>PARTNER ONBOARDING</Text>
      <Text style={styles.title}>{step === 'form' ? 'Register Hotel / Business' : 'Verify Business Email'}</Text>
      <Text style={styles.sub}>
        List your hotel, resort, or banquet hall on Hotel Travel Mitra and manage bookings &amp; enquiries directly.
      </Text>

      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide }] }]}>
        {step === 'form' ? (
          <>
            <TextInput value={fullName} onChangeText={setFullName} placeholder="Owner / Representative Name *" style={styles.input} />
            <TextInput value={businessName} onChangeText={setBusinessName} placeholder="Business / Property Name *" style={styles.input} />
            <TextInput value={businessType} onChangeText={setBusinessType} placeholder="Business Type (e.g. Resort, Hotel)" style={styles.input} />
            <TextInput value={businessEmail} onChangeText={setBusinessEmail} placeholder="Business Email *" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
            <TextInput value={mobileNumber} onChangeText={setMobileNumber} placeholder="Mobile Number *" keyboardType="phone-pad" style={styles.input} />
            <TextInput value={businessAddress} onChangeText={setBusinessAddress} placeholder="Street Address" style={styles.input} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput value={city} onChangeText={setCity} placeholder="City *" style={[styles.input, { flex: 1 }]} />
              <TextInput value={stateVal} onChangeText={setStateVal} placeholder="State *" style={[styles.input, { flex: 1 }]} />
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput value={pinCode} onChangeText={setPinCode} placeholder="PIN Code *" keyboardType="number-pad" style={[styles.input, { flex: 1 }]} />
              <TextInput value={gstNumber} onChangeText={setGstNumber} placeholder="GST (Optional)" autoCapitalize="characters" style={[styles.input, { flex: 1 }]} />
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput value={panNumber} onChangeText={setPanNumber} placeholder="PAN (Optional)" autoCapitalize="characters" style={[styles.input, { flex: 1 }]} />
              <TextInput value={website} onChangeText={setWebsite} placeholder="Website (Optional)" autoCapitalize="none" style={[styles.input, { flex: 1 }]} />
            </View>
            <TextInput value={password} onChangeText={setPassword} placeholder="Password (min 8 chars) *" secureTextEntry style={styles.input} />
            <TouchableOpacity onPress={handleSubmit} disabled={loading} style={styles.btn}>
              <Text style={styles.btnText}>{loading ? 'Submitting...' : 'Register & Send Email OTP →'}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              value={otp}
              onChangeText={setOtp}
              placeholder="6-Digit OTP"
              keyboardType="number-pad"
              maxLength={6}
              style={[styles.input, { textAlign: 'center', fontSize: 22, letterSpacing: 8, fontWeight: '800' }]}
            />
            <TouchableOpacity onPress={handleVerify} disabled={loading} style={styles.btn}>
              <Text style={styles.btnText}>{loading ? 'Verifying...' : 'Verify Business Email'}</Text>
            </TouchableOpacity>
          </>
        )}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  stepper: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  stepPill: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  stepPillText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.ivoryDeep, marginHorizontal: 8 },
  eyebrow: { fontSize: 10, fontWeight: '800', color: COLORS.teal, letterSpacing: 1.4 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 4, marginBottom: 14, lineHeight: 18 },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.ivoryDeep, gap: 9 },
  input: { backgroundColor: COLORS.ivory, borderWidth: 1, borderColor: COLORS.ivoryDeep, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: COLORS.text },
  btn: { backgroundColor: COLORS.teal, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  btnText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
});
