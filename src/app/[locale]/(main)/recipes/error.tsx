'use client'

import { useTranslations } from 'next-intl'

export default function ErrorPage({ error }: { error: Error }) {
  const t = useTranslations('pages.recipes')
  return (
    <div className="min-h-screen py-12 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {t('pageTitle')}
          </h1>
        </div>

        <div className="text-center py-12 bg-white rounded-lg border border-red-200 mt-8">
          <p className="text-red-600 font-medium">{t('failedToLoad')}</p>
          <p className="text-sm text-gray-600 mt-2">{error.message}</p>
          <p className="text-xs text-gray-500 mt-4">{t('tryAgainLater')}</p>
        </div>
      </div>
    </div>
  )
}
