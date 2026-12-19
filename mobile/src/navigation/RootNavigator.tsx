import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';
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
      screenOptions={({ route }) => ({
        header: ({ options, navigation }) => (
          <AnimatedHeader
            title={options.title || route.name}
            subtitle={tabSubtitles[route.name]}
            navigation={navigation}
          />
        ),
        tabBarActiveTintColor: COLORS.teal,
        tabBarInactiveTintColor: '#64748B',
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontWeight: '800',
          marginBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: '#E2E8F0',
          borderTopWidth: 1,
          height: 64,
          paddingTop: 4,
          paddingBottom: 6,
          elevation: 14,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        tabBarIcon: ({ color, focused }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: focused ? 'home' : 'home-outline',
            Hotels: focused ? 'business' : 'business-outline',
            Weddings: focused ? 'sparkles' : 'sparkles-outline',
            Support: focused ? 'chatbubbles' : 'chatbubbles-outline',
            AdminTab: focused ? 'shield-checkmark' : 'shield-checkmark-outline',
            PartnerTab: focused ? 'briefcase' : 'briefcase-outline',
            Account: focused ? 'person-circle' : 'person-circle-outline',
          };
          return (
            <View style={tabStyles.iconWrap}>
              {focused && <View style={tabStyles.activeBar} />}
              {route.name === 'Account' && user?.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  style={[tabStyles.avatarMini, focused && { borderColor: COLORS.teal }]}
                />
              ) : (
                <Ionicons name={map[route.name] || 'ellipse-outline'} size={21} color={color} />
              )}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false, title: 'Home' }} />
      <Tab.Screen name="Hotels" component={HotelsScreen} options={{ title: 'Hotels' }} />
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
  iconWrap: { alignItems: 'center', justifyContent: 'center', width: 48, paddingTop: 2 },
  activeBar: {
    position: 'absolute',
    top: -5,
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.gold,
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
