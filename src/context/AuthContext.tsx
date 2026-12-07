import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { AuthUser } from '../types';

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const SESSION_KEY = 'mise.session';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false;
  const session = value as Record<string, unknown>;
  return (
    typeof session.name === 'string' &&
    typeof session.email === 'string' &&
    typeof session.token === 'string' &&
    session.token.length > 0
  );
}

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    SecureStore.getItemAsync(SESSION_KEY)
      .then((saved) => {
        if (!active || !saved) return;
        const session: unknown = JSON.parse(saved);
        if (isAuthUser(session)) setUser(session);
        else return SecureStore.deleteItemAsync(SESSION_KEY);
      })
      .catch(async (error: unknown) => {
        console.error('Unable to restore the saved session.', error);
        await SecureStore.deleteItemAsync(SESSION_KEY);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      async signIn(email, _password, name) {
        const accountName = name?.trim() || (await AsyncStorage.getItem(`mise.name.${email}`)) || email.split('@')[0];
        const session: AuthUser = {
          name: accountName,
          email,
          token: `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        };
        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
        setUser(session);
      },
      async signOut() {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        setUser(null);
      },
    }),
    [isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
