import { getRecipes } from '@/features/recipes/actions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { RecipeQuerySchema } from '@/features/recipes/validation';
import type { RecipeFilters, RecipePagination, RecipeSort } from '@/features/recipes/domain';

export const GET = createValidatedRouteHandler(
  { 
    auth: 'private',
    query: RecipeQuerySchema 
  },
  async ({ query }) => {
    const pagination: RecipePagination = {
      take: query.limit,
      skip: (query.page - 1) * query.limit,
    };

    const filters: RecipeFilters = {};
    if (query.language) filters.language = query.language;
    if (query.countryCode) filters.countryCode = query.countryCode;
    if (query.recipeDBIds) filters.recipeDBIds = query.recipeDBIds;
    if (query.slugs) filters.slugs = query.slugs;

    const sort: RecipeSort = {
      property: query.sortBy,
      sorting: query.sortOrder,
    };

    const result = await getRecipes({
      filters: Object.keys(filters).length > 0 ? filters : undefined,
      pagination,
      sort,
    });

    return NextResponse.json({
      success: true,
      data: result.data,
      total: result.total,
      page: query.page,
      limit: query.limit,
    });
  }
);
