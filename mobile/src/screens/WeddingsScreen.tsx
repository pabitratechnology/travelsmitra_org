import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, formatInr } from '../theme/colors';
import { mobileApi } from '../services/api';
import { getHotelImageSource, LOCAL_IMAGES } from '../utils/media';

const CITIES = ['All', 'Puri', 'Bhubaneswar', 'Konark', 'Chilika', 'Goa'];
const VENUE_TYPES = [
  { key: undefined, label: 'All Venues' },
  { key: 'BANQUET_HALL', label: 'Banquet Hall' },
  { key: 'WEDDING_LAWN', label: 'Wedding Lawn' },
  { key: 'BEACHSIDE_VENUE', label: 'Beachside' },
  { key: 'ROOFTOP_VENUE', label: 'Rooftop' },
  { key: 'CONFERENCE_HALL', label: 'Corporate MICE' },
];

export function WeddingsScreen({ navigation }: any) {
  const [city, setCity] = useState('All');
  const [venueType, setVenueType] = useState<string | undefined>(undefined);
  const [venues, setVenues] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [weddingHotels, setWeddingHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, hotRes] = await Promise.allSettled([
        mobileApi.getEventsMarketplace({
          city: city !== 'All' ? city : undefined,
          venueType,
        }),
        mobileApi.getHotels({
          search: city !== 'All' ? city : undefined,
          weddingOnly: true,
          limit: 12,
        }),
      ]);

      if (evRes.status === 'fulfilled') {
        setVenues(evRes.value?.data?.venues || []);
        setPackages(evRes.value?.data?.packages || []);
      }
      if (hotRes.status === 'fulfilled') {
        setWeddingHotels(hotRes.value?.data || []);
      }
    } catch {
      setVenues([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [city, venueType]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 36 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadData();
          }}
          tintColor={COLORS.teal}
        />
      }
    >
      <ImageBackground source={LOCAL_IMAGES.weddingBeach} style={styles.heroBg} imageStyle={{ resizeMode: 'cover' }}>
        <View style={styles.heroOverlay}>
          <Text style={styles.eyebrow}>TRAVELS MITRA CELEBRATIONS</Text>
          <Text style={styles.heroTitle}>Weddings, Banquets &amp; Corporate MICE</Text>
          <Text style={styles.heroSub}>
            Beachfront lawns, pillarless ballrooms, catering packages &amp; guest room blocks across Odisha &amp; India.
          </Text>
        </View>
      </ImageBackground>

      {/* City & Venue Type Filters */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {CITIES.map((c) => {
            const active = city === c;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => setCity(c)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {VENUE_TYPES.map((vt) => {
            const active = venueType === vt.key;
            return (
              <TouchableOpacity
                key={vt.label}
                onPress={() => setVenueType(vt.key)}
                style={[styles.chip, active && styles.chipActiveNavy]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{vt.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.teal} size="large" style={{ marginTop: 32 }} />
      ) : (
        <>
          {/* Live Partner Event Venues */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Live Partner Event Venues ({venues.length})</Text>
            {venues.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="sparkles-outline" size={26} color={COLORS.goldDark} />
                <Text style={styles.emptyTitle}>Custom Wedding &amp; Banquet Proposals</Text>
                <Text style={styles.emptyText}>
                  Browse wedding-ready resorts below or share your guest count &amp; date for a curated quote.
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Support')} style={styles.ctaBtn}>
                  <Text style={styles.ctaText}>Request Event Proposal</Text>
                </TouchableOpacity>
              </View>
            ) : (
              venues.map((v) => (
                <TouchableOpacity
                  key={v.id}
                  onPress={() => v.hotel?.slug && navigation.navigate('HotelDetail', { slug: v.hotel.slug, name: v.hotel.name })}
                  style={styles.card}
                >
                  <Image source={getHotelImageSource(v.hotel)} style={styles.venueThumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.badge}>
                      {String(v.venueType || 'VENUE').replace(/_/g, ' ')} · {v.locationType || 'INDOOR'}
                    </Text>
                    <Text style={styles.name}>{v.name}</Text>
                    {v.hotel && (
                      <Text style={styles.meta}>
                        {v.hotel.name} · {v.hotel.city}
                      </Text>
                    )}
                    <Text style={styles.stats}>
                      Seated: {v.maxSeating || '—'} · Floating: {v.floatingCapacity || '—'} · {formatInr(v.rentalFullDay)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Packages */}
          {packages.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Curated Wedding Packages ({packages.length})</Text>
              {packages.map((p) => (
                <View key={p.id} style={[styles.card, { borderColor: COLORS.gold }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.badge}>{p.tier} PACKAGE</Text>
                    <Text style={styles.name}>{p.name}</Text>
                    <Text style={styles.stats}>
                      {p.pricePerGuest ? `${formatInr(p.pricePerGuest)} / guest` : formatInr(p.fullVenueRental)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Wedding & Banquet Ready Hotels */}
          {weddingHotels.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Wedding &amp; Banquet Resorts ({weddingHotels.length})
              </Text>
              {weddingHotels.map((h) => (
                <TouchableOpacity
                  key={h.id}
                  onPress={() => navigation.navigate('HotelDetail', { slug: h.slug, name: h.name })}
                  style={styles.card}
                >
                  <Image source={getHotelImageSource(h)} style={styles.venueThumb} />
                  <View style={{ flex: 1, justifyContent: 'space-between' }}>
                    <View>
                      <Text style={styles.badge}>
                        {h.hasWeddingFacilities ? 'WEDDING READY' : 'BANQUET HALL'} · {h.starRating || 4}★
                      </Text>
                      <Text style={styles.name} numberOfLines={1}>{h.name}</Text>
                      <Text style={styles.meta}>{h.city}, {h.state}</Text>
                    </View>
                    <Text style={styles.stats}>
                      {h.startingPrice ? `From ${formatInr(h.startingPrice)} / night` : 'Request Custom Quote →'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FA' },
  heroBg: { width: '100%' },
  heroOverlay: { backgroundColor: 'rgba(18, 42, 37, 0.78)', padding: 20, paddingTop: 22, paddingBottom: 22 },
  eyebrow: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  heroTitle: { color: COLORS.white, fontSize: 23, fontWeight: '900', marginTop: 4 },
  heroSub: { color: '#DCE8E4', fontSize: 12.5, marginTop: 6, lineHeight: 18 },
  filterBar: { backgroundColor: COLORS.white, paddingVertical: 10, gap: 8, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  chipRow: { paddingHorizontal: 14, gap: 7 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  chipActive: { backgroundColor: COLORS.teal, borderColor: COLORS.teal },
  chipActiveNavy: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.navy },
  chipTextActive: { color: COLORS.white },
  section: { paddingHorizontal: 14, marginTop: 18, gap: 10 },
  sectionTitle: { fontSize: 16.5, fontWeight: '900', color: COLORS.navy },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 11,
    alignItems: 'center',
  },
  venueThumb: { width: 88, height: 84, borderRadius: 11, resizeMode: 'cover' },
  badge: { fontSize: 9.5, fontWeight: '800', color: COLORS.teal, textTransform: 'uppercase' },
  name: { fontSize: 14.5, fontWeight: '900', color: COLORS.navy, marginTop: 2 },
  meta: { fontSize: 11.5, color: COLORS.muted, marginTop: 1 },
  stats: { fontSize: 11.5, fontWeight: '800', color: COLORS.forest, marginTop: 4 },
  emptyCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 18, alignItems: 'center', gap: 7, borderWidth: 1, borderColor: '#E2E8F0' },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  emptyText: { fontSize: 12, color: COLORS.muted, textAlign: 'center', lineHeight: 17 },
  ctaBtn: { backgroundColor: COLORS.teal, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 10, marginTop: 4 },
  ctaText: { color: COLORS.white, fontWeight: '800', fontSize: 12 },
});
