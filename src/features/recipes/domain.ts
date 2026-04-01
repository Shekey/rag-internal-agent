import type { z } from 'zod';
import {
  recipeClient,
  type FetchRecipesOptions,
} from '@/db/clients/recipes';
import { ApiError } from '@/db/clients/base';
import { AppError } from '@/services/error';
import {
  RecipeImageFormatSchema,
  RecipeImageSchema,
  RecipeServingsSchema,
  RecipeSchema,
  RecipePaginationSchema,
  RecipeSortSchema,
  RecipeFiltersSchema,
  RecipeResponseSchema,
} from './validation';

// Types

export type RecipeImageFormat = z.infer<typeof RecipeImageFormatSchema>;
export type RecipeImage = z.infer<typeof RecipeImageSchema>;
export type RecipeServings = z.infer<typeof RecipeServingsSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;
export type RecipePagination = z.infer<typeof RecipePaginationSchema>;
export type RecipeSort = z.infer<typeof RecipeSortSchema>;
export type RecipeFilters = z.infer<typeof RecipeFiltersSchema>;
export type RecipeResponse = z.infer<typeof RecipeResponseSchema>;

// Repository

export const recipeRepository = {
  /**
   * Fetch recipes with validation.
   * Validates the response using Zod schemas.
   */
  async fetchRecipes(options: FetchRecipesOptions = {}): Promise<{
    data?: RecipeResponse;
    error?: ApiError | AppError;
  }> {
    // Validate input parameters if provided
    if (options.pagination) {
      const paginationResult = RecipePaginationSchema.safeParse(options.pagination);
      if (!paginationResult.success) {
        return {
          error: new AppError(`Invalid pagination: ${paginationResult.error.message}`, 'VALIDATION'),
        };
      }
    }

    if (options.filters) {
      const filtersResult = RecipeFiltersSchema.safeParse(options.filters);
      if (!filtersResult.success) {
        return {
          error: new AppError(`Invalid filters: ${filtersResult.error.message}`, 'VALIDATION'),
        };
      }
    }

    if (options.sort) {
      const sortResult = RecipeSortSchema.safeParse(options.sort);
      if (!sortResult.success) {
        return {
          error: new AppError(`Invalid sort: ${sortResult.error.message}`, 'VALIDATION'),
        };
      }
    }

    // Fetch from API client
    const result = await recipeClient.fetchRecipes({
      pagination: options.pagination,
      filters: options.filters,
      sort: options.sort,
    });

    if (result.error) {
      return { error: result.error };
    }

    if (!result.data) {
      return { error: new AppError('No data returned from the recipe service.', 'UNKNOWN') };
    }

    // Validate response
    const validationResult = RecipeResponseSchema.safeParse(result.data);
    if (!validationResult.success) {
      return {
        error: new AppError('Unexpected data format from the recipe service.', 'VALIDATION'),
      };
    }

    return { data: validationResult.data };
  },
};
