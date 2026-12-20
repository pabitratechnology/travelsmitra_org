import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, formatInr } from '../theme/colors';
import { mobileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getHotelImageSource } from '../utils/media';

const WISHLIST_KEY = 'tm_wishlist_ids';
type FilterMode = 'ALL' | 'ODISHA' | 'WEDDINGS';

export function WishlistScreen({ navigation }: any) {
  const { user } = useAuth();
  const [filter, setFilter] = useState<FilterMode>('ALL');
  const [savedHotels, setSavedHotels] = useState<any[]>([]);
  const [recommended, setRecommended] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadWishlist = useCallback(async () => {
    try {
      const [recRes, localRaw] = await Promise.all([
        mobileApi.getHotels({ limit: 30, sort: 'featured' }).catch(() => ({ data: [] })),
        AsyncStorage.getItem(WISHLIST_KEY),
      ]);
      const allHotels = Array.isArray(recRes?.data) ? recRes.data : [];

      if (user) {
        const wRes = await mobileApi.getMyWishlist().catch(() => null);
        if (wRes?.success) {
          const list = Array.isArray(wRes.data) ? wRes.data : [];
          const ids = Array.isArray(wRes.ids) ? wRes.ids : list.map((h: any) => h.id);
          setSavedHotels(list);
          setSavedIds(ids);
          setRecommended(allHotels.filter((h: any) => !ids.includes(h.id)).slice(0, 6));
          await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
          return;
        }
      }

      const localIds: string[] = localRaw ? JSON.parse(localRaw) : [];
      setSavedIds(localIds);
      setSavedHotels(allHotels.filter((h: any) => localIds.includes(h.id)));
      setRecommended(allHotels.filter((h: any) => !localIds.includes(h.id)).slice(0, 6));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const handleToggle = async (hotel: any) => {
    const id = hotel.id;
    const currentlySaved = savedIds.includes(id);
    const nextIds = currentlySaved ? savedIds.filter((x) => x !== id) : [id, ...savedIds];
    setSavedIds(nextIds);

    if (currentlySaved) {
      setSavedHotels((prev) => prev.filter((h) => h.id !== id));
      setRecommended((prev) => [hotel, ...prev.filter((h) => h.id !== id)].slice(0, 6));
    } else {
      setSavedHotels((prev) => [hotel, ...prev.filter((h) => h.id !== id)]);
      setRecommended((prev) => prev.filter((h) => h.id !== id));
    }

    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(nextIds));
    if (user) {
      try {
        await mobileApi.toggleWishlist(id);
      } catch {
        loadWishlist();
      }
    }
  };

  const filteredSaved = savedHotels.filter((h) => {
    if (filter === 'ODISHA') return String(h.state || '').toLowerCase().includes('odisha');
    if (filter === 'WEDDINGS') return Boolean(h.hasWeddingFacilities || h.hasBanquetFacilities);
    return true;
  });

  const renderHotelCard = (item: any, isSaved: boolean) => {
    const imgSource = getHotelImageSource(item);
    const rating = item.verifiedRating
      ? Number(item.verifiedRating).toFixed(1)
      : `${item.starRating || 4}.5`;
    const price = item.startingPrice || item.basePrice;

    return (
      <TouchableOpacity
        key={item.id}
        onPress={() => navigation.navigate('HotelDetail', { slug: item.slug, name: item.name })}
        activeOpacity={0.9}
        style={styles.card}
      >
        <View style={styles.imgWrap}>
          <Image source={imgSource} style={styles.img} />
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>{rating} ★</Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.rowBetween}>
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
            <TouchableOpacity onPress={() => handleToggle(item)} hitSlop={10}>
              <Ionicons
                name={isSaved ? 'heart' : 'heart-outline'}
                size={20}
                color={isSaved ? '#EF4444' : COLORS.muted}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.loc} numberOfLines={1}>
            <Ionicons name="location" size={12} color={COLORS.royalBlue} /> {item.city}, {item.state}
          </Text>

          <View style={styles.tagRow}>
            <View style={styles.tagChip}>
              <Text style={styles.tagChipText}>
                {(item.category || 'HOTEL').replace(/_/g, ' ')}
              </Text>
            </View>
            {item.hasWeddingFacilities ? (
              <View style={[styles.tagChip, { backgroundColor: '#FEF3C7' }]}>
                <Text style={[styles.tagChipText, { color: '#B45309' }]}>Wedding</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.rowBetween}>
            <Text style={styles.price}>
              {formatInr(price)}
              {price > 0 ? <Text style={styles.night}> / night</Text> : null}
            </Text>
            <View style={styles.viewBtn}>
              <Text style={styles.viewBtnText}>View Rooms →</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Filter Pills */}
      <View style={styles.filterBar}>
        {[
          { id: 'ALL' as const, label: `All Saved (${savedHotels.length})` },
          { id: 'ODISHA' as const, label: 'Odisha' },
          { id: 'WEDDINGS' as const, label: 'Wedding Ready' },
        ].map((f) => {
          const active = filter === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f.label}</Text>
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
                loadWishlist();
              }}
              tintColor={COLORS.royalBlue}
            />
          }
        >
          {!user && (
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.9}
              style={styles.syncBanner}
            >
              <Ionicons name="cloud-upload-outline" size={20} color={COLORS.royalBlue} />
              <View style={{ flex: 1 }}>
                <Text style={styles.syncTitle}>Sign in to sync your Wishlist</Text>
                <Text style={styles.syncSub}>Save properties to your account across devices.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.royalBlue} />
            </TouchableOpacity>
          )}

          {filteredSaved.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons name="heart-outline" size={32} color={COLORS.royalBlue} />
              </View>
              <Text style={styles.emptyTitle}>
                {savedHotels.length === 0 ? 'No saved stays yet' : 'No matches for this filter'}
              </Text>
              <Text style={styles.emptySub}>
                Tap the heart icon on any hotel or resort to save it here for quick comparison and quotes.
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Explore')} style={styles.exploreBtn}>
                <Text style={styles.exploreBtnText}>Explore Hotels →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Saved Properties ({filteredSaved.length})</Text>
              {filteredSaved.map((item) => renderHotelCard(item, true))}
            </View>
          )}

          {recommended.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recommended to Save</Text>
              {recommended.map((item) => renderHotelCard(item, false))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FC' },
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  filterPillActive: { backgroundColor: COLORS.royalBlue },
  filterText: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  filterTextActive: { color: COLORS.white },

  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.royalBlueSoft,
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  syncTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy },
  syncSub: { fontSize: 11.5, color: COLORS.muted, marginTop: 1 },

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.royalBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  emptySub: { fontSize: 12.5, color: COLORS.muted, textAlign: 'center', lineHeight: 18, marginBottom: 4 },
  exploreBtn: {
    backgroundColor: COLORS.royalBlue,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  exploreBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },

  section: { gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },

  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 10,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  imgWrap: { width: 104, height: 108, borderRadius: 12, overflow: 'hidden' },
  img: { width: '100%', height: '100%', resizeMode: 'cover' },
  ratingBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#16A34A',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ratingText: { color: COLORS.white, fontSize: 10, fontWeight: '900' },

  body: { flex: 1, justifyContent: 'space-between', gap: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  name: { flex: 1, fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  loc: { fontSize: 12, color: COLORS.muted },
  tagRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  tagChip: {
    backgroundColor: COLORS.royalBlueSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  tagChipText: { fontSize: 9.5, fontWeight: '800', color: COLORS.royalBlue },
  price: { fontSize: 14, fontWeight: '900', color: COLORS.navy },
  night: { fontSize: 11, fontWeight: '500', color: COLORS.muted },
  viewBtn: {
    backgroundColor: COLORS.royalBlue,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  viewBtnText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
});
