'use client'

import { useSearchParams } from 'next/navigation'
import { useRouter, usePathname } from '@/services/i18n/navigation'
import { useTranslations } from 'next-intl'

export default function RecipeFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = useTranslations('features.recipes')

  const difficulty = searchParams.get('difficulty') || ''

  function setParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(updates)) {
      if (value === '') {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex flex-wrap gap-4">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">
          {t('difficulty')}
        </label>
        <select
          value={difficulty}
          onChange={(e) =>
            setParams({ difficulty: e.target.value, page: '' })
          }
          className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          <option value="">{t('all')}</option>
          <option value="Easy">{t('easy')}</option>
          <option value="Medium">{t('medium')}</option>
          <option value="Hard">{t('hard')}</option>
        </select>
      </div>
    </div>
  )
}
