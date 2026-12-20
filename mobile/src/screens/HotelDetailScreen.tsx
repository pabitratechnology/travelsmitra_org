import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, formatInr } from '../theme/colors';
import { mobileApi } from '../services/api';
import { getHotelImageSource, resolveMediaUrl } from '../utils/media';
import { useAuth } from '../context/AuthContext';

export function HotelDetailScreen({ route }: any) {
  const { slug } = route.params;
  const { user } = useAuth();
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [aboutExpanded, setAboutExpanded] = useState(false);

  const defaultIn = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const defaultOut = new Date(Date.now() + 9 * 86400000).toISOString().split('T')[0];

  const [enquiryPurpose, setEnquiryPurpose] = useState<'STAY' | 'WEDDING' | 'CORPORATE'>('STAY');
  const [checkInDate, setCheckInDate] = useState(defaultIn);
  const [checkOutDate, setCheckOutDate] = useState(defaultOut);
  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [guests, setGuests] = useState('2');
  const [rooms, setRooms] = useState('1');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [acceptedRef, setAcceptedRef] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await mobileApi.getHotelBySlug(slug);
        setHotel(res?.data || null);
      } catch {
        setHotel(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  const sendEnquiry = async () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Missing Details', 'Please fill your name, email, and mobile number.');
      return;
    }
    setSending(true);
    try {
      const purposePrefix =
        enquiryPurpose === 'WEDDING'
          ? '[Wedding / Event Enquiry] '
          : enquiryPurpose === 'CORPORATE'
            ? '[Corporate / MICE Group] '
            : '';
      const res = await mobileApi.submitHotelEnquiry({
        hotelId: hotel.id,
        destinationText: hotel.city,
        checkInDate: checkInDate.trim() || defaultIn,
        checkOutDate: checkOutDate.trim() || defaultOut,
        adults: parseInt(guests, 10) || 2,
        roomsRequested: parseInt(rooms, 10) || 1,
        contactName: name.trim(),
        contactEmail: email.trim(),
        contactPhone: phone.trim(),
        specialRequirements: `${purposePrefix}${notes.trim()}`.trim() || undefined,
      });
      setAcceptedRef(res?.data?.referenceCode || 'TM-ENQ');
      setNotes('');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not submit enquiry.');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <ActivityIndicator color={COLORS.teal} size="large" style={{ marginTop: 60 }} />;
  if (!hotel) return <Text style={{ textAlign: 'center', marginTop: 60, color: COLORS.muted }}>Hotel not found.</Text>;

  const gallerySources =
    Array.isArray(hotel.images) && hotel.images.length > 0
      ? hotel.images
          .map((img: any) => resolveMediaUrl(img.url))
          .filter(Boolean)
          .map((uri: string) => ({ uri }))
      : [getHotelImageSource(hotel)];

  const activeImg = gallerySources[activePhotoIdx] || getHotelImageSource(hotel);
  const rating = hotel.verifiedRating ? Number(hotel.verifiedRating).toFixed(1) : `${hotel.starRating || 4}.5`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 44 }}>
      {/* Hero Gallery */}
      <View style={styles.heroWrap}>
        <Image source={activeImg} style={styles.heroImg} />
        <View style={styles.heroBadges}>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>{rating} ★</Text>
          </View>
          {hotel.hasWeddingFacilities && (
            <View style={styles.featureBadge}>
              <Text style={styles.featureBadgeText}>Wedding Ready</Text>
            </View>
          )}
          {hotel.hasBanquetFacilities && (
            <View style={styles.featureBadge}>
              <Text style={styles.featureBadgeText}>Banquet Hall</Text>
            </View>
          )}
        </View>
      </View>

      {/* Multi-angle Thumbnail Strip */}
      {gallerySources.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
          {gallerySources.map((src: any, idx: number) => (
            <TouchableOpacity
              key={idx}
              onPress={() => setActivePhotoIdx(idx)}
              style={[styles.thumbWrap, activePhotoIdx === idx && styles.thumbActive]}
            >
              <Image source={src} style={styles.thumbImg} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <View style={styles.content}>
        <Text style={styles.badge}>
          {(hotel.category || 'HOTEL').replace(/_/g, ' ')} · {hotel.starRating || 4}-STAR
        </Text>
        <Text style={styles.title}>{hotel.name}</Text>
        <Text style={styles.loc}>
          <Ionicons name="location" size={13} color={COLORS.royalBlue} /> {hotel.address}, {hotel.city}, {hotel.state}
        </Text>

        {/* Clean 5-Icon Amenity Strip */}
        <View style={styles.quickAmenityGrid}>
          {[
            { icon: 'wifi-outline', label: 'Free WiFi' },
            { icon: 'water-outline', label: 'Pool' },
            { icon: 'snow-outline', label: 'AC Rooms' },
            { icon: 'restaurant-outline', label: 'Dining' },
            { icon: 'car-outline', label: 'Parking' },
          ].map((am) => (
            <View key={am.label} style={styles.quickAmenityBox}>
              <Ionicons name={am.icon as any} size={18} color={COLORS.royalBlue} />
              <Text style={styles.quickAmenityLabel}>{am.label}</Text>
            </View>
          ))}
        </View>

        {/* Tariff & Quick Policy Strip */}
        <View style={styles.tariffCard}>
          <View>
            <Text style={styles.tariffLabel}>Indicative Tariff</Text>
            <Text style={styles.price}>
              {Number(hotel.startingPrice) > 0 ? formatInr(hotel.startingPrice) : 'Price on Request'}
              {Number(hotel.startingPrice) > 0 && <Text style={styles.perNight}> / night</Text>}
            </Text>
            <Text style={{ fontSize: 10, color: COLORS.muted, marginTop: 1 }}>
              Varies by season, dates &amp; meal plan
            </Text>
          </View>
          <View style={styles.policyGroup}>
            <Text style={styles.policyText}>Check-in: {hotel.checkInTime || '14:00'}</Text>
            <Text style={styles.policyText}>Check-out: {hotel.checkOutTime || '11:00'}</Text>
          </View>
        </View>

        {hotel.description && (
          <View style={styles.box}>
            <Text style={styles.boxTitle}>About This Property</Text>
            <Text style={styles.desc} numberOfLines={aboutExpanded ? undefined : 4}>
              {hotel.description}
            </Text>
            {String(hotel.description).length > 160 && (
              <TouchableOpacity onPress={() => setAboutExpanded((v) => !v)} style={{ marginTop: 4 }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.royalBlue }}>
                  {aboutExpanded ? 'Show Less ↑' : 'Read More ↓'}
                </Text>
              </TouchableOpacity>
            )}
            {Array.isArray(hotel.highlights) && hotel.highlights.length > 0 && (
              <View style={{ marginTop: 6, gap: 4 }}>
                {hotel.highlights.map((hl: string) => (
                  <Text key={hl} style={{ fontSize: 12, fontWeight: '700', color: COLORS.teal }}>
                    ✓ {hl}
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}

        {/* House Rules, Policies & Terms */}
        <View style={styles.box}>
          <Text style={styles.boxTitle}>Policies, House Rules &amp; Terms</Text>
          {[
            { label: 'Early Check-In', val: hotel.earlyCheckInPolicy },
            { label: 'Late Check-Out', val: hotel.lateCheckOutPolicy },
            { label: 'Child Policy', val: hotel.childPolicy },
            { label: 'Pet Policy', val: hotel.petPolicy },
            { label: 'Smoking Policy', val: hotel.smokingPolicy },
            { label: 'ID Requirement', val: hotel.idRequirement || 'Valid Govt Photo ID required at check-in.' },
            { label: 'No-Show Policy', val: hotel.noShowPolicy },
            { label: 'Advance Payment', val: hotel.advancePaymentPolicy },
            { label: 'Property Terms', val: hotel.policies },
            { label: 'Cancellation & Refund', val: hotel.cancellationPolicy },
          ]
            .filter((p) => Boolean(p.val))
            .map((p) => (
              <View key={p.label} style={{ paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: COLORS.navy }}>{p.label}</Text>
                <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 1 }}>{p.val}</Text>
              </View>
            ))}
        </View>

        {/* Facilities */}
        {Array.isArray(hotel.facilities) && hotel.facilities.length > 0 && (
          <View style={styles.box}>
            <Text style={styles.boxTitle}>Amenities &amp; Services</Text>
            <View style={styles.facWrap}>
              {hotel.facilities.map((f: any, idx: number) => (
                <View key={f.id || idx} style={styles.facChip}>
                  <Ionicons name="checkmark-circle" size={13} color={COLORS.teal} />
                  <Text style={styles.facText}>{f.facility?.name || f.name || 'Amenity'}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Room Categories */}
        {Array.isArray(hotel.roomTypes) && hotel.roomTypes.length > 0 && (
          <View style={styles.box}>
            <Text style={styles.boxTitle}>Room Categories ({hotel.roomTypes.length})</Text>
            {hotel.roomTypes.map((r: any) => (
              <View key={r.id} style={styles.roomRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roomName}>{r.name}</Text>
                  <Text style={styles.roomMeta}>
                    Max {r.maxAdults || 2} Adults · {r.bedType || 'King / Twin Bed'}
                  </Text>
                </View>
                <Text style={styles.roomPrice}>{formatInr(r.weekdayPrice)}/nt</Text>
              </View>
            ))}
          </View>
        )}

        {/* Full Frontend-Style Enquiry Form */}
        <View style={styles.formBox}>
          <Text style={styles.formEyebrow}>ENQUIRY-LED RESERVATION</Text>
          <Text style={styles.boxTitle}>Request Verified Quote</Text>
          <Text style={styles.formSub}>
            Zero upfront fee. We verify live room availability directly with {hotel.name} before confirming.
          </Text>

          {/* Purpose Pills */}
          <View style={styles.purposeRow}>
            {[
              { id: 'STAY' as const, label: 'Room Stay' },
              { id: 'WEDDING' as const, label: 'Wedding / Event' },
              { id: 'CORPORATE' as const, label: 'Corporate' },
            ].map((p) => {
              const active = enquiryPurpose === p.id;
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => setEnquiryPurpose(p.id)}
                  style={[styles.purposePill, active && styles.purposePillActive]}
                >
                  <Text style={[styles.purposeText, active && styles.purposeTextActive]}>{p.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Check-In (YYYY-MM-DD)</Text>
              <TextInput
                value={checkInDate}
                onChangeText={setCheckInDate}
                placeholder="YYYY-MM-DD"
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Check-Out (YYYY-MM-DD)</Text>
              <TextInput
                value={checkOutDate}
                onChangeText={setCheckOutDate}
                placeholder="YYYY-MM-DD"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Guests</Text>
              <TextInput
                value={guests}
                onChangeText={setGuests}
                placeholder="2"
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Rooms</Text>
              <TextInput
                value={rooms}
                onChangeText={setRooms}
                placeholder="1"
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Full Name *</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Enter your full name" style={styles.input} />

          <Text style={styles.fieldLabel}>Email Address *</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Mobile / WhatsApp Number *</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+91 98765 43210"
            keyboardType="phone-pad"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Special Requirements / Event Notes</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Meal plan, airport transfer, hall capacity, bridal suite..."
            multiline
            style={[styles.input, { height: 76, textAlignVertical: 'top', paddingTop: 10 }]}
          />

          <TouchableOpacity onPress={sendEnquiry} disabled={sending} style={styles.submitBtn}>
            <Text style={styles.submitText}>
              {sending ? 'Submitting Enquiry...' : 'Request Verified Quote  →'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Booking / Enquiry Accepted Modal */}
      <Modal
        visible={Boolean(acceptedRef)}
        transparent
        animationType="fade"
        onRequestClose={() => setAcceptedRef(null)}
      >
        <View style={styles.acceptBackdrop}>
          <View style={styles.acceptCard}>
            <View style={styles.acceptIconWrap}>
              <Ionicons name="checkmark-circle" size={44} color="#16A34A" />
            </View>
            <Text style={styles.acceptEyebrow}>BOOKING ENQUIRY ACCEPTED</Text>
            <Text style={styles.acceptTitle}>Request Confirmed &amp; Logged</Text>
            <Text style={styles.acceptRef}>Reference: {acceptedRef}</Text>

            <View style={styles.acceptSummary}>
              <Text style={styles.acceptLine}>Property: {hotel.name}</Text>
              <Text style={styles.acceptLine}>
                Dates: {checkInDate} → {checkOutDate}
              </Text>
              <Text style={styles.acceptLine}>
                Guests: {guests} · Rooms: {rooms}
              </Text>
              <Text style={styles.acceptLine}>Email Sent To: {email}</Text>
            </View>

            <Text style={styles.acceptSub}>
              Our concierge team (hoteltravelmitra@gmail.com) is verifying live availability with the property.
            </Text>

            <View style={styles.callRow}>
              <TouchableOpacity
                onPress={() => Linking.openURL('tel:+918926256472')}
                style={styles.callBtn}
              >
                <Ionicons name="call-outline" size={14} color={COLORS.navy} />
                <Text style={styles.callBtnText}>89262 56472</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => Linking.openURL('tel:+918339015475')}
                style={styles.callBtn}
              >
                <Ionicons name="call-outline" size={14} color={COLORS.navy} />
                <Text style={styles.callBtnText}>83390 15475</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => setAcceptedRef(null)} style={styles.acceptBtn}>
              <Text style={styles.acceptBtnText}>Accept &amp; Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  quickAmenityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginVertical: 10,
  },
  quickAmenityBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 10,
    gap: 4,
  },
  quickAmenityLabel: { fontSize: 10, fontWeight: '700', color: COLORS.navy },
  container: { flex: 1, backgroundColor: '#F4F7FA' },
  heroWrap: { position: 'relative' },
  heroImg: { width: '100%', height: 235, resizeMode: 'cover' },
  heroBadges: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    flexDirection: 'row',
    gap: 6,
  },
  ratingBadge: { backgroundColor: '#16A34A', borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4 },
  ratingText: { color: COLORS.white, fontSize: 11, fontWeight: '900' },
  featureBadge: { backgroundColor: 'rgba(20, 44, 62, 0.85)', borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4 },
  featureBadgeText: { color: COLORS.gold, fontSize: 11, fontWeight: '800' },
  thumbRow: { paddingHorizontal: 14, paddingTop: 10, gap: 8 },
  thumbWrap: { width: 64, height: 48, borderRadius: 8, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  thumbActive: { borderColor: COLORS.teal },
  thumbImg: { width: '100%', height: '100%' },
  content: { padding: 14, gap: 10 },
  badge: { color: COLORS.teal, fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.navy },
  loc: { fontSize: 12.5, color: COLORS.muted },
  tariffCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tariffLabel: { fontSize: 10.5, color: COLORS.muted, fontWeight: '700' },
  price: { fontSize: 19, fontWeight: '900', color: COLORS.navy },
  perNight: { fontSize: 12, fontWeight: '500', color: COLORS.muted },
  policyGroup: { alignItems: 'flex-end', gap: 2 },
  policyText: { fontSize: 11, fontWeight: '700', color: COLORS.teal },
  box: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  boxTitle: { fontSize: 15.5, fontWeight: '900', color: COLORS.navy },
  desc: { fontSize: 13, color: COLORS.text, lineHeight: 20 },
  facWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  facChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  facText: { fontSize: 11.5, fontWeight: '700', color: COLORS.navy },
  roomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  roomName: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy },
  roomMeta: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  roomPrice: { fontSize: 13.5, fontWeight: '900', color: COLORS.teal },
  formBox: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    gap: 8,
  },
  formEyebrow: { fontSize: 10, fontWeight: '800', color: COLORS.goldDark, letterSpacing: 1.1 },
  formSub: { fontSize: 11.5, color: COLORS.muted, lineHeight: 16, marginBottom: 4 },
  purposeRow: { flexDirection: 'row', gap: 7, marginBottom: 4 },
  purposePill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  purposePillActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  purposeText: { fontSize: 11, fontWeight: '800', color: COLORS.navy },
  purposeTextActive: { color: COLORS.white },
  row2: { flexDirection: 'row', gap: 10 },
  fieldLabel: { fontSize: 11, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.navy,
  },
  submitBtn: {
    backgroundColor: '#BD8E45',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  submitText: { color: COLORS.white, fontWeight: '900', fontSize: 14 },
  acceptBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  acceptCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  acceptIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptEyebrow: { fontSize: 10, fontWeight: '900', color: '#16A34A', letterSpacing: 1.3 },
  acceptTitle: { fontSize: 19, fontWeight: '900', color: COLORS.navy, textAlign: 'center' },
  acceptRef: { fontSize: 13, fontWeight: '800', color: COLORS.teal },
  acceptSummary: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
    marginTop: 4,
  },
  acceptLine: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy },
  acceptSub: { fontSize: 11.5, color: COLORS.muted, textAlign: 'center', lineHeight: 16, marginTop: 2 },
  callRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  callBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  acceptBtn: {
    width: '100%',
    backgroundColor: COLORS.navy,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  acceptBtnText: { color: COLORS.white, fontSize: 13.5, fontWeight: '900' },
});
