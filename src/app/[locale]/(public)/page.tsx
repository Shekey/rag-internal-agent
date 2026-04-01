import { Link } from '@/services/i18n/navigation'
import { getTranslations } from 'next-intl/server'
import { getSessionUser } from '@/services/session'
import { getPath } from '@/services/route-config'

export default async function Home() {
  const user = await getSessionUser()
  const t = await getTranslations('pages.home')
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">{t('title')}</h1>
        <p className="text-lg text-gray-600 max-w-xl mb-10">{t('subtitle')}</p>

        <div className="flex gap-4 mb-14">
          {!user ? (
            <>
              <Link
                href={getPath('REGISTER')}
                className="px-6 py-2.5 text-sm font-medium text-white bg-primary rounded-md shadow-sm hover:bg-primary/90 transition-colors"
              >
                {t('getStarted')}
              </Link>
              <Link
                href={getPath('LOGIN')}
                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-100 transition-colors"
              >
                {t('signIn')}
              </Link>
            </>
          ) : (
            <Link
              href={getPath('TODOS')}
              className="px-6 py-2.5 text-sm font-medium text-white bg-primary rounded-md shadow-sm hover:bg-primary/90 transition-colors"
            >
              {t('goToTodos')}
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full">
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm text-left">
            <h3 className="font-semibold text-gray-900 mb-1">{t('todosTitle')}</h3>
            <p className="text-sm text-gray-600">{t('todosDesc')}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm text-left">
            <h3 className="font-semibold text-gray-900 mb-1">{t('contactsTitle')}</h3>
            <p className="text-sm text-gray-600">{t('contactsDesc')}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm text-left">
            <h3 className="font-semibold text-gray-900 mb-1">{t('recipesTitle')}</h3>
            <p className="text-sm text-gray-600">{t('recipesDesc')}</p>
          </div>
        </div>
      </main>
    </div>
  )
}
