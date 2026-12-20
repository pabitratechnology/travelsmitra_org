import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  ImageBackground,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, formatInr } from '../theme/colors';
import { mobileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getHotelImageSource, LOCAL_IMAGES } from '../utils/media';
import { TravelMitraLogo } from '../components/TravelMitraLogo';

type BookingMode = 'HOTELS' | 'WEDDINGS' | 'CORPORATE';

const DESTINATION_OPTIONS = [
  'Puri, Odisha',
  'Bhubaneswar, Odisha',
  'Konark, Odisha',
  'Chilika, Odisha',
  'Gopalpur, Odisha',
  'Goa, India',
  'Udaipur, Rajasthan',
  'Jaipur, Rajasthan',
];

const CHECKIN_PRESETS = [
  { checkIn: 'Thu, 24 Apr', checkOut: 'Sat, 26 Apr', nights: '2 Nights' },
  { checkIn: 'Fri, 02 May', checkOut: 'Sun, 04 May', nights: '2 Nights' },
  { checkIn: 'Sat, 17 May', checkOut: 'Tue, 20 May', nights: '3 Nights' },
  { checkIn: 'Fri, 06 Jun', checkOut: 'Sun, 08 Jun', nights: '2 Nights' },
];

const QUICK_CATEGORIES = [
  { label: 'Beach\nResorts', icon: 'umbrella-outline' as const, color: '#0B5ED7', bg: '#EBF3FE', category: 'BEACH_RESORT', screen: 'Hotels' },
  { label: 'City\nHotels', icon: 'business-outline' as const, color: '#0B5ED7', bg: '#EBF3FE', category: 'LUXURY_HOTEL', screen: 'Hotels' },
  { label: 'Boutique\nStays', icon: 'bed-outline' as const, color: '#0B5ED7', bg: '#EBF3FE', category: 'BOUTIQUE_HOTEL', screen: 'Hotels' },
  { label: 'Wedding\nVenues', icon: 'sparkles-outline' as const, color: '#D97706', bg: '#FEF3C7', category: undefined, screen: 'Weddings' },
  { label: 'Special\nOffers', icon: 'pricetag-outline' as const, color: '#059669', bg: '#ECFDF5', category: undefined, screen: 'Hotels' },
];

const POPULAR_DESTINATIONS = [
  { name: 'Puri', query: 'Puri', image: LOCAL_IMAGES.puri },
  { name: 'Bhubaneswar', query: 'Bhubaneswar', image: LOCAL_IMAGES.bhubaneswar },
  { name: 'Konark', query: 'Konark', image: LOCAL_IMAGES.konark },
  { name: 'Chilika', query: 'Chilika', image: LOCAL_IMAGES.chilika },
  { name: 'Gopalpur', query: 'Gopalpur', image: LOCAL_IMAGES.heroResort },
  { name: 'Goa', query: 'Goa', image: LOCAL_IMAGES.goa },
];

