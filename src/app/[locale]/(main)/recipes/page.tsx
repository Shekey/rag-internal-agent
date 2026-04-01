import { getTranslations } from 'next-intl/server'
import { getRecipes } from '@/features/recipes/actions'
import { AppError } from '@/services/error'
import RecipeCard from '@/features/recipes/components/recipe-card'
import RecipeFilters from '@/features/recipes/components/recipe-filters'
import RecipePagination from '@/features/recipes/components/recipe-pagination'

export default async function RecipesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const t = await getTranslations('pages.recipes')
  const params = await searchParams
  const page = Number(params.page) || 1

  let data
  let recipeError: AppError | null = null

  try {
    data = await getRecipes({
      pagination: { take: 24, skip: (page - 1) * 24 },
    })
  } catch (error) {
    if (error instanceof AppError) {
      recipeError = error
    } else {
      throw error
    }
  }

  const recipes = data?.data || []
  const totalPages = Math.ceil((data?.total || 0) / 24)
  const total = data?.total || 0

  return (
    <div className="min-h-screen py-12 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {t('pageTitle')}
          </h1>
          <p className="text-gray-600">{t('subtitle')}</p>
        </div>

        <RecipeFilters />

        {recipeError ? (
          <div className="text-center py-12 bg-white rounded-lg border border-red-200">
            <p className="text-red-600 font-medium">{t('failedToLoad')}</p>
            <p className="text-sm text-gray-600 mt-2">{recipeError.message}</p>
            {recipeError.code === 'CONFIGURATION' ? (
              <p className="text-xs text-gray-500 mt-4">
                {t('configHint')}
                <br />
                {t('configVars')}
              </p>
            ) : (
              <p className="text-xs text-gray-500 mt-4">{t('tryAgainLater')}</p>
            )}
          </div>
        ) : (
          <>
            <div className="text-sm text-gray-600">
              {t('showing', { count: recipes.length, total })}
            </div>

            {recipes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipes.map((recipe) => (
                  <RecipeCard key={recipe.id} {...recipe} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500">{t('noRecipes')}</p>
                <p className="text-sm text-gray-400 mt-1">{t('adjustFilters')}</p>
              </div>
            )}

            {totalPages > 1 && (
              <RecipePagination page={page} totalPages={totalPages} />
            )}
          </>
        )}
      </div>
    </div>
  )
}
