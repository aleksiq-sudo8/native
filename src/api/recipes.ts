import type { Recipe, RecipeDraft } from '../types';

const API_URL = 'https://dummyjson.com/recipes';

type RecipesResponse = {
  recipes: Recipe[];
};

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Recipe service returned ${response.status}. Please try again.`);
  }

  return response.json() as Promise<T>;
}

export async function fetchRecipes(): Promise<Recipe[]> {
  const data = await request<RecipesResponse>(`${API_URL}?limit=30&sortBy=rating&order=desc`);
  return data.recipes;
}

export async function createRecipe(draft: RecipeDraft, existingIds: number[]): Promise<Recipe> {
  const response = await request<Recipe>(`${API_URL}/add`, {
    method: 'POST',
    body: JSON.stringify(toApiRecipe(draft)),
  });
  const id = existingIds.includes(response.id) ? -Date.now() : response.id;
  return toRecipe(draft, id, response.image);
}

export async function updateRecipe(id: number, draft: RecipeDraft): Promise<Recipe> {
  await request<Recipe>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toApiRecipe(draft)),
  });
  return toRecipe(draft, id, draft.photoUri);
}

export async function deleteRecipe(id: number): Promise<void> {
  await request<Recipe>(`${API_URL}/${id}`, { method: 'DELETE' });
}

function toApiRecipe(draft: RecipeDraft) {
  return {
    name: draft.name,
    ingredients: draft.ingredients,
    instructions: draft.instructions,
    prepTimeMinutes: draft.prepTimeMinutes,
    servings: draft.servings,
    difficulty: draft.difficulty,
    vegetarian: draft.vegetarian,
    image: draft.photoUri,
  };
}

function toRecipe(draft: RecipeDraft, id: number, image?: string): Recipe {
  return {
    ...draft,
    id,
    image: image || 'https://cdn.dummyjson.com/recipe-images/1.webp',
    cookTimeMinutes: 20,
    rating: 0,
    reviewCount: 0,
    cuisine: 'My kitchen',
    mealType: ['My recipes'],
    isLocal: true,
  };
}
