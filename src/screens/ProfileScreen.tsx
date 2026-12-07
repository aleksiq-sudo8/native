import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../context/RecipesContext';
import { colors } from '../theme';

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { recipes } = useRecipes();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const ownRecipes = recipes.filter((recipe) => recipe.isLocal).length;

  async function logout() {
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (caught) {
      Alert.alert('Could not sign out', caught instanceof Error ? caught.message : 'Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>YOUR SPACE</Text>
        <Text style={styles.title}>My kitchen</Text>
        <View style={styles.profileCard}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.name || '?').slice(0, 1).toUpperCase()}</Text></View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
        <View style={styles.statsCard}>
          <Text style={styles.statsNumber}>{ownRecipes}</Text>
          <Text style={styles.statsLabel}>recipes added by you</Text>
        </View>
        <View style={styles.note}>
          <Text style={styles.noteTitle}>A note about your account</Text>
          <Text style={styles.noteBody}>This is a course-demo account. Your session is saved securely on this device. Recipe changes use the simulated write API from DummyJSON and are also cached locally.</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={isSigningOut}
          onPress={() => void logout()}
          style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
        >
          {isSigningOut ? <ActivityIndicator color={colors.danger} /> : <Text style={styles.logoutText}>Sign out</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  content: { flex: 1, paddingHorizontal: 21, paddingTop: 21 },
  eyebrow: { color: colors.orange, fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  title: { color: colors.ink, fontSize: 32, fontWeight: '800', letterSpacing: -1, marginTop: 6 },
  profileCard: { backgroundColor: colors.paper, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: 'center', padding: 22, marginTop: 24 },
  avatar: { width: 70, height: 70, borderRadius: 24, backgroundColor: colors.paleGreen, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.green, fontSize: 29, fontWeight: '800' },
  name: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: 12 },
  email: { color: colors.muted, fontSize: 12, marginTop: 4 },
  statsCard: { backgroundColor: colors.green, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18, marginTop: 13 },
  statsNumber: { color: colors.paper, fontSize: 26, fontWeight: '900' },
  statsLabel: { color: colors.paper, fontSize: 13, fontWeight: '700' },
  note: { padding: 16, backgroundColor: '#EFEDE5', borderRadius: 14, marginTop: 18 },
  noteTitle: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  noteBody: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 6 },
  logout: { height: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#F6E8E6', marginTop: 'auto', marginBottom: 20 },
  logoutText: { color: colors.danger, fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.7 },
});
