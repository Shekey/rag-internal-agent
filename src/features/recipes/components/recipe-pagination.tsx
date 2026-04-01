'use client'

import { useSearchParams } from 'next/navigation'
import { useRouter, usePathname } from '@/services/i18n/navigation'
import { useTranslations } from 'next-intl'

interface RecipePaginationProps {
  page: number
  totalPages: number
}

export default function RecipePagination({
  page,
  totalPages,
}: RecipePaginationProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = useTranslations('features.recipes')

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
    <div className="flex items-center justify-center gap-4">
      <button
        onClick={() => {
          const prev = Math.max(1, page - 1)
          setParams({ page: prev === 1 ? '' : String(prev) })
        }}
        disabled={page === 1}
        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {t('previous')}
      </button>

      <span className="text-sm text-gray-600">
        {t('pageOf', { current: page, total: totalPages })}
      </span>

      <button
        onClick={() => {
          setParams({ page: String(Math.min(totalPages, page + 1)) })
        }}
        disabled={page === totalPages}
        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {t('next')}
      </button>
    </div>
  )
}
