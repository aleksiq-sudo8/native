export type Recipe = {
  id: number;
  name: string;
  image: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: string;
  rating: number;
  reviewCount: number;
  cuisine: string;
  mealType: string[];
  vegetarian?: boolean;
  photoUri?: string;
  isLocal?: boolean;
};

export type RecipeDraft = Pick<
  Recipe,
  'name' | 'ingredients' | 'instructions' | 'prepTimeMinutes' | 'servings' | 'difficulty' | 'vegetarian'
> & {
  photoUri?: string;
};

export type AuthUser = {
  name: string;
  email: string;
  token: string;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  RecipeDetails: { recipeId: number };
  RecipeForm: { recipeId?: number; recipe?: Recipe } | undefined;
};

export type MainTabParamList = {
  Recipes: undefined;
  Profile: undefined;
};
