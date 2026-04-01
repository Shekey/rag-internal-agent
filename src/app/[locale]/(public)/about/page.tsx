import { Link } from '@/services/i18n/navigation'
import { getTranslations } from 'next-intl/server'
import { getPath } from '@/services/route-config'

export default async function About() {
  const t = await getTranslations('pages.about')
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <h1 className="text-4xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-lg text-gray-600">{t('body')}</p>
        <Link
          href={getPath('HOME')}
          className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          {t('backToHome')}
        </Link>
      </div>
    </div>
  )
}
