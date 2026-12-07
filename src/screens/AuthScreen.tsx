import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList } from '../types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login' | 'Register'> & {
  mode: 'login' | 'register';
};

export function AuthScreen({ navigation, mode }: Props) {
  const isRegister = mode === 'register';
  const { signIn } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    if (isRegister && name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) await AsyncStorage.setItem(`mise.name.${cleanEmail}`, name.trim());
      await signIn(cleanEmail, password, isRegister ? name.trim() : undefined);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save your session.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.brand}>mise.</Text>
          <Text style={styles.eyebrow}>A LITTLE INSPIRATION, EVERY DAY</Text>
          <Text style={styles.title}>{isRegister ? 'Make room\nfor good food.' : 'Find your next\nfavorite.'}</Text>
          <Text style={styles.description}>
            {isRegister
              ? 'Create your free kitchen and start collecting recipes.'
              : 'Discover something delicious and make it your own.'}
          </Text>

          <View style={styles.form}>
            {isRegister && (
              <View style={styles.field}>
                <Text style={styles.label}>YOUR NAME</Text>
                <TextInput
                  accessibilityLabel="Your name"
                  autoCapitalize="words"
                  autoComplete="name"
                  onChangeText={setName}
                  placeholder="Alex Morgan"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  value={name}
                />
              </View>
            )}
            <View style={styles.field}>
              <Text style={styles.label}>EMAIL</Text>
              <TextInput
                accessibilityLabel="Email"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.muted}
                style={styles.input}
                value={email}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>PASSWORD</Text>
              <TextInput
                accessibilityLabel="Password"
                autoComplete={isRegister ? 'new-password' : 'password'}
                onChangeText={setPassword}
                placeholder="At least 8 characters"
                placeholderTextColor={colors.muted}
                secureTextEntry
                style={styles.input}
                value={password}
              />
            </View>
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={() => void submit()}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed, isSubmitting && styles.disabled]}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.paper} />
              ) : (
                <Text style={styles.primaryButtonText}>{isRegister ? 'Create account' : 'Sign in'}</Text>
              )}
            </Pressable>
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>{isRegister ? 'Already have an account?' : 'New around here?'}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate(isRegister ? 'Login' : 'Register')}
              >
                <Text style={styles.link}>{isRegister ? ' Sign in' : ' Create account'}</Text>
              </Pressable>
            </View>
            <Text style={styles.demoNote}>Demo sign-in: any valid email and an 8+ character password.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 26, paddingTop: 28, paddingBottom: 24 },
  brand: { color: colors.green, fontSize: 34, fontWeight: '900', letterSpacing: -2 },
  eyebrow: { color: colors.orange, fontSize: 10, fontWeight: '800', letterSpacing: 1.8, marginTop: 38 },
  title: { color: colors.ink, fontSize: 40, fontWeight: '800', letterSpacing: -1.5, lineHeight: 44, marginTop: 10 },
  description: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 13, maxWidth: 290 },
  form: { gap: 16, marginTop: 34 },
  field: { gap: 8 },
  label: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 13,
    backgroundColor: colors.paper,
    color: colors.ink,
    paddingHorizontal: 15,
    fontSize: 15,
  },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19 },
  primaryButton: {
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.green,
    marginTop: 2,
  },
  primaryButtonText: { color: colors.paper, fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.65 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 3 },
  switchText: { color: colors.muted, fontSize: 13 },
  link: { color: colors.green, fontSize: 13, fontWeight: '800' },
  demoNote: { color: colors.muted, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 9 },
});
