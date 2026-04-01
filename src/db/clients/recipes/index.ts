import { createApiClient, ApiError, type ApiResult } from '../base';

// Types

export interface RecipeImageFormat {
  Url: string;
  Height: number;
  Width: number;
  MimeType: string;
}

export interface RecipeImage {
  AlternativeText: string | null;
  Title: string | null;
  Formats: RecipeImageFormat[];
}

export interface RecipeAPI {
  id: string;
  title: string;
  description: string | null;
  category: { Title: string } | null;
  difficulty: number;
  preparationTime: number;
  bakingTime: number | null;
  portion: { from: number; to?: number } | null;
  slugs: { slug: string }[] | null;
  images: RecipeImage[] | null;
  dietTypes: string[] | null;
}

export interface RecipePagination {
  take: number;
  skip: number;
}

export interface RecipeSort {
  property: string;
  sorting: 'ASC' | 'DESC';
}

export interface RecipeFilters {
  brand?: string;
  recipeDBIds?: string[];
  slugs?: string[];
  language?: string;
  countryCode?: string;
}

export interface RecipeResponseAPI {
  total: number;
  data: RecipeAPI[];
}

// Recipe Client

export interface FetchRecipesOptions {
  pagination?: RecipePagination;
  filters?: RecipeFilters;
  sort?: RecipeSort;
}

export const recipeClient = {
  async fetchRecipes(options: FetchRecipesOptions = {}): Promise<ApiResult<RecipeResponseAPI>> {
    const baseUrl = process.env.OE_API_URL;
    const apiKey = process.env.OE_API_KEY;
    const marketId = process.env.OE_MARKET_IDENTIFIER;
    const brandId = process.env.OE_BRAND_IDENTIFIER;

    if (!baseUrl) {
      return { error: new ApiError('OE_API_URL environment variable is not set', 500) };
    }
    if (!apiKey) {
      return { error: new ApiError('OE_API_KEY environment variable is not set', 500) };
    }
    if (!marketId) {
      return { error: new ApiError('OE_MARKET_IDENTIFIER environment variable is not set', 500) };
    }
    if (!brandId) {
      return { error: new ApiError('OE_BRAND_IDENTIFIER environment variable is not set', 500) };
    }

    const client = createApiClient(baseUrl, { 'api-key': apiKey });
    const url = `/marketplace/market/${marketId}/brand/${brandId}/recipe/ffap`;

    const body: Record<string, unknown> = {};

    if (options.pagination) {
      body.pagination = options.pagination;
    }

    if (options.filters) {
      const cleanFilters: Record<string, unknown> = {};
      Object.entries(options.filters).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          cleanFilters[key] = value;
        }
      });
      if (Object.keys(cleanFilters).length > 0) {
        body.filter = cleanFilters;
      }
    }

    if (options.sort) {
      body.sort = options.sort;
    }

    return client.execute<RecipeResponseAPI>(url, {
      method: 'POST',
      body,
    });
  },
};
