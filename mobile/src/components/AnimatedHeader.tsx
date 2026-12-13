import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { TravelMitraLogo } from './TravelMitraLogo';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AnimatedHeaderProps {
  title?: string;
  subtitle?: string;
  canGoBack?: boolean;
  onGoBack?: () => void;
  navigation: any;
}

export function AnimatedHeader({
  title,
  subtitle,
  canGoBack = false,
  onGoBack,
  navigation,
}: AnimatedHeaderProps) {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const enterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const shimmerLoop = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 3200,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    );
    shimmerLoop.start();

    return () => shimmerLoop.stop();
  }, []);

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH * 0.45, SCREEN_WIDTH * 1.05],
  });

  const handleProfilePress = () => {
    if (!user) {
      navigation.navigate('Login');
      return;
    }
    navigation.navigate('MainTabs', { screen: 'Account' });
  };

  const initials = (user?.fullName || user?.email || 'TM')
    .split(' ')
    .map((p: string) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <Animated.View
        style={[
          styles.wrapper,
          {
            paddingTop: Math.max(insets.top, 8),
            opacity: enterAnim,
          },
        ]}
      >
        <View style={styles.glowOrbLeft} pointerEvents="none" />
        <View style={styles.glowOrbRight} pointerEvents="none" />

        {/* 3-Column Header: Left Action | Centered Logo | Right Profile & Search */}
        <View style={styles.mainRow}>
          <View style={styles.sideLeft}>
            {canGoBack ? (
              <TouchableOpacity
                onPress={onGoBack}
                activeOpacity={0.75}
                style={styles.iconBtn}
                accessibilityLabel="Go back"
              >
                <Ionicons name="chevron-back" size={20} color={COLORS.white} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => setMenuOpen(true)}
                activeOpacity={0.75}
                style={styles.iconBtn}
                accessibilityLabel="Open menu"
              >
                <Ionicons name="menu" size={20} color={COLORS.white} />
              </TouchableOpacity>
            )}
          </View>

          {/* Centered Real Brand Logo */}
          <TouchableOpacity
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
            activeOpacity={0.9}
            style={styles.centerLogoWrap}
          >
            <TravelMitraLogo variant="dark" compact showTagline />
          </TouchableOpacity>

          <View style={styles.sideRight}>
            <TouchableOpacity
              onPress={() => navigation.navigate('MainTabs', { screen: 'Hotels' })}
              activeOpacity={0.75}
              style={styles.iconBtn}
              accessibilityLabel="Search Hotels"
            >
              <Ionicons name="search-outline" size={17} color={COLORS.white} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleProfilePress}
              activeOpacity={0.8}
              style={styles.avatarBtn}
            >
              {user ? (
                user.avatarUrl ? (
                  <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
                ) : (
                  <Text style={styles.avatarInitials}>{initials}</Text>
                )
              ) : (
                <Ionicons name="person-outline" size={16} color={COLORS.gold} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Sub-page Title & Breadcrumb Strip */}
        {(title || subtitle) && (
          <View style={styles.pageBar}>
            <Text style={styles.pageTitle} numberOfLines={1}>
              {title}
            </Text>
            {subtitle && (
              <Text style={styles.pageSub} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>
        )}

        {/* Animated Gold Shimmer Underline */}
        <View style={styles.shimmerTrack}>
          <Animated.View
            style={[
              styles.shimmerBar,
              { transform: [{ translateX: shimmerTranslate }] },
            ]}
          />
        </View>
      </Animated.View>

      {/* Global Navigation Drawer Modal */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <TravelMitraLogo variant="light" compact showTagline />
              <TouchableOpacity onPress={() => setMenuOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.navy} />
              </TouchableOpacity>
            </View>
            {[
              { label: 'Home', icon: 'home-outline' as const, go: () => navigation.navigate('MainTabs', { screen: 'Home' }) },
              { label: 'Hotels & Resorts', icon: 'bed-outline' as const, go: () => navigation.navigate('MainTabs', { screen: 'Hotels' }) },
              { label: 'Weddings & Banquets', icon: 'sparkles-outline' as const, go: () => navigation.navigate('MainTabs', { screen: 'Weddings' }) },
              { label: user ? 'My Profile & Bookings' : 'Sign In / Account', icon: 'person-outline' as const, go: () => navigation.navigate('MainTabs', { screen: 'Account' }) },
              { label: 'Concierge Support', icon: 'headset-outline' as const, go: () => navigation.navigate('MainTabs', { screen: 'Support' }) },
              { label: 'List Your Property', icon: 'business-outline' as const, go: () => navigation.navigate('PartnerRegister') },
              ...(user?.role === 'HOTEL_PARTNER'
                ? [{ label: 'Partner Dashboard', icon: 'briefcase-outline' as const, go: () => navigation.navigate('PartnerDashboard') }]
                : []),
              ...(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
                ? [{ label: 'Admin Command Center', icon: 'shield-checkmark-outline' as const, go: () => navigation.navigate('AdminDashboard') }]
                : []),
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

            {user && (
              <TouchableOpacity
                onPress={() => {
                  setMenuOpen(false);
                  signOut();
                }}
                style={[styles.modalOption, { borderBottomWidth: 0 }]}
              >
                <Ionicons name="log-out-outline" size={18} color="#DC2626" />
                <Text style={[styles.modalOptionText, { color: '#DC2626' }]}>Sign Out</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.navy,
    overflow: 'hidden',
    position: 'relative',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  glowOrbLeft: {
    position: 'absolute',
    top: -36,
    left: -24,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(8, 126, 131, 0.25)',
  },
  glowOrbRight: {
    position: 'absolute',
    top: -40,
    right: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(198, 161, 91, 0.16)',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sideLeft: { width: 74, alignItems: 'flex-start' },
  centerLogoWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sideRight: { width: 74, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(198, 161, 91, 0.2)',
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarInitials: { color: COLORS.white, fontSize: 11, fontWeight: '900' },
  pageBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 5,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  pageTitle: { color: COLORS.white, fontSize: 12.5, fontWeight: '800' },
  pageSub: { color: COLORS.gold, fontSize: 10.5, fontWeight: '700' },
  shimmerTrack: {
    height: 2,
    backgroundColor: 'rgba(198, 161, 91, 0.18)',
    overflow: 'hidden',
  },
  shimmerBar: {
    width: 110,
    height: 2,
    backgroundColor: COLORS.gold,
    borderRadius: 2,
  },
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
    gap: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalOptionText: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.navy },
});
