import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, formatInr } from '../theme/colors';
import { mobileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function PartnerDashboardScreen({ navigation }: any) {
  const { user, signOut } = useAuth();
  const [dashboard, setDashboard] = useState<any>(null);
  const [hotels, setHotels] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [d, h, e] = await Promise.all([
          mobileApi.getPartnerDashboard(),
          mobileApi.getPartnerHotels(),
          mobileApi.getPartnerEnquiries(),
        ]);
        setDashboard(d?.data || null);
        setHotels(h?.data || []);
        setEnquiries(e?.data || []);
      } catch {
        setDashboard(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <ActivityIndicator color={COLORS.teal} size="large" style={{ marginTop: 60 }} />;

  const partner = dashboard?.partner || {};

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <Text style={styles.eyebrow}>BUSINESS OWNER PORTAL</Text>
        <Text style={styles.bizName}>{partner.businessName || user?.fullName || 'Partner Account'}</Text>
        <Text style={styles.ownerText}>{user?.email}</Text>
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{partner.approvalStatus || 'PENDING'}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: 'rgba(20,184,166,0.25)' }]}>
            <Text style={styles.badgeText}>Commission: {partner.commissionRate ?? 12}%</Text>
          </View>
        </View>
      </View>

      {/* KPI Row */}
      <View style={styles.kpiRow}>
        <View style={styles.kpi}>
          <Text style={styles.kpiVal}>{hotels.length}</Text>
          <Text style={styles.kpiLbl}>Properties</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={styles.kpiVal}>{enquiries.length}</Text>
          <Text style={styles.kpiLbl}>Enquiries</Text>
        </View>
      </View>

      {/* Business Details */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Registered Business Info</Text>
        <Text style={styles.row}>Owner: {user?.fullName || '—'}</Text>
        <Text style={styles.row}>Type: {partner.businessType || '—'}</Text>
        <Text style={styles.row}>Phone: {partner.mobileNumber || user?.phone || '—'}</Text>
        <Text style={styles.row}>Location: {partner.city || '—'}, {partner.state || '—'} {partner.pinCode || ''}</Text>
        {partner.gstNumber ? <Text style={styles.row}>GST: {partner.gstNumber}</Text> : null}
        {partner.panNumber ? <Text style={styles.row}>PAN: {partner.panNumber}</Text> : null}
      </View>

      {/* Listed Properties */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>My Properties ({hotels.length})</Text>
        {hotels.length === 0 ? (
          <Text style={styles.muted}>No properties added yet. Use the web Partner Portal to launch the 10-step onboarding wizard.</Text>
        ) : (
          hotels.map((h) => (
            <TouchableOpacity
              key={h.id}
              onPress={() => navigation.navigate('HotelDetail', { slug: h.slug, name: h.name })}
              style={styles.propRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.propName}>{h.name}</Text>
                <Text style={styles.muted}>{h.city} · {h.approvalStatus}</Text>
              </View>
              <Text style={styles.price}>{formatInr(h.startingPrice)}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Quick Actions */}
      <TouchableOpacity
        onPress={() => navigation.navigate('MainTabs', { screen: 'Support', params: { desk: 'PARTNER' } })}
        style={styles.supportBtn}
      >
        <Ionicons name="headset-outline" size={18} color={COLORS.white} />
        <Text style={styles.supportText}>Contact Priority Partner Support</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={async () => {
          await signOut();
          navigation.navigate('MainTabs', { screen: 'Home' });
        }}
        style={styles.logoutBtn}
      >
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  headerCard: { backgroundColor: COLORS.navy, borderRadius: 16, padding: 18 },
  eyebrow: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  bizName: { color: COLORS.white, fontSize: 21, fontWeight: '800', marginTop: 4 },
  ownerText: { color: '#CBD5E1', fontSize: 12, marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  badge: { backgroundColor: 'rgba(214,183,122,0.25)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpi: { flex: 1, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.ivoryDeep },
  kpiVal: { fontSize: 26, fontWeight: '800', color: COLORS.navy },
  kpiLbl: { fontSize: 11, color: COLORS.muted, fontWeight: '600', marginTop: 2 },
  card: { backgroundColor: COLORS.white, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: COLORS.ivoryDeep, gap: 6 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 4 },
  row: { fontSize: 13, color: COLORS.text },
  muted: { fontSize: 12, color: COLORS.muted },
  propRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.ivory },
  propName: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  price: { fontSize: 13, fontWeight: '800', color: COLORS.teal },
  supportBtn: { flexDirection: 'row', gap: 8, backgroundColor: COLORS.teal, borderRadius: 12, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  supportText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  logoutBtn: { backgroundColor: COLORS.dangerBg, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 13 },
});
