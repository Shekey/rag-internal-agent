'use client'

import { useTranslations } from 'next-intl'
import type { Recipe } from '@/features/recipes/domain'
import { formatTime } from '@/services/utils'
import { getRecipeImage } from '@/services/recipe'
import Image from 'next/image'

const DIFFICULTY_KEYS: Record<string, 'easy' | 'medium' | 'hard'> = {
  easy: 'easy',
  medium: 'medium',
  hard: 'hard',
}

export default function RecipeCard({
  title,
  description,
  images,
  preparationTime,
  totalTime,
  servings,
  difficulty,
  dietType,
}: Recipe) {
  const t = useTranslations('features.recipes')
  const imageUrl = getRecipeImage(images)
  const difficultyKey = DIFFICULTY_KEYS[difficulty.toLowerCase()]
  const difficultyLabel = difficultyKey
    ? t(difficultyKey)
    : t('unknown')

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="relative h-48 bg-gray-100">
        {imageUrl ? (
          <Image
            width={100}
            height={100}
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <span className="text-4xl">🍽️</span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <h3 className="text-lg font-bold text-gray-900 line-clamp-2">{title}</h3>

        <p className="text-sm text-gray-600 line-clamp-3">{description}</p>

        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            ⏱️ {t('prep', { time: formatTime(preparationTime) })}
          </span>
          <span className="flex items-center gap-1">
            🕐 {t('totalTime', { time: formatTime(totalTime) })}
          </span>
          <span className="flex items-center gap-1">
            👥{' '}
            {servings.from === servings.to
              ? t('servings', { count: servings.from })
              : t('servingsRange', {
                  from: servings.from,
                  to: servings.to,
                })}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              difficulty.toLowerCase() === 'easy'
                ? 'bg-green-100 text-green-800'
                : difficulty.toLowerCase() === 'medium'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
            }`}
          >
            {difficultyLabel}
          </span>
          {dietType.slice(0, 2).map((diet) => (
            <span
              key={diet}
              className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
              {diet}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
