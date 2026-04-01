'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter, usePathname } from '@/services/i18n/navigation';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ROUTE_CONFIG, getPath } from '@/services/route-config';
import { routing } from '@/services/i18n/routing';

export default function Nav() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('shared.nav');
  const { user, isAuthenticated, isLoading: isAuthLoading, logout, hasMembership } = useAuth();

  const visibleRoutes = ROUTE_CONFIG.filter((entry) => {
    if (!entry.inNav || entry.meta?.hidden) return false

    // Check if all guards pass
    return entry.guards.every((guard) => {
      if (guard.type === 'auth') return isAuthenticated
      if (guard.type === 'membership') return hasMembership
      return true
    })
  });

  const handleLogout = async () => {
    await logout();
    router.replace(getPath('LOGIN'));
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-6">
            <Link href={getPath('HOME')} className="text-lg font-semibold text-gray-900 py-2">
              {t('appName')}
            </Link>
          </div>
          {isAuthLoading ? (
            <>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-4 w-14 bg-gray-200 rounded animate-pulse"
                  aria-hidden
                />
              ))}
            </>
          ) : (
            visibleRoutes.map((entry) => (
              <Link
                key={entry.key}
                href={entry.path}
                className="text-sm font-medium text-gray-600 hover:text-primary transition-colors"
              >
                {t(entry.labelKey)}
              </Link>
            ))
          )}
        </div>

        <div className="flex items-center gap-3">
          {routing.locales.length > 1 && (
            <span className="flex items-center gap-1 text-sm text-gray-500">
              {routing.locales.map((loc) =>
                loc === locale ? (
                  <span key={loc} className="font-medium text-gray-700">
                    {loc.toUpperCase()}
                  </span>
                ) : (
                  <Link
                    key={loc}
                    href={pathname}
                    locale={loc}
                    className="hover:text-primary transition-colors"
                  >
                    {loc.toUpperCase()}
                  </Link>
                ),
              )}
            </span>
          )}
          {isAuthLoading ? (
            <div className="flex items-center gap-3" aria-busy aria-label={t('loading')}>
              <div className="h-8 w-32 bg-gray-200 rounded-full animate-pulse" />
              <div className="h-8 w-20 bg-gray-200 rounded-md animate-pulse" />
            </div>
          ) : user ? (
            <>
              <span className="text-sm font-medium text-gray-900 bg-gray-100 px-3 py-1 rounded-full">
                {user.email}
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:border-error hover:text-error transition-colors"
              >
                {t('logout')}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href={getPath('REGISTER')}
                className="px-6 py-2.5 text-sm font-medium text-white bg-primary rounded-md shadow-sm hover:bg-primary/90 transition-colors"
              >
                {t('getStarted')}
              </Link>
              <Link
                href={getPath('LOGIN')}
                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
              >
                {t('signIn')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
