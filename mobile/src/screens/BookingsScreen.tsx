import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, formatInr } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { mobileApi } from '../services/api';

type BookingFilter = 'UPCOMING' | 'PAST' | 'CANCELLED';

export function BookingsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [tab, setTab] = useState<BookingFilter>('UPCOMING');
  const [bookings, setBookings] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) {
      setBookings([]);
      setEnquiries([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const [bRes, eRes] = await Promise.all([
        mobileApi.getMyBookings().catch(() => ({ data: [] })),
        mobileApi.getMyEnquiries().catch(() => ({ data: [] })),
      ]);
      setBookings(Array.isArray(bRes?.data) ? bRes.data : []);
      setEnquiries(Array.isArray(eRes?.data) ? eRes.data : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!user) {
    return (
      <View style={styles.centerBox}>
        <View style={styles.emptyIcon}>
          <Ionicons name="calendar-outline" size={38} color={COLORS.royalBlue} />
        </View>
        <Text style={styles.emptyTitle}>Sign In to View Bookings</Text>
        <Text style={styles.emptySub}>
          Track your upcoming hotel reservations, verified quotes, and stay history in one place.
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Sign In →</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const filteredBookings = bookings.filter((b) => {
    const st = String(b.status || '').toUpperCase();
    if (tab === 'CANCELLED') return st === 'CANCELLED';
    if (tab === 'PAST') return st === 'COMPLETED' || st === 'CHECKED_OUT';
    return st !== 'CANCELLED' && st !== 'COMPLETED' && st !== 'CHECKED_OUT';
  });

  return (
    <View style={styles.container}>
      {/* Pill Tabs */}
      <View style={styles.tabRow}>
        {(['UPCOMING', 'PAST', 'CANCELLED'] as const).map((t) => {
          const active = tab === t;
          return (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {t.charAt(0) + t.slice(1).toLowerCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.royalBlue} size="large" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadData();
              }}
              tintColor={COLORS.royalBlue}
            />
          }
        >
          {filteredBookings.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="bed-outline" size={34} color={COLORS.muted} />
              <Text style={styles.emptyCardTitle}>No {tab.toLowerCase()} bookings</Text>
              <Text style={styles.emptyCardSub}>
                Explore curated hotels &amp; resorts across Odisha and India to request a verified quote.
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Explore')} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Explore Stays →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredBookings.map((b) => (
              <View key={b.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.hotelName}>{b.hotel?.name || 'Hotel Stay'}</Text>
                    <Text style={styles.refText}>
                      Booking ID: {b.bookingReference || String(b.id).slice(0, 10)}
                    </Text>
                    {b.checkInDate ? (
                      <Text style={styles.dateText}>
                        {String(b.checkInDate).slice(0, 10)} → {String(b.checkOutDate || '').slice(0, 10)}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={styles.priceText}>{formatInr(b.totalAmount)}</Text>
                </View>

                <View style={styles.statusRow}>
                  <View style={styles.statusBadge}>
                    <Ionicons name="checkmark-circle" size={13} color={COLORS.success} />
                    <Text style={styles.statusText}>{b.status || 'Confirmed'}</Text>
                  </View>
                  {b.hotel?.slug ? (
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate('HotelDetail', {
                          slug: b.hotel.slug,
                          name: b.hotel.name,
                        })
                      }
                      style={styles.detailBtn}
                    >
                      <Text style={styles.detailBtnText}>View Hotel</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            ))
          )}

          {enquiries.length > 0 && (
            <View style={styles.enquirySection}>
              <Text style={styles.sectionTitle}>Recent Enquiries ({enquiries.length})</Text>
              {enquiries.slice(0, 6).map((e) => (
                <View key={e.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.hotelName}>{e.hotel?.name || e.destinationText || 'Stay Enquiry'}</Text>
                      <Text style={styles.refText}>Ref: {e.referenceCode}</Text>
                    </View>
                    <View style={styles.leadPill}>
                      <Text style={styles.leadPillText}>{e.leadStatus || e.status || 'NEW'}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FC' },
  centerBox: {
    flex: 1,
    backgroundColor: '#F4F7FC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 10,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.royalBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  emptySub: { fontSize: 13, color: COLORS.muted, textAlign: 'center', lineHeight: 19, marginBottom: 6 },
  primaryBtn: {
    backgroundColor: COLORS.royalBlue,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryBtnText: { color: COLORS.white, fontSize: 14, fontWeight: '800' },

  tabRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  tabPillActive: { backgroundColor: COLORS.royalBlue },
  tabText: { fontSize: 12.5, fontWeight: '700', color: COLORS.muted },
  tabTextActive: { color: COLORS.white },

  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyCardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  emptyCardSub: { fontSize: 12.5, color: COLORS.muted, textAlign: 'center', lineHeight: 18, marginBottom: 4 },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  hotelName: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  refText: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  dateText: { fontSize: 12, fontWeight: '600', color: COLORS.navy, marginTop: 3 },
  priceText: { fontSize: 15, fontWeight: '900', color: COLORS.royalBlue },

  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: { fontSize: 11, fontWeight: '800', color: COLORS.success },
  detailBtn: {
    borderWidth: 1,
    borderColor: COLORS.royalBlue,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  detailBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.royalBlue },

  enquirySection: { marginTop: 8, gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  leadPill: {
    backgroundColor: COLORS.royalBlueSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  leadPillText: { fontSize: 10.5, fontWeight: '800', color: COLORS.royalBlue },
});
