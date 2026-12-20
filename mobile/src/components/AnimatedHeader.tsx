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

  const getPageBadge = (t?: string): { icon: keyof typeof Ionicons.glyphMap; bg: string } => {
    const lower = (t || '').toLowerCase();
    if (lower.includes('hotel') || lower.includes('stay')) return { icon: 'bed', bg: '#0B5ED7' };
    if (lower.includes('wedding') || lower.includes('banquet')) return { icon: 'sparkles', bg: '#0B5ED7' };
    if (lower.includes('admin')) return { icon: 'shield-checkmark', bg: '#0F172A' };
    if (lower.includes('partner')) return { icon: 'briefcase', bg: '#0F172A' };
    if (lower.includes('support')) return { icon: 'headset', bg: '#059669' };
    if (lower.includes('profile') || lower.includes('account') || lower.includes('sign')) {
      return { icon: 'person', bg: '#0B5ED7' };
    }
    return { icon: 'business', bg: '#0B5ED7' };
  };

  const badge = getPageBadge(title);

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
        {/* Clean Single-Row App Navbar (Stays / Inner Pages) */}
        <View style={styles.mainRow}>
          <View style={styles.leftGroup}>
            {canGoBack ? (
              <TouchableOpacity
                onPress={onGoBack}
                activeOpacity={0.75}
                style={styles.iconBtn}
                accessibilityLabel="Go back"
              >
                <Ionicons name="arrow-back" size={20} color="#0F172A" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => setMenuOpen(true)}
                activeOpacity={0.75}
                style={styles.iconBtn}
                accessibilityLabel="Open menu"
              >
                <Ionicons name="menu" size={21} color="#0F172A" />
              </TouchableOpacity>
            )}

            <View style={[styles.pageIconCircle, { backgroundColor: badge.bg }]}>
              <Ionicons name={badge.icon} size={17} color="#FFFFFF" />
            </View>

            <View style={styles.titleBlock}>
              <Text style={styles.pageTitle} numberOfLines={1}>
                {title || 'Hotel Travel Mitra'}
              </Text>
              {subtitle ? (
                <Text style={styles.pageSub} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.sideRight}>
            <TouchableOpacity
              onPress={() => navigation.navigate('MainTabs', { screen: 'Hotels' })}
              activeOpacity={0.75}
              style={styles.searchBtn}
              accessibilityLabel="Search Hotels"
            >
              <Ionicons name="search-outline" size={18} color="#0F172A" />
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
                <Ionicons name="person-outline" size={16} color="#0F172A" />
              )}
            </TouchableOpacity>
          </View>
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
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minWidth: 0,
  },
  pageIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  pageTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  pageSub: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  sideRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFF7ED',
    borderWidth: 1.5,
    borderColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarInitials: { color: '#EA580C', fontSize: 11, fontWeight: '900' },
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
