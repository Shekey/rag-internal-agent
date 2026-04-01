'use client'

import { usePathname, useRouter } from '@/services/i18n/navigation'
import { useEffect } from 'react'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  ROUTE_CONFIG,
  getPath,
  stripLocalePrefix,
  evaluateGuards,
} from '@/services/route-config'

export function useRouteGuard() {
  const pathname = usePathname()
  const router = useRouter()
  const { isLoading, isAuthenticated, user } = useAuth()

  useEffect(() => {
    if (isLoading) return

    const normalizedPath = stripLocalePrefix(pathname)
    const route = ROUTE_CONFIG.find(
      (entry) => entry.path === normalizedPath || (normalizedPath === '' && entry.path === '/')
    )
    if (!route) return

    if (route.meta?.hidden) {
      const homePath = getPath('HOME')
      if (normalizedPath !== homePath) router.replace(homePath)
      return
    }

    const redirectPath = evaluateGuards(pathname, {
      isAuthenticated,
      hasMembership: user?.hasMembership ?? false,
    })
    if (redirectPath && normalizedPath !== redirectPath) {
      router.replace(redirectPath)
    }
  }, [pathname, isLoading, isAuthenticated, user, router])
}
