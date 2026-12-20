import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, formatInr } from '../theme/colors';
import { mobileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getHotelImageSource } from '../utils/media';

const CATEGORIES = [
  { key: undefined, label: 'All Types' },
  { key: 'LUXURY_HOTEL', label: 'Luxury Hotel' },
  { key: 'BEACH_RESORT', label: 'Beach Resort' },
  { key: 'HERITAGE_HOTEL', label: 'Heritage' },
  { key: 'BOUTIQUE_HOTEL', label: 'Boutique' },
  { key: 'FAMILY_HOTEL', label: 'Family' },
  { key: 'RESORT', label: 'Resort' },
];

const SORTS: Array<{ key: 'featured' | 'price_asc' | 'price_desc' | 'rating_desc'; label: string }> = [
  { key: 'featured', label: 'Featured' },
  { key: 'price_asc', label: 'Price ↑' },
  { key: 'price_desc', label: 'Price ↓' },
  { key: 'rating_desc', label: 'Top Rated' },
];

export function HotelsScreen({ route, navigation }: any) {
  const { user } = useAuth();
  const [search, setSearch] = useState(route?.params?.search || '');
  const [selectedDest, setSelectedDest] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState<string | undefined>(route?.params?.category);
  const [starRating, setStarRating] = useState<number | undefined>(undefined);
  const [weddingOnly, setWeddingOnly] = useState(false);
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating_desc'>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [destinations, setDestinations] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [meta, setMeta] = useState<{ total: number; page: number; totalPages: number }>({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    mobileApi
      .getDestinations()
      .then((res) => setDestinations(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setDestinations([]));

    (async () => {
      if (user) {
        const wRes = await mobileApi.getMyWishlist().catch(() => null);
        if (Array.isArray(wRes?.ids)) {
          const map: Record<string, boolean> = {};
          wRes.ids.forEach((id: string) => {
            map[id] = true;
          });
          setSavedIds(map);
          return;
        }
      }
      const raw = await AsyncStorage.getItem('tm_wishlist_ids').catch(() => null);
      if (raw) {
        const ids: string[] = JSON.parse(raw);
        const map: Record<string, boolean> = {};
        ids.forEach((id) => {
          map[id] = true;
        });
        setSavedIds(map);
      }
    })();
  }, [user]);

  const handleToggleWishlist = async (hotelId: string) => {
    const nextMap = { ...savedIds, [hotelId]: !savedIds[hotelId] };
    setSavedIds(nextMap);
    const activeIds = Object.keys(nextMap).filter((k) => nextMap[k]);
    await AsyncStorage.setItem('tm_wishlist_ids', JSON.stringify(activeIds)).catch(() => {});
    if (user) {
      mobileApi.toggleWishlist(hotelId).catch(() => {});
    }
  };

  const loadHotels = useCallback(
    async (pageNum = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const res = await mobileApi.getHotels({
          search: search.trim() || undefined,
          destination: selectedDest,
          category,
          starRating,
          weddingOnly: weddingOnly || undefined,
          sort,
          limit: 20,
          page: pageNum,
        });

        const nextRows = res?.data || [];
        setHotels((prev) => (append ? [...prev, ...nextRows] : nextRows));
        if (res?.meta) {
          setMeta({
            total: res.meta.total ?? nextRows.length,
            page: res.meta.page ?? pageNum,
            totalPages: res.meta.totalPages ?? 1,
          });
        }
      } catch {
        if (!append) setHotels([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [search, selectedDest, category, starRating, weddingOnly, sort],
  );

  useEffect(() => {
    if (route?.params?.search !== undefined) setSearch(route.params.search);
    if (route?.params?.category !== undefined) setCategory(route.params.category);
  }, [route?.params?.search, route?.params?.category]);

  useEffect(() => {
    loadHotels(1, false);
  }, [loadHotels]);

  const activeFilterCount =
    (selectedDest ? 1 : 0) +
    (category ? 1 : 0) +
    (starRating ? 1 : 0) +
    (weddingOnly ? 1 : 0) +
    (sort !== 'featured' ? 1 : 0);

  const resetFilters = () => {
    setSearch('');
    setSelectedDest(undefined);
    setCategory(undefined);
    setStarRating(undefined);
    setWeddingOnly(false);
    setSort('featured');
  };

  return (
    <View style={styles.container}>
      {/* Search + Filter Toggle Header */}
      <View style={styles.topControls}>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={COLORS.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search hotel, city, landmark..."
            placeholderTextColor={COLORS.muted}
            onSubmitEditing={() => loadHotels(1, false)}
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.muted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => setFiltersOpen((v) => !v)}
            style={[styles.filterBtn, filtersOpen && styles.filterBtnActive]}
          >
            <Ionicons name="options-outline" size={16} color={filtersOpen ? COLORS.white : COLORS.navy} />
            <Text style={[styles.filterBtnText, filtersOpen && { color: COLORS.white }]}>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Live Destination Quick Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <TouchableOpacity
            onPress={() => setSelectedDest(undefined)}
            style={[styles.chip, !selectedDest && styles.chipActive]}
          >
            <Text style={[styles.chipText, !selectedDest && styles.chipTextActive]}>All Cities</Text>
          </TouchableOpacity>
          {destinations.slice(0, 12).map((d) => {
            const active = selectedDest === d.slug;
            return (
              <TouchableOpacity
                key={d.id || d.slug}
                onPress={() => setSelectedDest(active ? undefined : d.slug)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {d.name}{d._count?.hotels ? ` (${d._count.hotels})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Expandable Advanced Filter Drawer */}
        {filtersOpen && (
          <View style={styles.filterPanel}>
            <Text style={styles.filterGroupLabel}>Property Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {CATEGORIES.map((c) => {
                const active = category === c.key;
                return (
                  <TouchableOpacity
                    key={c.label}
                    onPress={() => setCategory(c.key)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.filterGroupLabel}>Star Rating &amp; Events</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {[undefined, 5, 4, 3].map((sr) => {
                const active = starRating === sr;
                return (
                  <TouchableOpacity
                    key={String(sr ?? 'any')}
                    onPress={() => setStarRating(sr)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {sr ? `${sr}★` : 'Any Rating'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity
                onPress={() => setWeddingOnly((w) => !w)}
                style={[styles.chip, weddingOnly && styles.chipActive]}
              >
                <Text style={[styles.chipText, weddingOnly && styles.chipTextActive]}>
                  Wedding &amp; Banquet Ready
                </Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.sortRow}>
              <Text style={styles.filterGroupLabel}>Sort By</Text>
              {activeFilterCount > 0 && (
                <TouchableOpacity onPress={resetFilters}>
                  <Text style={styles.clearLink}>Reset All</Text>
                </TouchableOpacity>
              )}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {SORTS.map((s) => {
                const active = sort === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    onPress={() => setSort(s.key)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{s.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        <View style={styles.resultMetaRow}>
          <Text style={styles.resultMetaText}>
            Showing {hotels.length} of {meta.total} properties
          </Text>
          {activeFilterCount > 0 && (
            <TouchableOpacity onPress={resetFilters}>
              <Text style={styles.clearLink}>Clear Filters</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Hotel List */}
      {loading ? (
        <ActivityIndicator color={COLORS.teal} size="large" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={hotels}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadHotels(1, false);
              }}
              tintColor={COLORS.teal}
            />
          }
          contentContainerStyle={{ padding: 14, paddingBottom: 32 }}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="bed-outline" size={32} color={COLORS.muted} />
              <Text style={styles.empty}>No hotels match your current filters.</Text>
              <TouchableOpacity onPress={resetFilters} style={styles.resetBtn}>
                <Text style={styles.resetBtnText}>Reset Filters</Text>
              </TouchableOpacity>
            </View>
          }
          ListFooterComponent={
            meta.page < meta.totalPages ? (
              <TouchableOpacity
                onPress={() => loadHotels(meta.page + 1, true)}
                disabled={loadingMore}
                style={styles.loadMoreBtn}
              >
                {loadingMore ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <Text style={styles.loadMoreText}>
                    Load More Properties ({meta.total - hotels.length} remaining)
                  </Text>
                )}
              </TouchableOpacity>
            ) : undefined
          }
          renderItem={({ item }) => {
            const imgSource = getHotelImageSource(item);
            const saved = Boolean(savedIds[item.id]);
            const rating = item.verifiedRating
              ? Number(item.verifiedRating).toFixed(1)
              : `${item.starRating || 4}.5`;

            return (
              <TouchableOpacity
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
                    <TouchableOpacity
                      onPress={() => handleToggleWishlist(item.id)}
                      hitSlop={8}
                    >
                      <Ionicons
                        name={saved ? 'heart' : 'heart-outline'}
                        size={17}
                        color={saved ? '#EF4444' : COLORS.muted}
                      />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.meta} numberOfLines={1}>
                    <Ionicons name="location" size={11} color={COLORS.navy} /> {item.city}, {item.state}
                  </Text>

                  <View style={styles.amenityRow}>
                    <Ionicons name="wifi-outline" size={13} color={COLORS.royalBlue} />
                    <Ionicons name="water-outline" size={13} color={COLORS.royalBlue} />
                    <Ionicons name="restaurant-outline" size={13} color={COLORS.royalBlue} />
                    {item.hasWeddingFacilities && (
                      <View style={styles.tagPill}>
                        <Text style={styles.tagPillText}>Wedding</Text>
                      </View>
                    )}
                    {item.hasBanquetFacilities && (
                      <View style={styles.tagPill}>
                        <Text style={styles.tagPillText}>Banquet</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.footer}>
                    <Text style={styles.price}>
                      {formatInr(item.startingPrice || item.basePrice)}
                      {(item.startingPrice || item.basePrice) > 0 ? (
                        <Text style={styles.perNight}> / night</Text>
                      ) : null}
                    </Text>
                    <View style={styles.bookBtn}>
                      <Text style={styles.bookBtnText}>View Rooms →</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FA' },
  topControls: {
    backgroundColor: COLORS.white,
    paddingTop: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    marginHorizontal: 14,
    paddingLeft: 12,
    paddingRight: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: 44,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.navy },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  filterBtnActive: { backgroundColor: COLORS.navy },
  filterBtnText: { fontSize: 11.5, fontWeight: '800', color: COLORS.navy },
  chipRow: { paddingHorizontal: 14, gap: 7 },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipActive: { backgroundColor: COLORS.teal, borderColor: COLORS.teal },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.navy },
  chipTextActive: { color: COLORS.white },
  filterPanel: {
    paddingTop: 6,
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 6,
  },
  filterGroupLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    paddingHorizontal: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 14,
  },
  resultMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  resultMetaText: { fontSize: 11.5, fontWeight: '700', color: COLORS.muted },
  clearLink: { fontSize: 11.5, fontWeight: '800', color: COLORS.teal },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 10,
    marginBottom: 11,
    gap: 11,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  imgWrap: { width: 108, height: 104, borderRadius: 12, overflow: 'hidden' },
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
  body: { flex: 1, justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  name: { flex: 1, fontSize: 14.5, fontWeight: '900', color: COLORS.navy },
  meta: { fontSize: 11.5, color: COLORS.muted },
  amenityRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  tagPill: { backgroundColor: COLORS.royalBlueSoft, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  tagPillText: { fontSize: 9.5, fontWeight: '800', color: COLORS.royalBlue },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 14.5, fontWeight: '900', color: COLORS.navy },
  perNight: { fontSize: 10.5, fontWeight: '500', color: COLORS.muted },
  bookBtn: { backgroundColor: COLORS.royalBlue, borderRadius: 9, paddingHorizontal: 11, paddingVertical: 7 },
  bookBtnText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  emptyWrap: { alignItems: 'center', marginTop: 48, gap: 10 },
  empty: { textAlign: 'center', color: COLORS.muted, fontSize: 13 },
  resetBtn: { backgroundColor: COLORS.teal, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 10 },
  resetBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 12 },
  loadMoreBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  loadMoreText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
});