export function HomeScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [mode, setMode] = useState<BookingMode>('HOTELS');
  const [destination, setDestination] = useState('Puri, Odisha');
  const [datePresetIdx, setDatePresetIdx] = useState(0);
  const [adults, setAdults] = useState(2);
  const [rooms, setRooms] = useState(1);

  const [hotels, setHotels] = useState<any[]>([]);
  const [totalHotels, setTotalHotels] = useState<number>(290);
  const [destinations, setDestinations] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [eventVenues, setEventVenues] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [destModalOpen, setDestModalOpen] = useState(false);
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [customCity, setCustomCity] = useState('');

  // Smooth entrance & floating animations
  const heroFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(20)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  const loadHomeData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setFetchError(null);

    try {
      const [hotelsRes, eventsRes, destRes, revRes] = await Promise.allSettled([
        mobileApi.getHotels({ sort: 'featured', limit: 12, page: 1 }),
        mobileApi.getEventsMarketplace(),
        mobileApi.getDestinations(),
        mobileApi.getRecentReviews(),
      ]);

      if (hotelsRes.status === 'fulfilled') {
        setHotels(hotelsRes.value?.data || []);
        if (hotelsRes.value?.meta?.total) setTotalHotels(hotelsRes.value.meta.total);
      } else {
        setFetchError(hotelsRes.reason?.message || 'Unable to connect to backend API');
      }

      if (eventsRes.status === 'fulfilled') {
        const raw = eventsRes.value?.data;
        const ev = Array.isArray(raw?.venues)
          ? raw.venues
          : Array.isArray(raw)
            ? raw
            : [];
        setEventVenues(ev.slice(0, 8));
      }

      if (destRes.status === 'fulfilled') {
        const dList = Array.isArray(destRes.value?.data) ? destRes.value.data : [];
        setDestinations(dList);
      }

      if (revRes.status === 'fulfilled') {
        const rList = Array.isArray(revRes.value?.data) ? revRes.value.data : [];
        setReviews(rList.slice(0, 6));
      }
    } catch (e: any) {
      setFetchError(e?.message || 'Network error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroFade, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(cardSlide, {
        toValue: 0,
        tension: 55,
        friction: 9,
        useNativeDriver: true,
      }),
    ]).start();

    const shimmerLoop = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 2800,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    );

    shimmerLoop.start();
    loadHomeData();

    return () => {
      shimmerLoop.stop();
    };
  }, [loadHomeData]);

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSearchPress = () => {
    if (mode === 'WEDDINGS' || mode === 'CORPORATE') {
      navigation.navigate('Weddings');
      return;
    }
    const cityOnly = destination.split(',')[0].trim();
    navigation.navigate('Hotels', { search: cityOnly });
  };

  const handleProfilePress = () => {
    if (!user) {
      navigation.navigate('Login');
      return;
    }
    const role = (user.role || '').toUpperCase();
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') navigation.navigate('AdminDashboard');
    else if (role === 'BUSINESS_OWNER' || role === 'HOTEL_OWNER') navigation.navigate('PartnerDashboard');
    else navigation.navigate('Account');
  };

  const activeDate = CHECKIN_PRESETS[datePresetIdx];
  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-120, 320],
  });

  const userInitials = (user?.fullName || user?.email || 'TM')
    .split(' ')
    .map((p: string) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadHomeData(true)}
            tintColor={COLORS.teal}
            colors={[COLORS.teal, COLORS.gold]}
          />
        }
      >
        {/* Full-Bleed Resort Hero + Integrated Floating Header */}
        <ImageBackground
          source={LOCAL_IMAGES.heroResort}
          style={[styles.heroBg, { paddingTop: Math.max(insets.top, 10) }]}
          imageStyle={styles.heroBgImg}
        >
          {/* Soft luminous sky wash on top-left so dark navy typography pops clearly */}
          <View style={styles.heroTopWash} />

          {/* Floating Brand Header Row: Left Menu | Centered Real SVG Logo | Right Bell & Profile */}
          <Animated.View style={[styles.topHeaderRow, { opacity: heroFade }]}>
            <View style={styles.headerSideLeft}>
              <TouchableOpacity
                onPress={() => setMenuOpen(true)}
                style={styles.menuBtn}
                activeOpacity={0.8}
                accessibilityLabel="Open menu"
              >
                <Ionicons name="menu" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <View style={styles.headerCenterLogo}>
              <TravelMitraLogo variant="light" compact showTagline />
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Hotels')}
                style={styles.headerSearchBtn}
                activeOpacity={0.8}
                accessibilityLabel="Search Hotels"
              >
                <Ionicons name="search-outline" size={17} color={COLORS.white} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleProfilePress}
                style={styles.avatarCircle}
                activeOpacity={0.85}
              >
                {user?.avatarUrl ? (
                  <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
                ) : (
                  <Text style={styles.avatarText}>{user ? userInitials : 'IN'}</Text>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Hero Headlines */}
          <Animated.View style={[styles.heroContent, { opacity: heroFade }]}>
            <View style={styles.pillBadge}>
              <Text style={styles.pillBadgeText}>Premium Hospitality Experience</Text>
            </View>

            <Text style={styles.heroHeadline}>
              Discover Stays.{'\n'}Celebrate Moments.
            </Text>
            <View style={styles.scriptWrap}>
              <Text style={styles.heroScript}>Travel Better.</Text>
              <View style={styles.goldUnderline} />
            </View>
            <Text style={styles.heroDesc}>
              Explore exceptional hotels, resorts and wedding venues with Hotel Travel Mitra.
            </Text>
          </Animated.View>
        </ImageBackground>

        {/* Floating White Booking Card (Overlapping Hero Bottom) */}
        <Animated.View
          style={[
            styles.bookingCard,
            { transform: [{ translateY: cardSlide }] },
          ]}
        >
          {/* 3 Mode Tabs */}
          <View style={styles.modeRow}>
            {[
              { id: 'HOTELS' as const, label: 'Hotels & Resorts', icon: 'bed-outline' as const },
              { id: 'WEDDINGS' as const, label: 'Weddings & Events', icon: 'sparkles-outline' as const },
              { id: 'CORPORATE' as const, label: 'Corporate Events', icon: 'briefcase-outline' as const },
            ].map((tab) => {
              const active = mode === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setMode(tab.id)}
                  activeOpacity={0.85}
                  style={[styles.modeTab, active && styles.modeTabActive]}
                >
                  <Ionicons
                    name={tab.icon}
                    size={13}
                    color={active ? COLORS.white : COLORS.navy}
                  />
                  <Text
                    style={[styles.modeTabText, active && styles.modeTabTextActive]}
                    numberOfLines={1}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Destination Picker Row */}
          <TouchableOpacity
            onPress={() => setDestModalOpen(true)}
            activeOpacity={0.8}
            style={styles.inputBox}
          >
            <Ionicons name="location" size={17} color={COLORS.navy} />
            <Text style={styles.inputBoxText} numberOfLines={1}>
              {destination}
            </Text>
            <Ionicons name="chevron-down" size={16} color={COLORS.muted} />
          </TouchableOpacity>

          {/* Check In & Check Out Split Box */}
          <TouchableOpacity
            onPress={() => setDatePresetIdx((prev) => (prev + 1) % CHECKIN_PRESETS.length)}
            activeOpacity={0.8}
            style={styles.dateRow}
          >
            <View style={styles.dateCol}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.navy} />
              <View>
                <Text style={styles.dateLabel}>Check In</Text>
                <Text style={styles.dateValue}>{activeDate.checkIn}</Text>
              </View>
            </View>
            <View style={styles.dateDivider} />
            <View style={styles.dateCol}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.navy} />
              <View>
                <Text style={styles.dateLabel}>Check Out</Text>
                <Text style={styles.dateValue}>{activeDate.checkOut}</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Guests & Rooms Row */}
          <TouchableOpacity
            onPress={() => setGuestModalOpen(true)}
            activeOpacity={0.8}
            style={styles.inputBox}
          >
            <Ionicons name="people" size={17} color={COLORS.navy} />
            <Text style={styles.inputBoxText}>
              {adults} Guests • {rooms} {rooms === 1 ? 'Room' : 'Rooms'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={COLORS.muted} />
          </TouchableOpacity>

          {/* Animated Gold Search CTA */}
          <TouchableOpacity
            onPress={handleSearchPress}
            activeOpacity={0.9}
            style={styles.searchCta}
          >
            <Animated.View
              style={[
                styles.ctaShimmer,
                { transform: [{ translateX: shimmerTranslate }] },
              ]}
              pointerEvents="none"
            />
            <Ionicons name="search" size={17} color={COLORS.white} />
            <Text style={styles.searchCtaText}>
              {mode === 'HOTELS'
                ? 'Search Hotels  →'
                : mode === 'WEDDINGS'
                  ? 'Explore Wedding Venues  →'
                  : 'Search Corporate Venues  →'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Flexible Stays Strip (Hotel-Only) */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Hotels')}
          activeOpacity={0.9}
          style={styles.flexBanner}
        >
          <View style={styles.flexBannerBadge}>
            <Text style={styles.flexBannerBadgeTop}>DIRECT</Text>
            <Text style={styles.flexBannerBadgeSub}>STAYS</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.flexBannerTitle}>ZERO-FEE HOTEL &amp; RESORT QUOTES!</Text>
            <Text style={styles.flexBannerSub}>Verified availability · Instant GST pricing</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#006CE4" />
        </TouchableOpacity>

        {/* 5-Item Quick Category Icon Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickCatRow}
        >
          {QUICK_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.label}
              onPress={() =>
                cat.screen === 'Weddings'
                  ? navigation.navigate('Weddings')
                  : navigation.navigate('Hotels', { category: cat.category })
              }
              activeOpacity={0.85}
              style={styles.quickCatCard}
            >
              <View style={[styles.quickCatIconWrap, { backgroundColor: cat.bg }]}>
                <Ionicons name={cat.icon} size={20} color={cat.color} />
              </View>
              <Text style={styles.quickCatText}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Affordable Stays at Best Price */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Affordable Stays at Best Price</Text>
              <Text style={styles.sectionSub}>Pocket-friendly stays for your next trip</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {[
              { tag: 'UNDER', price: '₹2,999', image: LOCAL_IMAGES.puri, params: { maxPrice: 2999 } },
              { tag: 'UNDER', price: '₹4,999', image: LOCAL_IMAGES.bhubaneswar, params: { maxPrice: 4999 } },
              { tag: 'UNDER', price: '₹7,999', image: LOCAL_IMAGES.chilika, params: { maxPrice: 7999 } },
              { tag: 'LUXURY', price: '₹10,000+', image: LOCAL_IMAGES.luxurySuite, params: { minPrice: 10000 } },
            ].map((tier) => (
              <TouchableOpacity
                key={tier.price}
                onPress={() => navigation.navigate('Hotels', tier.params)}
                activeOpacity={0.9}
                style={styles.budgetCard}
              >
                <Image source={tier.image} style={styles.budgetImg} />
                <View style={styles.budgetOverlay}>
                  <Text style={styles.budgetTag}>{tier.tag}</Text>
                  <Text style={styles.budgetPrice}>{tier.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Today's Hotel Offer Banner */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today&apos;s Hotel &amp; Wedding Offer</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Weddings')}>
              <Text style={styles.viewAll}>Explore →</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Hotels')}
            activeOpacity={0.92}
            style={styles.offerBannerCard}
          >
            <Image source={LOCAL_IMAGES.weddingBeach} style={styles.offerBannerImg} />
            <View style={styles.offerBannerOverlay}>
              <View style={styles.offerLivePill}>
                <Text style={styles.offerLiveText}>LIVE HOTEL DEALS</Text>
              </View>
              <Text style={styles.offerBannerTitle}>
                Best Direct Resort &amp; Banquet Rates Across Odisha &amp; India
              </Text>
              <Text style={styles.offerBannerSub}>
                Zero booking fee · Verified room &amp; wedding quotes
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Popular Destinations (3-Up Photo Cards with Heart Toggle) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular Destinations</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Hotels')}>
              <Text style={styles.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {(destinations.length > 0
              ? destinations.slice(0, 8).map((d) => ({
                  name: d.name,
                  query: d.name,
                  count: d._count?.hotels,
                  image: getHotelImageSource({ city: d.name }),
                }))
              : POPULAR_DESTINATIONS.map((d) => ({ ...d, count: undefined }))
            ).map((dest) => {
              const saved = Boolean(savedIds[`dest-${dest.name}`]);
              return (
                <TouchableOpacity
                  key={dest.name}
                  onPress={() => navigation.navigate('Hotels', { search: dest.query })}
                  activeOpacity={0.9}
                  style={styles.destCard}
                >
                  <Image source={dest.image} style={styles.destImg} />
                  <TouchableOpacity
                    onPress={() => toggleSaved(`dest-${dest.name}`)}
                    style={styles.heartCircle}
                  >
                    <Ionicons
                      name={saved ? 'heart' : 'heart-outline'}
                      size={14}
                      color={saved ? '#EF4444' : COLORS.white}
                    />
                  </TouchableOpacity>
                  <View style={styles.destBottomOverlay}>
                    <Ionicons name="location" size={11} color={COLORS.white} />
                    <Text style={styles.destName} numberOfLines={1}>
                      {dest.name}{dest.count ? ` (${dest.count})` : ''}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Recommended Hotels (Live from Backend, Mockup Card Style) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.titleWithIcon}>
              <Ionicons name="star" size={17} color="#F59E0B" />
              <Text style={styles.sectionTitle}>
                Recommended Hotels ({totalHotels})
              </Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Hotels')}>
              <Text style={styles.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator color={COLORS.teal} />
              <Text style={styles.loadingText}>Fetching live properties...</Text>
            </View>
          ) : hotels.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="cloud-offline-outline" size={24} color={COLORS.muted} />
              <Text style={styles.emptyText}>
                {fetchError || 'Connect backend API on port 4000 to view live hotels.'}
              </Text>
              <TouchableOpacity onPress={() => loadHomeData()} style={styles.retryBtn}>
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            hotels.map((h) => {
              const imgSource = getHotelImageSource(h);
              const saved = Boolean(savedIds[h.id]);
              const rating = h.verifiedRating ? Number(h.verifiedRating).toFixed(1) : `${h.starRating || 4}.5`;
              return (
                <TouchableOpacity
                  key={h.id}
                  onPress={() => navigation.navigate('HotelDetail', { slug: h.slug, name: h.name })}
                  activeOpacity={0.92}
                  style={styles.recCard}
                >
                  <View style={styles.recImgWrap}>
                    <Image source={imgSource} style={styles.recImg} />
                    <View style={styles.ratingBadge}>
                      <Text style={styles.ratingBadgeText}>{rating} ★</Text>
                    </View>
                  </View>

                  <View style={styles.recBody}>
                    <View style={styles.recTopRow}>
                      <Text style={styles.recName} numberOfLines={1}>{h.name}</Text>
                      <TouchableOpacity onPress={() => toggleSaved(h.id)} hitSlop={8}>
                        <Ionicons
                          name={saved ? 'heart' : 'heart-outline'}
                          size={17}
                          color={saved ? '#EF4444' : COLORS.muted}
                        />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.recLocation} numberOfLines={1}>
                      <Ionicons name="location" size={11} color={COLORS.navy} /> {h.city}, {h.state}
                    </Text>

                    {/* Amenity Micro-Icons Row */}
                    <View style={styles.amenityRow}>
                      <Ionicons name="wifi-outline" size={13} color={COLORS.navy} />
                      <Ionicons name="water-outline" size={13} color={COLORS.navy} />
                      <Ionicons name="restaurant-outline" size={13} color={COLORS.navy} />
                      <Ionicons name="car-outline" size={13} color={COLORS.navy} />
                      <Ionicons name="sparkles-outline" size={13} color={COLORS.navy} />
                    </View>

                    <View style={styles.recBottomRow}>
                      <View>
                        <Text style={styles.recPrice}>
                          {h.startingPrice ? formatInr(h.startingPrice) : '₹4,500'}
                          <Text style={styles.recPerNight}> / night</Text>
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => navigation.navigate('HotelDetail', { slug: h.slug, name: h.name })}
                        style={styles.bookNowBtn}
                      >
                        <Text style={styles.bookNowText}>Book Now →</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Weddings & Banquet Venues Live Strip */}
        {eventVenues.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Weddings &amp; Banquet Venues</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Weddings')}>
                <Text style={styles.viewAll}>View All →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {eventVenues.map((ev, idx) => (
                <TouchableOpacity
                  key={ev.id || idx}
                  onPress={() =>
                    ev.slug
                      ? navigation.navigate('HotelDetail', { slug: ev.slug, name: ev.name })
                      : navigation.navigate('Weddings')
                  }
                  style={styles.weddingCard}
                >
                  <Image source={getHotelImageSource(ev)} style={styles.weddingImg} />
                  <View style={styles.weddingBody}>
                    <Text style={styles.weddingTag}>WEDDING &amp; MICE READY</Text>
                    <Text style={styles.weddingName} numberOfLines={1}>{ev.name}</Text>
                    <Text style={styles.weddingCity} numberOfLines={1}>{ev.city || 'Odisha'}, India</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Partner & Concierge Quick Banners */}
        <TouchableOpacity onPress={() => navigation.navigate('PartnerRegister')} style={styles.partnerBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.partnerEyebrow}>FOR HOTEL &amp; VENUE OWNERS</Text>
            <Text style={styles.partnerTitle}>List Your Property on Hotel Travel Mitra</Text>
            <Text style={styles.partnerSub}>OTP-verified onboarding · Partner Dashboard</Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={30} color={COLORS.gold} />
        </TouchableOpacity>
      </ScrollView>

      {/* Destination Picker Modal */}
      <Modal visible={destModalOpen} transparent animationType="slide" onRequestClose={() => setDestModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Destination</Text>
              <TouchableOpacity onPress={() => setDestModalOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.navy} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={customCity}
              onChangeText={setCustomCity}
              placeholder="Type any city or property name..."
              placeholderTextColor={COLORS.muted}
              onSubmitEditing={() => {
                if (customCity.trim()) setDestination(customCity.trim());
                setCustomCity('');
                setDestModalOpen(false);
              }}
              style={styles.modalInput}
            />
            {DESTINATION_OPTIONS.map((city) => (
              <TouchableOpacity
                key={city}
                onPress={() => {
                  setDestination(city);
                  setDestModalOpen(false);
                }}
                style={styles.modalOption}
              >
                <Ionicons name="location-outline" size={16} color={COLORS.teal} />
                <Text style={styles.modalOptionText}>{city}</Text>
                {destination === city && <Ionicons name="checkmark-circle" size={18} color={COLORS.teal} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Guests & Rooms Modal */}
      <Modal visible={guestModalOpen} transparent animationType="fade" onRequestClose={() => setGuestModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Guests &amp; Rooms</Text>
              <TouchableOpacity onPress={() => setGuestModalOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.navy} />
              </TouchableOpacity>
            </View>
            {[
              { label: 'Guests (Adults)', val: adults, set: setAdults, min: 1, max: 20 },
              { label: 'Rooms', val: rooms, set: setRooms, min: 1, max: 10 },
            ].map((row) => (
              <View key={row.label} style={styles.counterRow}>
                <Text style={styles.counterLabel}>{row.label}</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity
                    onPress={() => row.set(Math.max(row.min, row.val - 1))}
                    style={styles.counterBtn}
                  >
                    <Text style={styles.counterBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterVal}>{row.val}</Text>
                  <TouchableOpacity
                    onPress={() => row.set(Math.min(row.max, row.val + 1))}
                    style={styles.counterBtn}
                  >
                    <Text style={styles.counterBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            <TouchableOpacity onPress={() => setGuestModalOpen(false)} style={styles.modalDoneBtn}>
              <Text style={styles.modalDoneText}>Apply Selection</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Hamburger Quick Menu Modal */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Hotel Travel Mitra Menu</Text>
              <TouchableOpacity onPress={() => setMenuOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.navy} />
              </TouchableOpacity>
            </View>
            {[
              { label: 'Browse All Hotels', icon: 'bed-outline' as const, go: () => navigation.navigate('Hotels') },
              { label: 'Weddings & Banquets', icon: 'sparkles-outline' as const, go: () => navigation.navigate('Weddings') },
              { label: 'My Bookings & Profile', icon: 'person-outline' as const, go: () => navigation.navigate('Account') },
              { label: 'Partner Registration', icon: 'business-outline' as const, go: () => navigation.navigate('PartnerRegister') },
              { label: 'Partner Portal', icon: 'briefcase-outline' as const, go: () => navigation.navigate('PartnerDashboard') },
              { label: 'Admin Command Center', icon: 'shield-checkmark-outline' as const, go: () => navigation.navigate('AdminDashboard') },
              { label: 'Concierge Support', icon: 'headset-outline' as const, go: () => navigation.navigate('Support') },
              ...(!user ? [{ label: 'Sign In / Register', icon: 'log-in-outline' as const, go: () => navigation.navigate('Login') }] : []),
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                onPress={() => {
                  setMenuOpen(false);
                  item.go();
                }}
                style={styles.modalOption}
              >
                <Ionicons name={item.icon} size={18} color={COLORS.teal} />
                <Text style={styles.modalOptionText}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.muted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F7FA' },
  scroll: { flex: 1 },
  heroBg: {
    width: '100%',
    minHeight: 335,
    paddingBottom: 68,
    position: 'relative',
  },
  heroBgImg: { resizeMode: 'cover' },
  heroTopWash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(225, 240, 250, 0.72)',
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  headerSideLeft: { width: 72, alignItems: 'flex-start' },
  headerCenterLogo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerActions: { width: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  headerSearchBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(20, 44, 62, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.navy,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  menuBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(20, 44, 62, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroContent: { paddingHorizontal: 16, paddingTop: 10 },
  pillBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#D4B16A',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 4,
    marginBottom: 8,
  },
  pillBadgeText: { color: COLORS.white, fontSize: 10.5, fontWeight: '800' },
  heroHeadline: {
    fontSize: 27,
    fontWeight: '900',
    color: COLORS.navy,
    lineHeight: 31,
    letterSpacing: -0.4,
  },
  scriptWrap: { alignSelf: 'flex-start', marginTop: 2 },
  heroScript: {
    fontSize: 28,
    fontWeight: '900',
    fontStyle: 'italic',
    color: COLORS.teal,
    letterSpacing: -0.3,
  },
  goldUnderline: {
    height: 3,
    width: 145,
    backgroundColor: COLORS.gold,
    borderRadius: 3,
    marginTop: 1,
  },
  heroDesc: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
    lineHeight: 17,
    maxWidth: '72%',
  },
  bookingCard: {
    marginHorizontal: 14,
    marginTop: -48,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 12,
    gap: 9,
    elevation: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
  },
  modeRow: { flexDirection: 'row', gap: 6 },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 5,
  },
  modeTabActive: { backgroundColor: COLORS.royalBlue },
  modeTabText: { fontSize: 10, fontWeight: '700', color: COLORS.navy },
  modeTabTextActive: { color: COLORS.white },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: '#FAFCFF',
  },
  inputBoxText: { flex: 1, fontSize: 13.5, fontWeight: '700', color: COLORS.navy },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FAFCFF',
  },
  dateCol: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateDivider: { width: 1, height: 26, backgroundColor: '#E2E8F0', marginHorizontal: 8 },
  dateLabel: { fontSize: 10, color: COLORS.muted, fontWeight: '600' },
  dateValue: { fontSize: 12.5, fontWeight: '800', color: COLORS.navy },
  searchCta: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.royalBlue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  ctaShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 65,
    backgroundColor: 'rgba(255,255,255,0.22)',
    transform: [{ skewX: '-20deg' }],
  },
  searchCtaText: { color: COLORS.white, fontSize: 14.5, fontWeight: '800' },
  quickCatRow: { paddingHorizontal: 14, paddingTop: 14, gap: 9 },
  quickCatCard: {
    width: 72,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  quickCatIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCatText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.navy,
    textAlign: 'center',
    lineHeight: 13,
  },
  section: { paddingHorizontal: 14, marginTop: 20 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: COLORS.navy },
  sectionSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  viewAll: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  flexBanner: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  flexBannerBadge: {
    backgroundColor: '#FFF4ED',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    alignItems: 'center',
  },
  flexBannerBadgeTop: { fontSize: 10, fontWeight: '900', color: '#EA580C', letterSpacing: 0.8 },
  flexBannerBadgeSub: { fontSize: 9, fontWeight: '800', color: COLORS.navy },
  flexBannerTitle: { fontSize: 12.5, fontWeight: '900', color: COLORS.navy },
  flexBannerSub: { fontSize: 11, color: COLORS.muted, marginTop: 1 },
  budgetCard: {
    width: 118,
    height: 132,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: COLORS.navy,
  },
  budgetImg: { width: '100%', height: '100%' },
  budgetOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
    backgroundColor: 'rgba(16, 37, 58, 0.72)',
  },
  budgetTag: { fontSize: 9.5, fontWeight: '800', color: '#FDE68A', letterSpacing: 0.8 },
  budgetPrice: { fontSize: 16, fontWeight: '900', color: '#FFFFFF', marginTop: 1 },
  offerBannerCard: {
    height: 138,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.navy,
  },
  offerBannerImg: { width: '100%', height: '100%' },
  offerBannerOverlay: {
    position: 'absolute',
    inset: 0,
    padding: 14,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(16, 37, 58, 0.58)',
  },
  offerLivePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EA580C',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  offerLiveText: { fontSize: 9.5, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.8 },
  offerBannerTitle: { fontSize: 15, fontWeight: '900', color: '#FFFFFF', lineHeight: 20 },
  offerBannerSub: { fontSize: 11, color: '#E2E8F0', marginTop: 2 },
  destCard: {
    width: 122,
    height: 112,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: COLORS.navy,
  },
  destImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  heartCircle: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  destBottomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.56)',
  },
  destName: { color: COLORS.white, fontSize: 12, fontWeight: '800', flex: 1 },
  loadingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: { fontSize: 12, color: COLORS.muted },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 12, color: COLORS.muted, textAlign: 'center' },
  retryBtn: { backgroundColor: COLORS.teal, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  retryBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  recCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    gap: 11,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  recImgWrap: { width: 112, height: 104, borderRadius: 12, overflow: 'hidden' },
  recImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  ratingBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#16A34A',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ratingBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '900' },
  recBody: { flex: 1, justifyContent: 'space-between' },
  recTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  recName: { flex: 1, fontSize: 14.5, fontWeight: '900', color: COLORS.navy },
  recLocation: { fontSize: 11, color: COLORS.muted, marginTop: 1 },
  amenityRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 4 },
  recBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recPrice: { fontSize: 15, fontWeight: '900', color: COLORS.navy },
  recPerNight: { fontSize: 10.5, fontWeight: '500', color: COLORS.muted },
  bookNowBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  bookNowText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  weddingCard: {
    width: 190,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  weddingImg: { width: '100%', height: 96, resizeMode: 'cover' },
  weddingBody: { padding: 9 },
  weddingTag: { fontSize: 9, fontWeight: '800', color: COLORS.teal, letterSpacing: 0.6 },
  weddingName: { fontSize: 13, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  weddingCity: { fontSize: 11, color: COLORS.muted, marginTop: 1 },
  partnerBanner: {
    marginHorizontal: 14,
    marginTop: 20,
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  partnerEyebrow: { color: COLORS.gold, fontSize: 9.5, fontWeight: '800', letterSpacing: 1.2 },
  partnerTitle: { color: COLORS.white, fontSize: 14.5, fontWeight: '800', marginTop: 2 },
  partnerSub: { color: '#CBD5E1', fontSize: 11, marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    paddingBottom: 28,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: { fontSize: 17, fontWeight: '900', color: COLORS.navy },
  modalInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13.5,
    color: COLORS.navy,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalOptionText: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.navy },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  counterLabel: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  counterControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  counterBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  counterVal: { fontSize: 15, fontWeight: '800', color: COLORS.navy, minWidth: 22, textAlign: 'center' },
  modalDoneBtn: {
    backgroundColor: COLORS.teal,
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  modalDoneText: { color: COLORS.white, fontSize: 14, fontWeight: '800' },
});
