import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRecipes } from '../context/RecipesContext';
import type { RootStackParamList } from '../types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipeDetails'>;
export function RecipeDetailsScreen({ route, navigation }: Props) {
  const { recipes, remove } = useRecipes();
  const recipe = recipes.find((item) => item.id === route.params.recipeId);

  async function confirmDelete() {
    if (!recipe) return;
    Alert.alert('Delete this recipe?', 'This recipe will be removed from your kitchen.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void remove(recipe.id)
            .then(() => navigation.popToTop())
            .catch((error: unknown) =>
              Alert.alert('Could not delete recipe', error instanceof Error ? error.message : 'Please try again.'),
            );
        },
      },
    ]);
  }

  if (!recipe) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.notFound}>This recipe is no longer available.</Text>
        <Pressable onPress={() => navigation.goBack()}><Text style={styles.link}>Go back</Text></Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Image source={{ uri: recipe.photoUri || recipe.image }} style={styles.hero} />
        <Text style={styles.eyebrow}>{recipe.cuisine.toUpperCase()}  ·  {recipe.difficulty.toUpperCase()}</Text>
        <Text style={styles.title}>{recipe.name}</Text>
        <Text style={styles.summary}>
          {recipe.prepTimeMinutes} min prep  ·  {recipe.cookTimeMinutes} min cook  ·  Serves {recipe.servings}
          {recipe.rating > 0 ? `  ·  ★ ${recipe.rating.toFixed(1)}` : ''}
        </Text>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('RecipeForm', { recipeId: recipe.id, recipe })}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Text style={styles.editText}>Edit recipe</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void confirmDelete()} style={styles.deleteButton}>
            <Text style={styles.deleteText}>Delete</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          <Text style={styles.sectionNote}>For {recipe.servings} servings</Text>
          {recipe.ingredients.map((ingredient, index) => (
            <View key={`${index}-${ingredient}`} style={styles.ingredientRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.ingredient}>{ingredient}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How to make it</Text>
          {recipe.instructions.map((instruction, index) => (
            <View key={`${index}-${instruction}`} style={styles.stepRow}>
              <Text style={styles.stepNumber}>{String(index + 1).padStart(2, '0')}</Text>
              <Text style={styles.stepText}>{instruction}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFound: { color: colors.ink, fontSize: 15 },
  link: { color: colors.green, fontWeight: '800' },
  content: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 34 },
  hero: { width: '100%', height: 245, borderRadius: 22, backgroundColor: colors.paleGreen },
  eyebrow: { color: colors.orange, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginTop: 20 },
  title: { color: colors.ink, fontSize: 30, lineHeight: 36, letterSpacing: -0.8, fontWeight: '800', marginTop: 7 },
  summary: { color: colors.muted, fontSize: 12, marginTop: 9 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 19 },
  editButton: { backgroundColor: colors.green, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18 },
  editText: { color: colors.paper, fontSize: 13, fontWeight: '800' },
  deleteButton: { backgroundColor: '#F6E8E6', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18 },
  deleteText: { color: colors.danger, fontSize: 13, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  section: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: 25, paddingTop: 18 },
  sectionTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  sectionNote: { color: colors.muted, fontSize: 11, marginTop: 4, marginBottom: 12 },
  ingredientRow: { flexDirection: 'row', paddingVertical: 8, gap: 10 },
  bullet: { color: colors.green, fontSize: 17, lineHeight: 20 },
  ingredient: { color: colors.ink, fontSize: 14, lineHeight: 20, flex: 1 },
  stepRow: { flexDirection: 'row', gap: 13, marginTop: 15 },
  stepNumber: { color: colors.orange, fontSize: 12, fontWeight: '900', paddingTop: 2 },
  stepText: { color: colors.ink, fontSize: 14, lineHeight: 21, flex: 1 },
});
