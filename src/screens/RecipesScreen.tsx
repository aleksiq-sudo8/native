import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../context/RecipesContext';
import type { RootStackParamList, Recipe } from '../types';
import { colors } from '../theme';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

function RecipeCard({ recipe, onPress }: { recipe: Recipe; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image source={{ uri: recipe.photoUri || recipe.image }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <View style={styles.cardEyebrowRow}>
          <Text numberOfLines={1} style={styles.cardEyebrow}>{recipe.cuisine || 'RECIPE'}</Text>
          {recipe.vegetarian && <Text style={styles.vegTag}>PLANT-BASED</Text>}
          {recipe.isLocal && <Text style={styles.mineTag}>YOURS</Text>}
        </View>
        <Text numberOfLines={2} style={styles.cardTitle}>{recipe.name}</Text>
        <Text style={styles.cardMeta}>
          {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min  ·  {recipe.difficulty || 'Easy'}
          {recipe.rating > 0 ? `  ·  ★ ${recipe.rating.toFixed(1)}` : ''}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export function RecipesScreen() {
  const navigation = useNavigation<Navigation>();
  const { user } = useAuth();
  const { recipes, isLoading, isRefreshing, error, refresh } = useRecipes();
  const [search, setSearch] = useState('');
  const shownRecipes = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return recipes;
    return recipes.filter(
      (recipe) =>
        recipe.name.toLowerCase().includes(term) ||
        recipe.cuisine?.toLowerCase().includes(term) ||
        recipe.ingredients.some((ingredient) => ingredient.toLowerCase().includes(term)),
    );
  }, [recipes, search]);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl tintColor={colors.green} colors={[colors.green]} refreshing={isRefreshing} onRefresh={() => void refresh()} />}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>GOOD FOOD, GOOD MOOD</Text>
            <Text style={styles.hello}>Hi {user?.name || 'there'} <Text style={styles.wave}>✳</Text></Text>
          </View>
          <Pressable
            accessibilityLabel="Create a recipe"
            accessibilityRole="button"
            onPress={() => navigation.navigate('RecipeForm')}
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          >
            <Text style={styles.addButtonText}>＋</Text>
          </Pressable>
        </View>

        <Text style={styles.headline}>What sounds{'\n'}good today?</Text>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            accessibilityLabel="Search recipes"
            onChangeText={setSearch}
            placeholder="Search recipes or ingredients"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            style={styles.searchInput}
            value={search}
          />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Recipes to try</Text>
          {!!recipes.length && <Text style={styles.count}>{recipes.length} ideas</Text>}
        </View>

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable accessibilityRole="button" onPress={() => void refresh()}>
              <Text style={styles.retry}>Try again</Text>
            </Pressable>
          </View>
        )}
        {isLoading && recipes.length === 0 ? (
          <View style={styles.loading}><ActivityIndicator color={colors.green} size="large" /><Text style={styles.loadingText}>Finding something delicious…</Text></View>
        ) : shownRecipes.length ? (
          <View style={styles.list}>
            {shownRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onPress={() => navigation.navigate('RecipeDetails', { recipeId: recipe.id })}
              />
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{search ? 'Nothing in the pantry yet' : 'No recipes just yet'}</Text>
            <Text style={styles.emptyText}>{search ? 'Try another ingredient or recipe name.' : 'Pull down to reload or create your own recipe.'}</Text>
          </View>
        )}
        <Text style={styles.attribution}>Recipes provided by DummyJSON</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.7 },
  hello: { color: colors.ink, fontSize: 23, fontWeight: '800', marginTop: 5 },
  wave: { color: colors.orange },
  addButton: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  addButtonText: { color: colors.paper, fontSize: 28, lineHeight: 30, fontWeight: '400' },
  headline: { color: colors.ink, fontSize: 34, fontWeight: '800', letterSpacing: -1.2, lineHeight: 37, marginTop: 29 },
  searchBox: { height: 48, borderRadius: 14, backgroundColor: colors.paper, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, marginTop: 20, borderWidth: 1, borderColor: colors.line },
  searchIcon: { color: colors.green, fontSize: 26, marginRight: 9 },
  searchInput: { flex: 1, color: colors.ink, fontSize: 14, paddingVertical: 0 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 13 },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  count: { color: colors.muted, fontSize: 12 },
  list: { gap: 12 },
  card: { backgroundColor: colors.paper, borderRadius: 17, padding: 10, flexDirection: 'row', alignItems: 'center', minHeight: 104, borderWidth: 1, borderColor: colors.line },
  cardImage: { width: 82, height: 82, borderRadius: 12, backgroundColor: colors.paleGreen },
  cardInfo: { flex: 1, paddingHorizontal: 12 },
  cardEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  cardEyebrow: { color: colors.orange, fontSize: 9, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase', flexShrink: 1 },
  vegTag: { color: colors.green, backgroundColor: colors.paleGreen, fontSize: 7, fontWeight: '800', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 5 },
  mineTag: { color: colors.orange, backgroundColor: '#F8EADF', fontSize: 7, fontWeight: '800', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 5 },
  cardTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', lineHeight: 19, marginTop: 5 },
  cardMeta: { color: colors.muted, fontSize: 10, marginTop: 7 },
  chevron: { color: colors.muted, fontSize: 28, paddingRight: 4 },
  pressed: { opacity: 0.76 },
  errorBox: { backgroundColor: '#F8E9E7', padding: 13, borderRadius: 12, marginBottom: 12, gap: 6 },
  errorText: { color: colors.danger, fontSize: 12, lineHeight: 17 },
  retry: { color: colors.danger, fontSize: 12, fontWeight: '800' },
  loading: { paddingVertical: 54, alignItems: 'center', gap: 12 },
  loadingText: { color: colors.muted, fontSize: 13 },
  empty: { backgroundColor: colors.paper, padding: 22, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  emptyTitle: { color: colors.ink, fontWeight: '800', fontSize: 15 },
  emptyText: { color: colors.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, marginTop: 6 },
  attribution: { color: colors.muted, fontSize: 10, textAlign: 'center', marginTop: 22 },
});
