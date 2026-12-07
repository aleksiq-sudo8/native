import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createRecipe, deleteRecipe, fetchRecipes, updateRecipe } from '../api/recipes';
import type { Recipe, RecipeDraft } from '../types';

const STORAGE_KEY = 'mise.recipes';

type SavedRecipes = {
  recipes: Recipe[];
  dirtyIds: number[];
  deletedIds: number[];
};

type RecipesContextValue = {
  recipes: Recipe[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  add: (draft: RecipeDraft) => Promise<Recipe>;
  edit: (id: number, draft: RecipeDraft) => Promise<void>;
  remove: (id: number) => Promise<void>;
};

const RecipesContext = createContext<RecipesContextValue | undefined>(undefined);

export function RecipesProvider({ children }: React.PropsWithChildren) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [dirtyIds, setDirtyIds] = useState<number[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(async (next: SavedRecipes) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setRecipes(next.recipes);
    setDirtyIds(next.dirtyIds);
    setDeletedIds(next.deletedIds);
  }, []);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const remote = await fetchRecipes();
      const current = await AsyncStorage.getItem(STORAGE_KEY);
      const saved = current ? (JSON.parse(current) as SavedRecipes) : { recipes: [], dirtyIds: [], deletedIds: [] };
      const dirty = new Set(saved.dirtyIds);
      const deleted = new Set(saved.deletedIds);
      const locals = saved.recipes.filter((recipe) => recipe.isLocal);
      const merged = remote
        .filter((recipe) => !deleted.has(recipe.id))
        .map((recipe) => (dirty.has(recipe.id) ? saved.recipes.find((item) => item.id === recipe.id) || recipe : recipe));
      const remoteIds = new Set(remote.map((recipe) => recipe.id));
      merged.push(...locals.filter((recipe) => !remoteIds.has(recipe.id)));
      const next = merged.filter((recipe) => !deleted.has(recipe.id));
      const updated: SavedRecipes = { recipes: next, dirtyIds: saved.dirtyIds, deletedIds: saved.deletedIds };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setRecipes(next);
      setDirtyIds(updated.dirtyIds);
      setDeletedIds(updated.deletedIds);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load recipes.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!active || !stored) return;
        const saved = JSON.parse(stored) as SavedRecipes;
        setRecipes(saved.recipes);
        setDirtyIds(saved.dirtyIds);
        setDeletedIds(saved.deletedIds);
      })
      .catch((caught: unknown) => {
        console.error('Unable to restore saved recipes.', caught);
      })
      .finally(() => {
        if (active) void refresh();
      });
    return () => {
      active = false;
    };
  }, [refresh]);

  const value = useMemo<RecipesContextValue>(
    () => ({
      recipes,
      isLoading,
      isRefreshing,
      error,
      refresh,
      async add(draft) {
        const recipe = await createRecipe(draft, recipes.map((item) => item.id));
        const next: SavedRecipes = {
          recipes: [recipe, ...recipes],
          dirtyIds,
          deletedIds: deletedIds.filter((id) => id !== recipe.id),
        };
        await save(next);
        return recipe;
      },
      async edit(id, draft) {
        const updated = await updateRecipe(id, draft);
        const next: SavedRecipes = {
          recipes: recipes.map((recipe) => (recipe.id === id ? updated : recipe)),
          dirtyIds: dirtyIds.includes(id) ? dirtyIds : [...dirtyIds, id],
          deletedIds,
        };
        await save(next);
      },
      async remove(id) {
        await deleteRecipe(id);
        const next: SavedRecipes = {
          recipes: recipes.filter((recipe) => recipe.id !== id),
          dirtyIds: dirtyIds.filter((dirtyId) => dirtyId !== id),
          deletedIds: deletedIds.includes(id) ? deletedIds : [...deletedIds, id],
        };
        await save(next);
      },
    }),
    [deletedIds, dirtyIds, error, isLoading, isRefreshing, recipes, refresh, save],
  );

  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
}

export function useRecipes() {
  const context = useContext(RecipesContext);
  if (!context) throw new Error('useRecipes must be used inside RecipesProvider.');
  return context;
}
