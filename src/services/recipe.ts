import type { FetchRecipesOptions } from '@/db/clients/recipes';
import { ApiError } from '@/db/clients/base';
import { recipeRepository, type RecipeResponse, type RecipeImage } from '@/features/recipes/domain';
import { errorService, type AppError } from '@/services/error';

export const recipeService = {
  async getRecipes(options: FetchRecipesOptions = {}): Promise<{
    data?: RecipeResponse;
    error?: AppError;
  }> {
    const result = await recipeRepository.fetchRecipes(options);
    if (result.error) {
      if (result.error instanceof ApiError) {
        return { error: errorService.mapApiError(result.error, 'Recipe service') };
      }
      return { error: result.error as AppError };
    }
    return { data: result.data };
  },
};

/**
 * Get the best image URL from a recipe's images array.
 * Prefers medium-sized images (400-800px width).
 */
export function getRecipeImage(images: RecipeImage[]): string | null {
  if (!images?.length) return null;
  const firstImage = images[0];
  if (!firstImage?.Formats?.length) return null;

  const format =
    firstImage.Formats.find((f) => f.Width >= 400 && f.Width <= 800) ||
    firstImage.Formats[0];
  return format?.Url || null;
}
