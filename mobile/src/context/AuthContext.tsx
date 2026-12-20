import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mobileApi, REFRESH_KEY, TOKEN_KEY, USER_KEY } from '../services/api';

export type MobileUser = {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: string;
  avatarUrl?: string | null;
  isEmailVerified?: boolean;
};

type AuthContextValue = {
  user: MobileUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<MobileUser>;
  signInWithOtp: (email: string, otp: string) => Promise<MobileUser>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(USER_KEY);
        if (stored) setUser(JSON.parse(stored));
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        if (token) {
          const me = await mobileApi.getMe();
          if (me?.user) {
            setUser(me.user);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(me.user));
          }
        }
      } catch {
        // Keep offline/logged-out state cleanly
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistLoginResponse = async (res: any) => {
    const token = res?.accessToken || res?.data?.accessToken;
    const refresh = res?.refreshToken || res?.data?.refreshToken;
    const u = res?.user || res?.data?.user;
    if (!token || !u) throw new Error('Invalid login response from server.');
    await AsyncStorage.setItem(TOKEN_KEY, token);
    if (refresh) await AsyncStorage.setItem(REFRESH_KEY, refresh);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u as MobileUser;
  };

  const signIn = async (email: string, password: string) => {
    const res = await mobileApi.login(email.trim().toLowerCase(), password);
    return persistLoginResponse(res);
  };

  const signInWithOtp = async (email: string, otp: string) => {
    const res = await mobileApi.verifyLoginOtp(email.trim().toLowerCase(), otp.trim());
    return persistLoginResponse(res);
  };

  const signOut = async () => {
    await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY, USER_KEY]);
    setUser(null);
  };

  const refreshUser = async () => {
    const me = await mobileApi.getMe();
    if (me?.user) {
      setUser(me.user);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(me.user));
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signInWithOtp, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
