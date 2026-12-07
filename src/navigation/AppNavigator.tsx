import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList, MainTabParamList, RootStackParamList } from '../types';
import { AuthScreen } from '../screens/AuthScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { RecipeDetailsScreen } from '../screens/RecipeDetailsScreen';
import { RecipeFormScreen } from '../screens/RecipeFormScreen';
import { RecipesScreen } from '../screens/RecipesScreen';
import { colors } from '../theme';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.cream },
        animation: 'slide_from_right',
      }}
    >
      <AuthStack.Screen name="Login">
        {(props) => <AuthScreen {...props} mode="login" />}
      </AuthStack.Screen>
      <AuthStack.Screen name="Register">
        {(props) => <AuthScreen {...props} mode="register" />}
      </AuthStack.Screen>
    </AuthStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen name="Recipes" component={RecipesScreen} options={{ title: 'Discover' }} />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ title: 'My kitchen' }} />
    </Tabs.Navigator>
  );
}

function MainNavigator() {
  return (
    <RootStack.Navigator
      screenOptions={{
        headerTintColor: colors.ink,
        headerTitleStyle: styles.headerTitle,
        headerBackTitle: 'Back',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.cream },
        contentStyle: { backgroundColor: colors.cream },
      }}
    >
      <RootStack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <RootStack.Screen name="RecipeDetails" component={RecipeDetailsScreen} options={{ title: 'Recipe' }} />
      <RootStack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={({ route }) => ({ title: route.params?.recipeId ? 'Edit recipe' : 'New recipe' })}
      />
    </RootStack.Navigator>
  );
}

export function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user?.token ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
  },
  tabBar: {
    height: 66,
    paddingTop: 7,
    paddingBottom: 9,
    backgroundColor: colors.paper,
    borderTopColor: colors.line,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
});
