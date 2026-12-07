import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRecipes } from '../context/RecipesContext';
import type { RecipeDraft, RootStackParamList } from '../types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipeForm'>;
type FieldErrors = Partial<Record<'name' | 'ingredients' | 'instructions' | 'prepTime', string>>;

export function RecipeFormScreen({ route, navigation }: Props) {
  const { recipes, add, edit } = useRecipes();
  const existing = route.params?.recipe ?? (
    route.params?.recipeId ? recipes.find((recipe) => recipe.id === route.params?.recipeId) : undefined
  );
  const [name, setName] = useState(existing?.name ?? '');
  const [ingredients, setIngredients] = useState(existing?.ingredients.join('\n') ?? '');
  const [instructions, setInstructions] = useState(existing?.instructions.join('\n') ?? '');
  const [prepTime, setPrepTime] = useState(String(existing?.prepTimeMinutes ?? 15));
  const [servings, setServings] = useState(existing?.servings ?? 2);
  const [difficulty, setDifficulty] = useState(existing?.difficulty ?? 'Easy');
  const [vegetarian, setVegetarian] = useState(!!existing?.vegetarian);
  const [photoUri, setPhotoUri] = useState<string | undefined>(existing?.photoUri ?? existing?.image);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!route.params?.recipeId;

  async function choosePhoto() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setSubmitError('Allow photo library access in Settings to add a recipe photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
      setSubmitError('');
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : 'Unable to open the photo library.');
    }
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    const ingredientLines = ingredients.split('\n').map((item) => item.trim()).filter(Boolean);
    const instructionLines = instructions.split('\n').map((item) => item.trim()).filter(Boolean);
    const prepValue = Number(prepTime);

    if (name.trim().length < 3) next.name = 'Use at least 3 characters for the recipe name.';
    if (ingredientLines.length < 2) next.ingredients = 'Add at least two ingredients, one per line.';
    if (instructionLines.length < 2) next.instructions = 'Add at least two steps, one per line.';
    if (!Number.isInteger(prepValue) || prepValue < 1 || prepValue > 240) {
      next.prepTime = 'Prep time must be a whole number from 1 to 240 minutes.';
    }
    return next;
  }

  async function saveRecipe() {
    const validationErrors = validate();
    setErrors(validationErrors);
    setSubmitError('');
    if (Object.keys(validationErrors).length) return;

    const draft: RecipeDraft = {
      name: name.trim(),
      ingredients: ingredients.split('\n').map((item) => item.trim()).filter(Boolean),
      instructions: instructions.split('\n').map((item) => item.trim()).filter(Boolean),
      prepTimeMinutes: Number(prepTime),
      servings,
      difficulty,
      vegetarian,
      photoUri,
    };

    setIsSubmitting(true);
    try {
      if (isEditing && route.params?.recipeId) {
        await edit(route.params.recipeId, draft);
        navigation.goBack();
      } else {
        const recipe = await add(draft);
        navigation.replace('RecipeDetails', { recipeId: recipe.id });
      }
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : 'Unable to save recipe.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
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
          <Text style={styles.intro}>A recipe worth keeping starts right here.</Text>

          <Pressable accessibilityRole="button" onPress={() => void choosePhoto()} style={styles.photoButton}>
            {photoUri || existing?.image ? (
              <Image source={{ uri: photoUri || existing?.image }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlus}>＋</Text>
                <Text style={styles.photoLabel}>Add a photo</Text>
              </View>
            )}
          </Pressable>

          <Field label="RECIPE NAME" error={errors.name}>
            <TextInput
              accessibilityLabel="Recipe name"
              onChangeText={setName}
              placeholder="The really good pasta"
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={name}
            />
          </Field>
          <Field label="INGREDIENTS · ONE PER LINE" error={errors.ingredients}>
            <TextInput
              accessibilityLabel="Ingredients"
              multiline
              onChangeText={setIngredients}
              placeholder={'2 cups flour\n1 pinch of salt'}
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.multiline]}
              textAlignVertical="top"
              value={ingredients}
            />
          </Field>
          <Field label="STEPS · ONE PER LINE" error={errors.instructions}>
            <TextInput
              accessibilityLabel="Recipe steps"
              multiline
              onChangeText={setInstructions}
              placeholder={'Bring a large pot of water to a boil.\nAdd the pasta and cook until tender.'}
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.multiline, styles.instructionsInput]}
              textAlignVertical="top"
              value={instructions}
            />
          </Field>
          <Field label="PREP TIME · MINUTES" error={errors.prepTime}>
            <TextInput
              accessibilityLabel="Prep time in minutes"
              keyboardType="number-pad"
              onChangeText={setPrepTime}
              placeholder="15"
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={prepTime}
            />
          </Field>

          <View style={styles.controlCard}>
            <View style={styles.controlHeader}>
              <View>
                <Text style={styles.controlTitle}>Servings</Text>
                <Text style={styles.controlSub}>Adjust for your table</Text>
              </View>
              <Text style={styles.servings}>{servings}</Text>
            </View>
            <Slider
              accessibilityLabel="Number of servings"
              maximumValue={12}
              minimumValue={1}
              minimumTrackTintColor={colors.green}
              maximumTrackTintColor={colors.line}
              onValueChange={(value) => setServings(Math.round(value))}
              step={1}
              style={styles.slider}
              thumbTintColor={colors.green}
              value={servings}
            />
            <View style={styles.rangeLabels}><Text style={styles.rangeText}>1</Text><Text style={styles.rangeText}>12</Text></View>
          </View>

          <View style={styles.controlCard}>
            <View style={styles.switchRow}>
              <View>
                <Text style={styles.controlTitle}>Plant-based</Text>
                <Text style={styles.controlSub}>Mark this recipe vegetarian</Text>
              </View>
              <Switch
                accessibilityLabel="Plant-based recipe"
                onValueChange={setVegetarian}
                thumbColor={colors.paper}
                trackColor={{ false: '#C9CCC5', true: colors.green }}
                value={vegetarian}
              />
            </View>
          </View>

          <View style={styles.controlCard}>
            <Text style={styles.controlTitle}>Difficulty</Text>
            <View style={styles.difficultyRow}>
              {['Easy', 'Medium', 'Hard'].map((level) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: difficulty === level }}
                  key={level}
                  onPress={() => setDifficulty(level)}
                  style={[styles.levelButton, difficulty === level && styles.levelSelected]}
                >
                  <Text style={[styles.levelText, difficulty === level && styles.levelTextSelected]}>{level}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {!!submitError && <Text accessibilityRole="alert" style={styles.submitError}>{submitError}</Text>}
          <Pressable
            accessibilityRole="button"
            disabled={isSubmitting}
            onPress={() => void saveRecipe()}
            style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, isSubmitting && styles.disabled]}
          >
            {isSubmitting ? <ActivityIndicator color={colors.paper} /> : <Text style={styles.saveText}>{isEditing ? 'Save changes' : 'Add to my recipes'}</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, error, children }: React.PropsWithChildren<{ label: string; error?: string }>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {!!error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 9, paddingBottom: 32, gap: 17 },
  intro: { color: colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 1 },
  photoButton: { height: 166, borderRadius: 17, overflow: 'hidden', backgroundColor: colors.paleGreen },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  photoPlus: { color: colors.green, fontSize: 28, lineHeight: 31 },
  photoLabel: { color: colors.green, fontWeight: '700', fontSize: 12 },
  field: { gap: 7 },
  label: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, color: colors.ink, paddingHorizontal: 13, paddingVertical: 11, fontSize: 14 },
  multiline: { height: 98, paddingTop: 12 },
  instructionsInput: { height: 132 },
  fieldError: { color: colors.danger, fontSize: 11, lineHeight: 15 },
  controlCard: { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 14, padding: 14 },
  controlHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  controlTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  controlSub: { color: colors.muted, fontSize: 10, marginTop: 3 },
  servings: { color: colors.green, fontSize: 25, fontWeight: '900' },
  slider: { height: 34, marginTop: 6 },
  rangeLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  rangeText: { color: colors.muted, fontSize: 9 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  difficultyRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  levelButton: { flex: 1, alignItems: 'center', borderRadius: 9, paddingVertical: 9, borderWidth: 1, borderColor: colors.line },
  levelSelected: { backgroundColor: colors.paleGreen, borderColor: colors.green },
  levelText: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  levelTextSelected: { color: colors.green },
  submitError: { color: colors.danger, fontSize: 12, lineHeight: 17 },
  saveButton: { height: 52, borderRadius: 13, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: colors.paper, fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.65 },
});
