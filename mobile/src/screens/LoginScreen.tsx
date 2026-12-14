import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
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

export function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slide, { toValue: 0, speed: 12, bounciness: 6, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.07, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ]),
    ).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Required', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await signIn(email, password);
      if (user.role === 'HOTEL_PARTNER') {
        navigation.navigate('PartnerDashboard');
      } else if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        navigation.navigate('AdminDashboard');
      } else {
        navigation.navigate('MainTabs', { screen: 'Account' });
      }
    } catch (err: any) {
      Alert.alert('Sign In Failed', err?.message || 'Check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <Animated.View style={[styles.header, { opacity: fade, transform: [{ translateY: slide }] }]}>
        <Animated.View style={[styles.emblem, { transform: [{ scale: pulse }] }]}>
          <Ionicons name="shield-checkmark" size={30} color={COLORS.gold} />
        </Animated.View>
        <Text style={styles.title}>Welcome to Hotel Travel Mitra</Text>
        <Text style={styles.sub}>Sign in as Guest, Business Owner, or Super Admin</Text>
        <View style={styles.roleRow}>
          {['Guest', 'Partner', 'Admin'].map((r) => (
            <View key={r} style={styles.rolePill}>
              <Text style={styles.rolePillText}>{r}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide }] }]}>
        <Text style={styles.label}>EMAIL ADDRESS</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />

        <Text style={styles.label}>PASSWORD</Text>
        <View style={styles.passRow}>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry={!showPass}
            style={[styles.input, { flex: 1, marginBottom: 0, borderWidth: 0 }]}
          />
          <TouchableOpacity onPress={() => setShowPass((v) => !v)} style={{ paddingHorizontal: 10 }}>
            <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleLogin} disabled={loading} style={styles.primaryBtn}>
          <Text style={styles.primaryText}>{loading ? 'Signing In...' : 'Sign In →'}</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.outlineBtn}>
          <Text style={styles.outlineText}>Create Guest Account</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('PartnerRegister')} style={[styles.outlineBtn, { borderColor: COLORS.teal }]}>
          <Text style={[styles.outlineText, { color: COLORS.teal }]}>Register as Hotel / Business Owner</Text>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  scroll: { padding: 20, paddingTop: 26, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 20, gap: 6 },
  emblem: { width: 64, height: 64, borderRadius: 20, backgroundColor: COLORS.navy, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.gold },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  sub: { fontSize: 12, color: COLORS.muted, textAlign: 'center' },
  roleRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  rolePill: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ivoryDeep, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  rolePillText: { fontSize: 10, fontWeight: '700', color: COLORS.teal },
  card: { backgroundColor: COLORS.white, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: COLORS.ivoryDeep, gap: 10 },
  label: { fontSize: 10, fontWeight: '800', color: COLORS.muted, letterSpacing: 1 },
  input: { backgroundColor: COLORS.ivory, borderWidth: 1, borderColor: COLORS.ivoryDeep, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: COLORS.text, marginBottom: 4 },
  passRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.ivory, borderWidth: 1, borderColor: COLORS.ivoryDeep, borderRadius: 10, marginBottom: 6 },
  primaryBtn: { backgroundColor: COLORS.navy, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  primaryText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  divider: { height: 1, backgroundColor: COLORS.ivoryDeep, marginVertical: 8 },
  outlineBtn: { borderWidth: 1, borderColor: COLORS.ivoryDeep, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  outlineText: { color: COLORS.navy, fontWeight: '700', fontSize: 13 },
});
