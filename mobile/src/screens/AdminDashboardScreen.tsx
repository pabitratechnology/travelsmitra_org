import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, formatInr } from '../theme/colors';
import { mobileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function AdminDashboardScreen({ navigation }: any) {
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState<any>({});
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [ov, enq, prt] = await Promise.all([
          mobileApi.getAdminOverview(),
          mobileApi.getAdminEnquiries(),
          mobileApi.getAdminPartners(),
        ]);
        setStats(ov?.data || {});
        setEnquiries(enq?.data || []);
        setPartners(prt?.data || []);
      } catch {
        setStats({});
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <ActivityIndicator color={COLORS.teal} size="large" style={{ marginTop: 60 }} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SUPER ADMIN COMMAND CENTER</Text>
        <Text style={styles.title}>{user?.fullName || 'Administrator'}</Text>
        <Text style={styles.sub}>{user?.email}</Text>
      </View>

      <View style={styles.grid}>
        {[
          ['Hotels', stats.totalHotels ?? 0],
          ['Partners', stats.totalPartners ?? 0],
          ['Customers', stats.totalCustomers ?? 0],
          ['Enquiries', stats.totalEnquiries ?? 0],
          ['Pending', stats.pendingApprovals ?? 0],
          ['Commission', formatInr(stats.commissionRevenue)],
        ].map(([label, val]) => (
          <View key={String(label)} style={styles.kpi}>
            <Text style={styles.kpiVal}>{String(val)}</Text>
            <Text style={styles.kpiLbl}>{String(label)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Business Partners ({partners.length})</Text>
        {partners.slice(0, 6).map((p) => (
          <View key={p.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{p.businessName}</Text>
              <Text style={styles.muted}>{p.city}, {p.state} · {p._count?.hotels ?? 0} properties</Text>
            </View>
            <Text style={styles.badge}>{p.approvalStatus}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Enquiries &amp; Support ({enquiries.length})</Text>
        {enquiries.slice(0, 8).map((e) => (
          <View key={e.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{e.referenceCode} · {e.contactName}</Text>
              <Text style={styles.muted}>{e.type} · {e.destinationText || '—'}</Text>
            </View>
            <Text style={styles.badge}>{e.leadStatus}</Text>
          </View>
        ))}
      </View>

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
  header: { backgroundColor: COLORS.navy, borderRadius: 16, padding: 18 },
  eyebrow: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginTop: 4 },
  sub: { color: '#CBD5E1', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpi: { width: '31.7%', backgroundColor: COLORS.white, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: COLORS.ivoryDeep },
  kpiVal: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  kpiLbl: { fontSize: 10, color: COLORS.muted, fontWeight: '600', marginTop: 2 },
  card: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: COLORS.ivoryDeep, gap: 6 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: COLORS.ivory, gap: 8 },
  rowTitle: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  muted: { fontSize: 11, color: COLORS.muted },
  badge: { fontSize: 10, fontWeight: '800', color: COLORS.teal },
  logoutBtn: { backgroundColor: COLORS.dangerBg, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 13 },
});
