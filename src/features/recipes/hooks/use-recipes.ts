'use client';

import { useQuery } from '@tanstack/react-query';
import { getRecipes } from '../actions';
import type { RecipeFilters, RecipePagination, RecipeSort, RecipeResponse } from '../domain';

// Query Hooks

export interface UseRecipesOptions {
  filters?: RecipeFilters;
  pagination?: RecipePagination;
  sort?: RecipeSort;
}

/**
 * React Query hook to fetch recipes.
 * Handles loading, error, and data states with automatic caching.
 */
export function useRecipes(options: UseRecipesOptions = {}) {
  return useQuery<RecipeResponse>({
    queryKey: ['recipes', options.filters, options.pagination, options.sort],
    queryFn: () =>
      getRecipes({
        filters: options.filters,
        pagination: options.pagination,
        sort: options.sort,
      }),
  });
}
