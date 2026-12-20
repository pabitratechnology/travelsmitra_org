import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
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

export function AccountScreen({ navigation }: any) {
  const { user, signOut, refreshUser } = useAuth();
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sectionTab, setSectionTab] = useState<'ALL' | 'BOOKINGS' | 'ENQUIRIES' | 'PROFILE'>('ALL');

  const loadAccountData = useCallback(async () => {
    if (!user) {
      setEnquiries([]);
      setBookings([]);
      setTickets([]);
      return;
    }
    setFullName(user.fullName || '');
    setPhone(user.phone || '');
    const [eRes, bRes, tRes] = await Promise.all([
      mobileApi.getMyEnquiries().catch(() => ({ data: [] })),
      mobileApi.getMyBookings().catch(() => ({ data: [] })),
      mobileApi.getMySupportTickets().catch(() => ({ data: [] })),
    ]);
    setEnquiries(eRes?.data || []);
    setBookings(bRes?.data || []);
    setTickets(tRes?.data || []);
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
      setEditing(false);
      Alert.alert('Saved', 'Your profile details have been updated.');
    } catch (err: any) {
      Alert.alert('Update Failed', err?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingTop: 34, gap: 12 }}>
        <View style={{ alignItems: 'center', marginBottom: 10 }}>
          <Ionicons name="person-circle-outline" size={72} color={COLORS.navy} />
          <Text style={styles.title}>Hotel Travel Mitra Account</Text>
          <Text style={styles.sub}>
            Sign in to access your Guest Dashboard, Genius Level 1 rewards, bookings, enquiries, or Partner / Admin portals.
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.primaryBtn}>
          <Text style={styles.primaryText}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.outlineBtn}>
          <Text style={styles.outlineText}>Create Guest Account</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('PartnerRegister')}
          style={[styles.outlineBtn, { borderColor: COLORS.teal }]}
        >
          <Text style={[styles.outlineText, { color: COLORS.teal }]}>Register as Hotel / Business Owner</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  const isAdmin =
    user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' || user.role === 'OPERATIONS_MANAGER';
  const remainingForLevel2 = Math.max(0, 5 - bookings.length);
  const progressPct = Math.min(100, Math.round((bookings.length / 5) * 100));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 14, paddingBottom: 42, gap: 12 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            refreshUser();
            loadAccountData();
          }}
          tintColor={COLORS.teal}
        />
      }
    >
      {/* Profile Hero Header */}
      <View style={styles.profileCard}>
        {user.avatarUrl ? (
          <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user.fullName || 'TM').slice(0, 2).toUpperCase()}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Hi, {user.fullName?.split(' ')[0] || 'Traveler'}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.rolePill}>
              <Text style={styles.roleText}>{user.role.replace(/_/g, ' ')}</Text>
            </View>
            {user.isEmailVerified && (
              <View style={styles.verifiedPill}>
                <Text style={styles.verifiedText}>Verified ✓</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Role Dashboards */}
      {user.role === 'HOTEL_PARTNER' && (
        <TouchableOpacity onPress={() => navigation.navigate('PartnerDashboard')} style={styles.partnerBtn}>
          <Ionicons name="business-outline" size={18} color={COLORS.white} />
          <Text style={styles.partnerBtnText}>Open Business Owner Portal →</Text>
        </TouchableOpacity>
      )}
      {isAdmin && (
        <TouchableOpacity
          onPress={() => navigation.navigate('AdminDashboard')}
          style={[styles.partnerBtn, { backgroundColor: COLORS.navy }]}
        >
          <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.gold} />
          <Text style={styles.partnerBtnText}>Open Admin Command Center →</Text>
        </TouchableOpacity>
      )}

      {/* Genius Level 1 Loyalty & Progress Card */}
      <View style={styles.geniusCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.geniusEyebrow}>GENIUS REWARDS · LEVEL 1</Text>
            <Text style={styles.geniusTitle}>You have 3 Genius rewards</Text>
          </View>
          <View style={styles.geniusPill}>
            <Text style={styles.geniusPillText}>LEVEL 1</Text>
          </View>
        </View>
        <View style={styles.perksRow}>
          {['10% off stays', '10% off venues', 'Price alerts'].map((perk) => (
            <View key={perk} style={styles.perkChip}>
              <Ionicons name="checkmark-circle" size={12} color={COLORS.gold} />
              <Text style={styles.perkText}>{perk}</Text>
            </View>
          ))}
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>
        <Text style={styles.geniusSub}>
          {remainingForLevel2 === 0
            ? 'Level 2 Unlocked! Enjoy 10–15% off stays & priority room upgrades.'
            : `You're ${remainingForLevel2} bookings away from Genius Level 2 (10–15% off + free breakfast).`}
        </Text>
      </View>

      {/* Credits & KPI Summary Grid */}
      <View style={styles.kpiRow}>
        <View style={styles.kpi}>
          <Text style={styles.kpiVal}>{bookings.length}</Text>
          <Text style={styles.kpiLbl}>Bookings</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={styles.kpiVal}>{enquiries.length}</Text>
          <Text style={styles.kpiLbl}>Enquiries</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={styles.kpiVal}>{tickets.length}</Text>
          <Text style={styles.kpiLbl}>Tickets</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={[styles.kpiVal, { color: COLORS.teal }]}>₹0</Text>
          <Text style={styles.kpiLbl}>Wallet</Text>
        </View>
      </View>

      {/* Royal Blue My Account Banner & Quick Menu */}
      <TouchableOpacity
        onPress={() => {
          setSectionTab('PROFILE');
          setEditing(true);
        }}
        activeOpacity={0.9}
        style={styles.myAccountBanner}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.myAccountTitle}>My Account</Text>
          <Text style={styles.myAccountSub}>Manage your profile &amp; preferences</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
      </TouchableOpacity>

      <View style={styles.menuCard}>
        {[
          {
            label: 'My Bookings',
            icon: 'calendar-outline' as const,
            color: '#DC2626',
            bg: '#FEE2E2',
            onPress: () => setSectionTab('BOOKINGS'),
          },
          {
            label: 'My Enquiries & Quotes',
            icon: 'document-text-outline' as const,
            color: '#D97706',
            bg: '#FEF3C7',
            onPress: () => setSectionTab('ENQUIRIES'),
          },
          {
            label: 'Explore Hotels & Stays',
            icon: 'bed-outline' as const,
            color: COLORS.royalBlue,
            bg: COLORS.royalBlueSoft,
            onPress: () => navigation.navigate('Hotels'),
          },
          {
            label: 'Help & Support',
            icon: 'headset-outline' as const,
            color: '#059669',
            bg: '#ECFDF5',
            onPress: () => navigation.navigate('Support'),
          },
        ].map((item, idx, arr) => (
          <TouchableOpacity
            key={item.label}
            onPress={item.onPress}
            style={[styles.menuRow, idx < arr.length - 1 && styles.menuRowBorder]}
          >
            <View style={[styles.menuIconWrap, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={17} color={item.color} />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={17} color={COLORS.muted} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Dashboard Section Filter Tabs */}
      <View style={styles.segRow}>
        {[
          { id: 'ALL' as const, label: 'All Dashboard' },
          { id: 'BOOKINGS' as const, label: `Bookings (${bookings.length})` },
          { id: 'ENQUIRIES' as const, label: `Enquiries (${enquiries.length})` },
          { id: 'PROFILE' as const, label: 'Profile' },
        ].map((t) => {
          const active = sectionTab === t.id;
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => setSectionTab(t.id)}
              style={[styles.segBtn, active && styles.segBtnActive]}
            >
              <Text style={[styles.segText, active && styles.segTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Personal Details & Security */}
      {(sectionTab === 'ALL' || sectionTab === 'PROFILE') && (
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Manage Account · Personal Details</Text>
            <TouchableOpacity onPress={() => setEditing((v) => !v)}>
              <Text style={styles.editLink}>{editing ? 'Cancel' : 'Edit Profile'}</Text>
            </TouchableOpacity>
          </View>
          {editing ? (
            <View style={{ gap: 8, marginTop: 4 }}>
              <Text style={styles.fieldLbl}>Full Name</Text>
              <TextInput value={fullName} onChangeText={setFullName} placeholder="Full Name" style={styles.input} />
              <Text style={styles.fieldLbl}>Mobile Number</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Mobile Number"
                keyboardType="phone-pad"
                style={styles.input}
              />
              <TouchableOpacity onPress={handleSaveProfile} disabled={saving} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ gap: 6, marginTop: 4 }}>
              <View style={styles.infoLine}>
                <Text style={styles.infoKey}>Full Name</Text>
                <Text style={styles.infoVal}>{user.fullName}</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoKey}>Email</Text>
                <Text style={styles.infoVal}>{user.email}</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoKey}>Mobile</Text>
                <Text style={styles.infoVal}>{user.phone || 'Not added yet'}</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoKey}>Account Role</Text>
                <Text style={styles.infoVal}>{user.role.replace(/_/g, ' ')}</Text>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Trips & Bookings */}
      {(sectionTab === 'ALL' || sectionTab === 'BOOKINGS') && (
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Trips &amp; Bookings ({bookings.length})</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Hotels')}>
              <Text style={styles.editLink}>Book Stay →</Text>
            </TouchableOpacity>
          </View>
          {bookings.length === 0 ? (
            <Text style={styles.muted}>No confirmed bookings yet. Submit a free enquiry on any property to begin.</Text>
          ) : (
            bookings.map((b) => (
              <View key={b.id} style={styles.enqRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.enqRef}>{b.bookingCode}</Text>
                  <Text style={styles.enqHotel}>{b.hotel?.name || 'Stay Reservation'}</Text>
                  {b.checkInDate && (
                    <Text style={styles.muted}>
                      {String(b.checkInDate).slice(0, 10)} → {String(b.checkOutDate || '').slice(0, 10)}
                    </Text>
                  )}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.enqMeta}>{b.status}</Text>
                  <Text style={styles.amountText}>{formatInr(b.totalAmount)}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* My Enquiries */}
      {(sectionTab === 'ALL' || sectionTab === 'ENQUIRIES') && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My Enquiries ({enquiries.length})</Text>
          {enquiries.length === 0 ? (
            <Text style={styles.muted}>No enquiries submitted yet.</Text>
          ) : (
            enquiries.map((e) => (
              <View key={e.id} style={styles.enqRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.enqRef}>{e.referenceCode}</Text>
                  <Text style={styles.enqHotel}>{e.hotel?.name || e.destinationText || 'Property Enquiry'}</Text>
                </View>
                <Text style={styles.enqMeta}>{e.leadStatus}</Text>
              </View>
            ))
          )}
        </View>
      )}

      {/* Support Tickets & Quick Actions */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Help &amp; Support Tickets ({tickets.length})</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Support')}>
            <Text style={styles.editLink}>New Ticket →</Text>
          </TouchableOpacity>
        </View>
        {tickets.length === 0 ? (
          <Text style={styles.muted}>No open support tickets.</Text>
        ) : (
          tickets.slice(0, 4).map((t) => (
            <View key={t.id} style={styles.enqRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.enqRef}>{t.referenceCode}</Text>
                <Text style={styles.muted} numberOfLines={1}>{t.subject}</Text>
              </View>
              <Text style={styles.enqMeta}>{t.leadStatus || t.status}</Text>
            </View>
          ))
        )}
      </View>

      {user.role === 'CUSTOMER' && (
        <TouchableOpacity
          onPress={() => navigation.navigate('PartnerRegister')}
          style={[styles.supportBtn, { borderColor: COLORS.teal }]}
        >
          <Ionicons name="business-outline" size={17} color={COLORS.teal} />
          <Text style={[styles.supportBtnText, { color: COLORS.teal }]}>List Your Property as Partner</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => signOut()} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  myAccountBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.royalBlue,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  myAccountTitle: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  myAccountSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.navy },
  container: { flex: 1, backgroundColor: '#F4F7FA' },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.navy, marginTop: 8 },
  sub: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 4, lineHeight: 19 },
  primaryBtn: { backgroundColor: COLORS.navy, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  outlineBtn: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  outlineText: { color: COLORS.navy, fontWeight: '700', fontSize: 13 },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.navy, borderRadius: 16, padding: 16 },
  avatarImg: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: COLORS.gold },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.navy, fontWeight: '900', fontSize: 19 },
  greeting: { color: COLORS.white, fontSize: 18, fontWeight: '900' },
  email: { color: '#CBD5E1', fontSize: 12, marginTop: 1 },
  badgeRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
  rolePill: { backgroundColor: 'rgba(214,183,122,0.25)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  roleText: { color: COLORS.gold, fontSize: 10, fontWeight: '800' },
  verifiedPill: { backgroundColor: 'rgba(16,185,129,0.2)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  verifiedText: { color: '#6EE7B7', fontSize: 10, fontWeight: '800' },
  partnerBtn: { flexDirection: 'row', gap: 8, backgroundColor: COLORS.teal, borderRadius: 12, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  partnerBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  geniusCard: { backgroundColor: '#173E35', borderRadius: 16, padding: 14, gap: 8, borderWidth: 1, borderColor: 'rgba(198,161,91,0.4)' },
  geniusEyebrow: { color: COLORS.gold, fontSize: 9.5, fontWeight: '800', letterSpacing: 1.2 },
  geniusTitle: { color: COLORS.white, fontSize: 16, fontWeight: '900', marginTop: 1 },
  geniusPill: { backgroundColor: COLORS.gold, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  geniusPillText: { color: COLORS.navy, fontSize: 9.5, fontWeight: '900' },
  perksRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  perkChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  perkText: { color: COLORS.white, fontSize: 10.5, fontWeight: '700' },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.gold, borderRadius: 3 },
  geniusSub: { color: '#D1FAE5', fontSize: 11, lineHeight: 16 },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpi: { flex: 1, backgroundColor: COLORS.white, borderRadius: 13, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  kpiVal: { fontSize: 19, fontWeight: '900', color: COLORS.navy },
  kpiLbl: { fontSize: 10.5, color: COLORS.muted, fontWeight: '700', marginTop: 1 },
  segRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  segBtn: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  segBtnActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  segText: { fontSize: 11.5, fontWeight: '800', color: COLORS.navy },
  segTextActive: { color: COLORS.white },
  card: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#E2E8F0', gap: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 14.5, fontWeight: '900', color: COLORS.navy },
  editLink: { fontSize: 12, fontWeight: '800', color: COLORS.teal },
  fieldLbl: { fontSize: 11, fontWeight: '800', color: COLORS.navy },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13, color: COLORS.text },
  saveBtn: { backgroundColor: COLORS.teal, borderRadius: 10, paddingVertical: 11, alignItems: 'center', marginTop: 2 },
  saveBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  infoLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  infoKey: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  infoVal: { fontSize: 12.5, fontWeight: '800', color: COLORS.navy },
  muted: { fontSize: 12, color: COLORS.muted },
  enqRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', gap: 8 },
  enqRef: { fontSize: 12, fontWeight: '900', color: COLORS.navy },
  enqHotel: { fontSize: 12.5, fontWeight: '700', color: COLORS.text, marginTop: 1 },
  enqMeta: { fontSize: 11, fontWeight: '800', color: COLORS.teal },
  amountText: { fontSize: 12.5, fontWeight: '900', color: COLORS.navy, marginTop: 2 },
  supportBtn: { flexDirection: 'row', gap: 8, backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, paddingVertical: 13, alignItems: 'center', justifyContent: 'center' },
  supportBtnText: { color: COLORS.navy, fontWeight: '800', fontSize: 13 },
  logoutBtn: { backgroundColor: COLORS.dangerBg, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 13 },
});
