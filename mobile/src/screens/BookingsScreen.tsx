import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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

function formatDate(d?: string | null): string {
  if (!d) return '—';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d).slice(0, 10);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getStatusStyle(status?: string) {
  const s = String(status || '').toUpperCase();
  if (s === 'CONFIRMED' || s === 'BOOKING_CONFIRMED' || s === 'COMPLETED' || s === 'CHECKED_OUT') {
    return { bg: COLORS.successBg, text: COLORS.success, icon: 'checkmark-circle' as const };
  }
  if (s === 'CANCELLED' || s === 'LOST') {
    return { bg: COLORS.dangerBg, text: COLORS.danger, icon: 'close-circle' as const };
  }
  return { bg: COLORS.royalBlueSoft, text: COLORS.royalBlue, icon: 'time-outline' as const };
}

export function BookingsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [tab, setTab] = useState<BookingFilter>('UPCOMING');
  const [bookings, setBookings] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);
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

    const roleUpper = (user.role || '').toUpperCase();
    const isAdmin =
      roleUpper === 'SUPER_ADMIN' ||
      roleUpper === 'ADMIN' ||
      roleUpper === 'OPERATIONS_MANAGER' ||
      roleUpper === 'SALES_EXECUTIVE';
    const isPartner = roleUpper === 'HOTEL_PARTNER' || roleUpper === 'BUSINESS_OWNER';

    try {
      const [bRes, eRes] = await Promise.all([
        isAdmin
          ? mobileApi.getAdminBookings().catch(() => ({ data: [] }))
          : mobileApi.getMyBookings().catch(() => ({ data: [] })),
        isAdmin
          ? mobileApi.getAdminEnquiries().catch(() => ({ data: [] }))
          : isPartner
            ? mobileApi.getPartnerEnquiries().catch(() => ({ data: [] }))
            : mobileApi.getMyEnquiries().catch(() => ({ data: [] })),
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
          Track your hotel reservations, room categories, payment status, and verified enquiries in one place.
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
          showsVerticalScrollIndicator={false}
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
          {/* Summary KPI Bar */}
          <View style={styles.kpiRow}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiVal}>{bookings.length}</Text>
              <Text style={styles.kpiLbl}>Bookings</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={[styles.kpiVal, { color: COLORS.royalBlue }]}>{enquiries.length}</Text>
              <Text style={styles.kpiLbl}>Enquiries</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={[styles.kpiVal, { color: COLORS.success }]}>
                {bookings.filter((b) => String(b.status).toUpperCase() === 'CONFIRMED').length}
              </Text>
              <Text style={styles.kpiLbl}>Confirmed</Text>
            </View>
          </View>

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
            filteredBookings.map((b) => {
              const badge = getStatusStyle(b.status);
              const code = b.bookingCode || b.bookingReference || String(b.id).slice(0, 10);
              return (
                <TouchableOpacity
                  key={b.id}
                  onPress={() => setSelectedBooking(b)}
                  activeOpacity={0.9}
                  style={styles.card}
                >
                  <View style={styles.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.codeLabel}>BOOKING ID: {code}</Text>
                      <Text style={styles.hotelName}>{b.hotel?.name || 'Hotel Stay'}</Text>
                      {b.hotel?.city ? (
                        <Text style={styles.locText}>
                          <Ionicons name="location" size={11} color={COLORS.royalBlue} /> {b.hotel.city}
                          {b.roomType?.name ? ` · ${b.roomType.name}` : ''}
                        </Text>
                      ) : null}
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.priceText}>{formatInr(b.totalAmount)}</Text>
                      <Text style={styles.subAmt}>
                        {b.nights ? `${b.nights}N` : ''}{b.roomsCount ? ` · ${b.roomsCount}R` : ''}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metaBar}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={13} color={COLORS.muted} />
                      <Text style={styles.metaText}>
                        {formatDate(b.checkInDate)} → {formatDate(b.checkOutDate)}
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="people-outline" size={13} color={COLORS.muted} />
                      <Text style={styles.metaText}>
                        {b.adults || 2} Adults{b.children ? `, ${b.children} Child` : ''}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.statusRow}>
                    <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                      <Ionicons name={badge.icon} size={13} color={badge.text} />
                      <Text style={[styles.statusText, { color: badge.text }]}>
                        {String(b.status || 'CONFIRMED').replace(/_/g, ' ')}
                      </Text>
                    </View>
                    <View style={styles.actionRow}>
                      <TouchableOpacity onPress={() => setSelectedBooking(b)} style={styles.detailBtn}>
                        <Text style={styles.detailBtnText}>Details</Text>
                      </TouchableOpacity>
                      {b.hotel?.slug ? (
                        <TouchableOpacity
                          onPress={() =>
                            navigation.navigate('HotelDetail', {
                              slug: b.hotel.slug,
                              name: b.hotel.name,
                            })
                          }
                          style={styles.hotelBtn}
                        >
                          <Text style={styles.hotelBtnText}>View Hotel</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}

          {/* Live Enquiries & Quotations */}
          {enquiries.length > 0 && (
            <View style={styles.enquirySection}>
              <Text style={styles.sectionTitle}>Enquiries &amp; Quotations ({enquiries.length})</Text>
              {enquiries.map((e) => {
                const badge = getStatusStyle(e.leadStatus || e.status);
                return (
                  <TouchableOpacity
                    key={e.id}
                    onPress={() => setSelectedEnquiry(e)}
                    activeOpacity={0.9}
                    style={styles.card}
                  >
                    <View style={styles.cardTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.codeLabel}>REF: {e.referenceCode}</Text>
                        <Text style={styles.hotelName}>
                          {e.hotel?.name || e.destinationText || 'Hospitality Enquiry'}
                        </Text>
                        <Text style={styles.locText}>
                          {formatDate(e.checkInDate)} → {formatDate(e.checkOutDate)} · {e.adults || 2} Guests ·{' '}
                          {e.roomsRequested || 1} Room(s)
                        </Text>
                      </View>
                      <View style={[styles.leadPill, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.leadPillText, { color: badge.text }]}>
                          {String(e.leadStatus || e.status || 'NEW').replace(/_/g, ' ')}
                        </Text>
                      </View>
                    </View>
                    {e.specialRequirements ? (
                      <Text style={styles.notesText} numberOfLines={2}>
                        Note: {e.specialRequirements}
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      {/* Booking Full Details Modal */}
      <Modal
        visible={Boolean(selectedBooking)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedBooking(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Booking Details</Text>
              <TouchableOpacity onPress={() => setSelectedBooking(null)}>
                <Ionicons name="close" size={22} color={COLORS.navy} />
              </TouchableOpacity>
            </View>
            {selectedBooking && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <Text style={styles.codeLabel}>
                  BOOKING ID: {selectedBooking.bookingCode || selectedBooking.id}
                </Text>
                <Text style={styles.modalHotel}>{selectedBooking.hotel?.name || 'Hotel Stay'}</Text>
                <Text style={styles.locText}>
                  {selectedBooking.hotel?.city || ''}
                  {selectedBooking.roomType?.name ? ` · ${selectedBooking.roomType.name}` : ''}
                </Text>

                <View style={styles.detailBox}>
                  {[
                    { label: 'Status', val: String(selectedBooking.status || '').replace(/_/g, ' ') },
                    { label: 'Check-In', val: formatDate(selectedBooking.checkInDate) },
                    { label: 'Check-Out', val: formatDate(selectedBooking.checkOutDate) },
                    { label: 'Stay Duration', val: `${selectedBooking.nights || 1} Night(s)` },
                    { label: 'Rooms', val: `${selectedBooking.roomsCount || 1} Room(s)` },
                    {
                      label: 'Guests',
                      val: `${selectedBooking.adults || 2} Adults, ${selectedBooking.children || 0} Children`,
                    },
                    { label: 'Room Subtotal', val: formatInr(selectedBooking.roomSubtotal) },
                    { label: 'Taxes (GST)', val: formatInr(selectedBooking.taxAmount) },
                    { label: 'Total Amount', val: formatInr(selectedBooking.totalAmount) },
                    { label: 'Advance Paid', val: formatInr(selectedBooking.advancePaid) },
                    { label: 'Balance Due', val: formatInr(selectedBooking.balanceAmount) },
                  ].map((row) => (
                    <View key={row.label} style={styles.detailRow}>
                      <Text style={styles.detailLbl}>{row.label}</Text>
                      <Text style={styles.detailVal}>{row.val}</Text>
                    </View>
                  ))}
                </View>

                {selectedBooking.specialRequests ? (
                  <Text style={styles.notesText}>Requests: {selectedBooking.specialRequests}</Text>
                ) : null}

                <TouchableOpacity onPress={() => setSelectedBooking(null)} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Enquiry Full Details Modal */}
      <Modal
        visible={Boolean(selectedEnquiry)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedEnquiry(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Enquiry Details</Text>
              <TouchableOpacity onPress={() => setSelectedEnquiry(null)}>
                <Ionicons name="close" size={22} color={COLORS.navy} />
              </TouchableOpacity>
            </View>
            {selectedEnquiry && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <Text style={styles.codeLabel}>REFERENCE: {selectedEnquiry.referenceCode}</Text>
                <Text style={styles.modalHotel}>
                  {selectedEnquiry.hotel?.name || selectedEnquiry.destinationText || 'Stay Enquiry'}
                </Text>

                <View style={styles.detailBox}>
                  {[
                    {
                      label: 'Status',
                      val: String(selectedEnquiry.leadStatus || selectedEnquiry.status || 'NEW').replace(/_/g, ' '),
                    },
                    { label: 'Type', val: String(selectedEnquiry.enquiryType || 'HOTEL').replace(/_/g, ' ') },
                    { label: 'Check-In', val: formatDate(selectedEnquiry.checkInDate) },
                    { label: 'Check-Out', val: formatDate(selectedEnquiry.checkOutDate) },
                    {
                      label: 'Guests & Rooms',
                      val: `${selectedEnquiry.adults || 2} Adults · ${selectedEnquiry.roomsRequested || 1} Room(s)`,
                    },
                    { label: 'Contact', val: selectedEnquiry.contactName || '—' },
                    { label: 'Email', val: selectedEnquiry.contactEmail || '—' },
                    { label: 'Phone', val: selectedEnquiry.contactPhone || '—' },
                  ].map((row) => (
                    <View key={row.label} style={styles.detailRow}>
                      <Text style={styles.detailLbl}>{row.label}</Text>
                      <Text style={styles.detailVal}>{row.val}</Text>
                    </View>
                  ))}
                </View>

                {selectedEnquiry.specialRequirements ? (
                  <Text style={styles.notesText}>Special Requirements: {selectedEnquiry.specialRequirements}</Text>
                ) : null}

                <TouchableOpacity onPress={() => setSelectedEnquiry(null)} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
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
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kpiVal: { fontSize: 18, fontWeight: '900', color: COLORS.navy },
  kpiLbl: { fontSize: 11, fontWeight: '700', color: COLORS.muted, marginTop: 1 },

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
    gap: 9,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  codeLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.royalBlue, letterSpacing: 0.7 },
  hotelName: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  locText: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  priceText: { fontSize: 15.5, fontWeight: '900', color: COLORS.navy },
  subAmt: { fontSize: 11, color: COLORS.muted, fontWeight: '600', marginTop: 1 },

  metaBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 11.5, fontWeight: '600', color: COLORS.navy },

  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: { fontSize: 11, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 7 },
  detailBtn: {
    borderWidth: 1,
    borderColor: COLORS.royalBlue,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  detailBtnText: { fontSize: 11.5, fontWeight: '700', color: COLORS.royalBlue },
  hotelBtn: {
    backgroundColor: COLORS.royalBlue,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  hotelBtnText: { fontSize: 11.5, fontWeight: '700', color: COLORS.white },

  enquirySection: { marginTop: 6, gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  leadPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  leadPillText: { fontSize: 10.5, fontWeight: '800' },
  notesText: { fontSize: 12, color: COLORS.muted, fontStyle: 'italic' },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  modalHotel: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  detailBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    marginVertical: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 6,
  },
  detailLbl: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  detailVal: { fontSize: 12.5, color: COLORS.navy, fontWeight: '800' },
});
