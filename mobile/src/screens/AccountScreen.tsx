import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, formatInr } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { mobileApi } from '../services/api';

type ActiveView = 'MENU' | 'BOOKINGS' | 'ENQUIRIES' | 'EDIT_PROFILE';

export function AccountScreen({ navigation }: any) {
  const { user, signOut, refreshUser } = useAuth();
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeView, setActiveView] = useState<ActiveView>('MENU');
  const [bookingTab, setBookingTab] = useState<'UPCOMING' | 'PAST' | 'CANCELLED'>('UPCOMING');
  const [aboutOpen, setAboutOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadAccountData = useCallback(async () => {
    if (!user) {
      setEnquiries([]);
      setBookings([]);
      return;
    }
    setFullName(user.fullName || '');
    setPhone(user.phone || '');
    const [eRes, bRes] = await Promise.all([
      mobileApi.getMyEnquiries().catch(() => ({ data: [] })),
      mobileApi.getMyBookings().catch(() => ({ data: [] })),
    ]);
    setEnquiries(eRes?.data || []);
    setBookings(bRes?.data || []);
    setRefreshing(false);
  }, [user]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      Alert.alert('Required', 'Full name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await mobileApi.updateProfile({ fullName: fullName.trim(), phone: phone.trim() });
      await refreshUser();
      setActiveView('MENU');
      Alert.alert('Saved', 'Your profile details have been updated.');
    } catch (err: any) {
      Alert.alert('Update Failed', err?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.loggedOutScroll}>
        <View style={styles.loggedOutTop}>
          <View style={styles.loggedOutAvatar}>
            <Ionicons name="person-outline" size={40} color={COLORS.royalBlue} />
          </View>
          <Text style={styles.loggedOutTitle}>Hotel Travel Mitra</Text>
          <Text style={styles.loggedOutSub}>
            Sign in to view your bookings, enquiries, saved stays, and profile preferences.
          </Text>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.primaryBlueBtn}>
          <Text style={styles.primaryBlueText}>Sign In with Email / OTP →</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.outlineBlueBtn}>
          <Text style={styles.outlineBlueText}>Create New Account</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('PartnerRegister')}
          style={[styles.outlineBlueBtn, { borderColor: '#CBD5E1' }]}
        >
          <Text style={[styles.outlineBlueText, { color: COLORS.navy }]}>Register Hotel / Property</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  const roleUpper = (user.role || '').toUpperCase();
  const isAdmin =
    roleUpper === 'SUPER_ADMIN' ||
    roleUpper === 'ADMIN' ||
    roleUpper === 'OPERATIONS_MANAGER' ||
    roleUpper === 'SALES_EXECUTIVE';

  const initials = (user.fullName || user.email || 'TM')
    .split(' ')
    .map((p: string) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const filteredBookings = bookings.filter((b) => {
    const st = String(b.status || '').toUpperCase();
    if (bookingTab === 'CANCELLED') return st === 'CANCELLED';
    if (bookingTab === 'PAST') return st === 'COMPLETED' || st === 'CHECKED_OUT';
    return st !== 'CANCELLED' && st !== 'COMPLETED' && st !== 'CHECKED_OUT';
  });

  const menuItems = [
    {
      label: `My Bookings${bookings.length > 0 ? ` (${bookings.length})` : ''}`,
      icon: 'calendar' as const,
      color: '#EF4444',
      onPress: () => setActiveView('BOOKINGS'),
    },
    {
      label: 'Wishlist',
      icon: 'heart' as const,
      color: '#F97316',
      onPress: () => navigation.navigate('Hotels'),
    },
    {
      label: `Reviews & Enquiries${enquiries.length > 0 ? ` (${enquiries.length})` : ''}`,
      icon: 'star' as const,
      color: '#F59E0B',
      onPress: () => setActiveView('ENQUIRIES'),
    },
    {
      label: 'Offers & Deals',
      icon: 'pricetag' as const,
      color: '#0F766E',
      onPress: () => navigation.navigate('Hotels'),
    },
    {
      label: 'Help & Support',
      icon: 'headset' as const,
      color: '#0B5ED7',
      onPress: () => navigation.navigate('Support'),
    },
    {
      label: 'About Travel Mitra',
      icon: 'information-circle' as const,
      color: '#0B5ED7',
      onPress: () => setAboutOpen(true),
    },
    {
      label: 'Logout',
      icon: 'log-out-outline' as const,
      color: '#EF4444',
      onPress: () => signOut(),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            refreshUser();
            loadAccountData();
          }}
          tintColor={COLORS.royalBlue}
        />
      }
    >
      {/* Clean Profile Header Row */}
      <View style={styles.profileHeader}>
        {user.avatarUrl ? (
          <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
        ) : (
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        )}

        <View style={styles.profileTextCol}>
          <Text style={styles.profileName} numberOfLines={1}>
            {user.fullName || 'Traveler'}
          </Text>
          <Text style={styles.profileEmail} numberOfLines={1}>
            {user.email}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setActiveView((v) => (v === 'EDIT_PROFILE' ? 'MENU' : 'EDIT_PROFILE'))}
          style={styles.editIconBtn}
          accessibilityLabel="Edit profile"
        >
          <Ionicons name="create-outline" size={20} color={COLORS.royalBlue} />
        </TouchableOpacity>
      </View>

      {/* Role Portal Quick Access (when applicable) */}
      {roleUpper === 'HOTEL_PARTNER' && (
        <TouchableOpacity onPress={() => navigation.navigate('PartnerDashboard')} style={styles.portalPillBtn}>
          <Ionicons name="business-outline" size={17} color={COLORS.white} />
          <Text style={styles.portalPillText}>Open Partner Portal →</Text>
        </TouchableOpacity>
      )}
      {isAdmin && (
        <TouchableOpacity
          onPress={() => navigation.navigate('AdminDashboard')}
          style={[styles.portalPillBtn, { backgroundColor: COLORS.navy }]}
        >
          <Ionicons name="shield-checkmark-outline" size={17} color="#FBBF24" />
          <Text style={styles.portalPillText}>Open Admin Command Center →</Text>
        </TouchableOpacity>
      )}

      {/* Vibrant Royal Blue My Account Banner */}
      <TouchableOpacity
        onPress={() => setActiveView((v) => (v === 'EDIT_PROFILE' ? 'MENU' : 'EDIT_PROFILE'))}
        activeOpacity={0.9}
        style={styles.myAccountBanner}
      >
        <View style={styles.bannerGlow} />
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>My Account</Text>
          <Text style={styles.bannerSub}>Manage your profile &amp; preferences</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.85)" />
      </TouchableOpacity>

      {/* Sub-view Back Header when inside Bookings / Enquiries / Edit Profile */}
      {activeView !== 'MENU' && (
        <TouchableOpacity onPress={() => setActiveView('MENU')} style={styles.backToMenuRow}>
          <Ionicons name="arrow-back" size={16} color={COLORS.royalBlue} />
          <Text style={styles.backToMenuText}>Back to Profile Menu</Text>
        </TouchableOpacity>
      )}

      {/* Main Clean Menu List */}
      {activeView === 'MENU' && (
        <View style={styles.menuList}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.label}
              onPress={item.onPress}
              activeOpacity={0.7}
              style={styles.menuRow}
            >
              <View style={styles.menuIconBox}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Edit Profile Panel */}
      {activeView === 'EDIT_PROFILE' && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Personal Details</Text>
          <Text style={styles.fieldLbl}>Full Name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full Name"
            style={styles.input}
          />
          <Text style={styles.fieldLbl}>Mobile Number</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+91 98XXXXXXXX"
            keyboardType="phone-pad"
            style={styles.input}
          />
          <TouchableOpacity onPress={handleSaveProfile} disabled={saving} style={styles.primaryBlueBtn}>
            <Text style={styles.primaryBlueText}>{saving ? 'Saving...' : 'Save Profile Changes'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* My Bookings Panel (Upcoming / Past / Cancelled) */}
      {activeView === 'BOOKINGS' && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>My Bookings</Text>
          <View style={styles.bookingTabRow}>
            {(['UPCOMING', 'PAST', 'CANCELLED'] as const).map((t) => {
              const active = bookingTab === t;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setBookingTab(t)}
                  style={[styles.bookingTabPill, active && styles.bookingTabPillActive]}
                >
                  <Text style={[styles.bookingTabText, active && styles.bookingTabTextActive]}>
                    {t.charAt(0) + t.slice(1).toLowerCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filteredBookings.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="calendar-outline" size={32} color="#94A3B8" />
              <Text style={styles.emptyText}>No {bookingTab.toLowerCase()} bookings found.</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Hotels')} style={styles.exploreBtn}>
                <Text style={styles.exploreBtnText}>Explore Stays</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredBookings.map((b) => (
              <View key={b.id} style={styles.bookingCard}>
                <View style={styles.bookingTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bookingHotel}>{b.hotel?.name || 'Hotel Stay'}</Text>
                    <Text style={styles.bookingRef}>
                      Booking ID: {b.bookingReference || b.id?.slice(0, 10)}
                    </Text>
                    {b.checkInDate ? (
                      <Text style={styles.bookingDates}>
                        {String(b.checkInDate).slice(0, 10)} → {String(b.checkOutDate || '').slice(0, 10)}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={styles.bookingPrice}>{formatInr(b.totalAmount)}</Text>
                </View>
                <View style={styles.confirmedBadge}>
                  <Ionicons name="checkmark-circle" size={13} color={COLORS.success} />
                  <Text style={styles.confirmedText}>{b.status || 'Confirmed'}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* Enquiries & Quotes Panel */}
      {activeView === 'ENQUIRIES' && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>My Enquiries &amp; Quotes</Text>
          {enquiries.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="document-text-outline" size={32} color="#94A3B8" />
              <Text style={styles.emptyText}>No enquiries submitted yet.</Text>
            </View>
          ) : (
            enquiries.map((e) => (
              <View key={e.id} style={styles.bookingCard}>
                <Text style={styles.bookingHotel}>{e.hotel?.name || e.destinationText || 'Stay Enquiry'}</Text>
                <Text style={styles.bookingRef}>Ref: {e.referenceCode}</Text>
                <Text style={styles.bookingDates}>
                  Status: {e.leadStatus || e.status} · {e.adults || 2} Guests
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      {/* About Travel Mitra Modal */}
      <Modal visible={aboutOpen} transparent animationType="fade" onRequestClose={() => setAboutOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>About Hotel Travel Mitra</Text>
            <Text style={styles.modalDesc}>
              Your trusted hotel &amp; destination wedding concierge across Odisha &amp; India. Verified stays, transparent quotations, and 24×7 support.
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL('tel:+918926256472')} style={styles.contactChip}>
              <Ionicons name="call-outline" size={16} color={COLORS.royalBlue} />
              <Text style={styles.contactText}>+91 89262 56472 / +91 83390 15475</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Linking.openURL('mailto:hoteltravelmitra@gmail.com')}
              style={styles.contactChip}
            >
              <Ionicons name="mail-outline" size={16} color={COLORS.royalBlue} />
              <Text style={styles.contactText}>hoteltravelmitra@gmail.com</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setAboutOpen(false)} style={styles.primaryBlueBtn}>
              <Text style={styles.primaryBlueText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 18, paddingBottom: 34, gap: 14 },

  loggedOutScroll: { padding: 22, paddingTop: 42, gap: 12 },
  loggedOutTop: { alignItems: 'center', marginBottom: 12 },
  loggedOutAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.royalBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  loggedOutTitle: { fontSize: 22, fontWeight: '800', color: COLORS.navy },
  loggedOutSub: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 4, lineHeight: 19 },

  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 4,
  },
  avatarImg: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  avatarCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.royalBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#DBEAFE',
  },
  avatarInitials: { fontSize: 22, fontWeight: '900', color: COLORS.royalBlue },
  profileTextCol: { flex: 1, gap: 2 },
  profileName: { fontSize: 19, fontWeight: '800', color: COLORS.navy },
  profileEmail: { fontSize: 13, fontWeight: '600', color: COLORS.royalBlue },
  editIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  portalPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.royalBlue,
    borderRadius: 12,
    paddingVertical: 11,
  },
  portalPillText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },

  myAccountBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.royalBlue,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: COLORS.royalBlue,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  bannerGlow: {
    position: 'absolute',
    right: -24,
    top: -24,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  bannerTitle: { color: COLORS.white, fontSize: 17, fontWeight: '800' },
  bannerSub: { color: 'rgba(255,255,255,0.88)', fontSize: 12, marginTop: 2 },

  menuList: { marginTop: 2 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    gap: 14,
  },
  menuIconBox: { width: 28, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15.5, fontWeight: '600', color: COLORS.navy },

  backToMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  backToMenuText: { fontSize: 13, fontWeight: '800', color: COLORS.royalBlue },

  sectionCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  fieldLbl: { fontSize: 11, fontWeight: '700', color: COLORS.muted },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.navy,
  },

  bookingTabRow: { flexDirection: 'row', gap: 8 },
  bookingTabPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  bookingTabPillActive: { backgroundColor: COLORS.royalBlue, borderColor: COLORS.royalBlue },
  bookingTabText: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  bookingTabTextActive: { color: COLORS.white },

  bookingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    padding: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  bookingTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  bookingHotel: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  bookingRef: { fontSize: 11.5, color: COLORS.muted, marginTop: 2 },
  bookingDates: { fontSize: 12, color: COLORS.navy, fontWeight: '600', marginTop: 2 },
  bookingPrice: { fontSize: 14, fontWeight: '800', color: COLORS.royalBlue },
  confirmedBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  confirmedText: { fontSize: 11, fontWeight: '800', color: COLORS.success },

  emptyBox: { alignItems: 'center', paddingVertical: 20, gap: 8 },
  emptyText: { fontSize: 13, color: COLORS.muted },
  exploreBtn: {
    backgroundColor: COLORS.royalBlue,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  exploreBtnText: { color: COLORS.white, fontSize: 12.5, fontWeight: '800' },

  primaryBlueBtn: {
    backgroundColor: COLORS.royalBlue,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBlueText: { color: COLORS.white, fontSize: 14, fontWeight: '800' },
  outlineBlueBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.royalBlue,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  outlineBlueText: { color: COLORS.royalBlue, fontSize: 14, fontWeight: '800' },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    gap: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  modalDesc: { fontSize: 13, color: COLORS.muted, lineHeight: 19 },
  contactChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 10,
  },
  contactText: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
});
