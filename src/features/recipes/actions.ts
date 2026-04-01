'use server';

import { recipeService } from '@/services/recipe';
import { AppError } from '@/services/error';
import type {
  RecipeFilters,
  RecipePagination,
  RecipeSort,
  RecipeResponse,
} from './domain';

// Server Actions

export interface GetRecipesOptions {
  filters?: RecipeFilters;
  pagination?: RecipePagination;
  sort?: RecipeSort;
}

/**
 * Get recipes from the OE API.
 * Server action that fetches and validates recipe data.
 */
export async function getRecipes(
  options: GetRecipesOptions = {}
): Promise<RecipeResponse> {
  try {
    const result = await recipeService.getRecipes({
      filters: options.filters,
      pagination: options.pagination,
      sort: options.sort,
    });

    if (result.error) {
      throw result.error;
    }

    if (!result.data) {
      return {
        total: 0,
        data: [],
      };
    }

    return result.data;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to fetch recipes',
      'UNKNOWN'
    );
  }
}
