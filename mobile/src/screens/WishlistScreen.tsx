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
import { getHotelImageSource } from '../utils/media';

const WISHLIST_KEY = 'tm_wishlist_ids';

export function WishlistScreen({ navigation }: any) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadWishlist = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(WISHLIST_KEY);
      const ids: string[] = raw ? JSON.parse(raw) : [];
      setSavedIds(ids);

      const res = await mobileApi.getHotels({ limit: 40, sort: 'featured' }).catch(() => ({ data: [] }));
      const allHotels = Array.isArray(res?.data) ? res.data : [];
      if (ids.length > 0) {
        setHotels(allHotels.filter((h: any) => ids.includes(h.id)));
      } else {
        // Show top curated picks as quick-save suggestions when wishlist is empty
        setHotels(allHotels.slice(0, 6));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const toggleSave = async (id: string) => {
    const next = savedIds.includes(id)
      ? savedIds.filter((item) => item !== id)
      : [...savedIds, id];
    setSavedIds(next);
    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  };

  const hasSaved = savedIds.length > 0;

  return (
    <View style={styles.container}>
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
                loadWishlist();
              }}
              tintColor={COLORS.royalBlue}
            />
          }
        >
          <View style={styles.banner}>
            <Ionicons name={hasSaved ? 'heart' : 'heart-outline'} size={22} color={COLORS.royalBlue} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>
                {hasSaved ? `Your Saved Stays (${savedIds.length})` : 'Save Your Favourite Stays'}
              </Text>
              <Text style={styles.bannerSub}>
                {hasSaved
                  ? 'Tap any property to view rooms or request a verified quote.'
                  : 'Tap the heart icon on any hotel below to add it to your wishlist.'}
              </Text>
            </View>
          </View>

          {hotels.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const imgSource = getHotelImageSource(item);
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => navigation.navigate('HotelDetail', { slug: item.slug, name: item.name })}
                activeOpacity={0.9}
                style={styles.card}
              >
                <Image source={imgSource} style={styles.img} />
                <View style={styles.body}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                    <TouchableOpacity onPress={() => toggleSave(item.id)} hitSlop={8}>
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
                  <View style={styles.rowBetween}>
                    <Text style={styles.price}>
                      {formatInr(item.startingPrice || item.basePrice)}
                      {(item.startingPrice || item.basePrice) > 0 ? (
                        <Text style={styles.night}> / night</Text>
                      ) : null}
                    </Text>
                    <View style={styles.viewBtn}>
                      <Text style={styles.viewBtnText}>View Rooms →</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FC' },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bannerTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  bannerSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 10,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  img: { width: 98, height: 96, borderRadius: 12, resizeMode: 'cover' },
  body: { flex: 1, justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  name: { flex: 1, fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  loc: { fontSize: 12, color: COLORS.muted },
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
