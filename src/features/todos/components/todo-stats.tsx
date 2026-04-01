'use client'

import { useTranslations } from 'next-intl'

interface TodoStatsProps {
  stats: { total: number; completed: number; pending: number }
}

export default function TodoStats({ stats }: TodoStatsProps) {
  const t = useTranslations('features.todos')
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
        <p className="text-sm text-gray-600">{t('total')}</p>
        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
      </div>
      <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
        <p className="text-sm text-gray-600">{t('completed')}</p>
        <p className="text-2xl font-bold text-success">{stats.completed}</p>
      </div>
      <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
        <p className="text-sm text-gray-600">{t('pending')}</p>
        <p className="text-2xl font-bold text-primary">{stats.pending}</p>
      </div>
    </div>
  )
}
