import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { AnimatedHeader } from '../components/AnimatedHeader';
import { HomeScreen } from '../screens/HomeScreen';
import { HotelsScreen } from '../screens/HotelsScreen';
import { HotelDetailScreen } from '../screens/HotelDetailScreen';
import { WeddingsScreen } from '../screens/WeddingsScreen';
import { SupportScreen } from '../screens/SupportScreen';
import { AccountScreen } from '../screens/AccountScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { PartnerRegisterScreen } from '../screens/PartnerRegisterScreen';
import { PartnerDashboardScreen } from '../screens/PartnerDashboardScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function CustomHotelTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  return (
    <View style={[tabStyles.barWrap, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : typeof options.title === 'string'
              ? options.title
              : route.name;
        const isFocused = state.index === index;
        const isCenter = route.name === 'Weddings';

        const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
          Home: isFocused ? 'home' : 'home-outline',
          Hotels: isFocused ? 'bed' : 'bed-outline',
          Weddings: isFocused ? 'sparkles' : 'sparkles-outline',
          Support: isFocused ? 'headset' : 'headset-outline',
          AdminTab: isFocused ? 'shield-checkmark' : 'shield-checkmark-outline',
          PartnerTab: isFocused ? 'briefcase' : 'briefcase-outline',
          Account: isFocused ? 'person-circle' : 'person-circle-outline',
        };

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        if (isCenter) {
          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              activeOpacity={0.9}
              style={tabStyles.centerSlot}
            >
              <View
                style={[
                  tabStyles.centerCircle,
                  isFocused ? tabStyles.centerCircleActive : tabStyles.centerCircleIdle,
                ]}
              >
                <Ionicons name="sparkles" size={22} color="#FFFFFF" />
              </View>
              <Text
                numberOfLines={1}
                style={[
                  tabStyles.label,
                  tabStyles.centerLabel,
                  { color: isFocused ? '#006CE4' : '#0F172A' },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        }

        const activeColor = '#EA580C';
        const inactiveColor = '#475569';
        const color = isFocused ? activeColor : inactiveColor;

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            activeOpacity={0.8}
            style={tabStyles.tabItem}
          >
            <View style={[tabStyles.iconPill, isFocused && tabStyles.iconPillActive]}>
              {route.name === 'Account' && user?.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  style={[tabStyles.avatarMini, isFocused && { borderColor: activeColor }]}
                />
              ) : (
                <Ionicons name={iconMap[route.name] || 'ellipse-outline'} size={21} color={color} />
              )}
              {(route.name === 'AdminTab' || route.name === 'PartnerTab') && (
                <View style={tabStyles.roleDot} />
              )}
            </View>
            <Text numberOfLines={1} style={[tabStyles.label, { color }]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function MainTabs() {
  const { user } = useAuth();
  const role = (user?.role || '').toUpperCase();
  const isAdmin =
    role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'OPERATIONS_MANAGER' || role === 'SALES_EXECUTIVE';
  const isPartner = role === 'HOTEL_PARTNER' || role === 'BUSINESS_OWNER';

  const tabSubtitles: Record<string, string> = {
    Home: 'Odisha & India · Verified Stays',
    Hotels: '290+ Curated Properties',
    Weddings: 'Mandaps, Lawns & MICE Venues',
    Support: '24×7 Hospitality Concierge',
    AdminTab: 'Super Admin Command Center',
    PartnerTab: 'Business Owner Portal',
    Account: user ? 'Profile, Bookings & Rewards' : 'Sign In or Create Account',
  };

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomHotelTabBar {...props} />}
      screenOptions={({ route }) => ({
        header: ({ options, navigation }) => (
          <AnimatedHeader
            title={options.title || route.name}
            subtitle={tabSubtitles[route.name]}
            navigation={navigation}
          />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false, title: 'Home' }} />
      <Tab.Screen name="Hotels" component={HotelsScreen} options={{ title: 'Stays' }} />
      <Tab.Screen name="Weddings" component={WeddingsScreen} options={{ title: 'Weddings' }} />
      {isAdmin ? (
        <Tab.Screen name="AdminTab" component={AdminDashboardScreen} options={{ title: 'Admin' }} />
      ) : isPartner ? (
        <Tab.Screen name="PartnerTab" component={PartnerDashboardScreen} options={{ title: 'Partner' }} />
      ) : (
        <Tab.Screen name="Support" component={SupportScreen} options={{ title: 'Support' }} />
      )}
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{ title: user ? 'Profile' : 'Sign In' }}
      />
    </Tab.Navigator>
  );
}

const tabStyles = StyleSheet.create({
  barWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 6,
    paddingHorizontal: 4,
    elevation: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconPill: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: '#FFF7ED',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -22,
  },
  centerCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 8,
    shadowColor: '#006CE4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  centerCircleIdle: {
    backgroundColor: '#006CE4',
  },
  centerCircleActive: {
    backgroundColor: '#EA580C',
  },
  centerLabel: {
    marginTop: 2,
    fontWeight: '800',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.1,
  },
  roleDot: {
    position: 'absolute',
    top: 3,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  avatarMini: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
  },
});

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          header: ({ options, navigation, back }) => (
            <AnimatedHeader
              title={typeof options.title === 'string' ? options.title : 'Hotel Travel Mitra'}
              canGoBack={Boolean(back)}
              onGoBack={() => navigation.goBack()}
              navigation={navigation}
            />
          ),
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="HotelDetail"
          component={HotelDetailScreen}
          options={({ route }: any) => ({ title: route?.params?.name || 'Property Details' })}
        />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Guest Registration' }} />
        <Stack.Screen name="PartnerRegister" component={PartnerRegisterScreen} options={{ title: 'Business Registration' }} />
        <Stack.Screen name="PartnerDashboard" component={PartnerDashboardScreen} options={{ title: 'Partner Portal' }} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: 'Admin Command Center' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
