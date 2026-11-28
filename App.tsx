import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { RecipesProvider } from './src/context/RecipesContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { colors } from './src/theme';

function AppContent() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <Text style={styles.logo}>mise.</Text>
        <ActivityIndicator color={colors.green} size="large" />
      </View>
    );
  }

  return (
    <RecipesProvider>
      <AppNavigator />
    </RecipesProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
    gap: 18,
  },
  logo: {
    color: colors.ink,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -2,
  },
});
