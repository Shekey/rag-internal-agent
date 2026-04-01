// Single source of truth for route definitions.
// Array (not keyed object) — order is nav order.
// Guard is a declarative string; no guard (null) means public.
// Use getPath(key) instead of hardcoding path strings.
// RouteEntry is derived from ROUTE_CONFIG so the config is the single source of truth.

import { routing } from '@/services/i18n/routing'

export type GuardType = 'auth' | 'membership'

export interface GuardEntry {
  type: GuardType
  redirectTo: RouteKey
}

/**
 * guards: ordered array of guard entries. Each guard is evaluated left-to-right.
 * The first failing guard wins and redirects to its redirectTo target.
 * successRedirect / failureRedirect are in REDIRECT_CONFIG (global).
 */
const ROUTE_CONFIG_DATA = [
  {
    key: 'HOME',
    path: '/',
    labelKey: 'home',
    guards: [],
    inNav: false,
  },
  {
    key: 'LOGIN',
    path: '/login',
    labelKey: 'login',
    guards: [],
    inNav: false,
  },
  {
    key: 'REGISTER',
    path: '/register',
    labelKey: 'register',
    guards: [],
    inNav: false,
  },
  {
    key: 'ABOUT',
    path: '/about',
    labelKey: 'about',
    guards: [],
    inNav: true,
  },
  {
    key: 'TODOS',
    path: '/todos',
    labelKey: 'todos',
    guards: [{ type: 'auth', redirectTo: 'HOME' }],
    inNav: true,
  },
  {
    key: 'CONTACTS',
    path: '/contacts',
    labelKey: 'contacts',
    guards: [{ type: 'auth', redirectTo: 'HOME' }],
    inNav: true,
  },
  {
    key: 'RECIPES',
    path: '/recipes',
    labelKey: 'recipes',
    guards: [{ type: 'auth', redirectTo: 'HOME' }],
    inNav: true,
  },
  {
    key: 'PREMIUM',
    path: '/premium',
    labelKey: 'premium',
    guards: [
      { type: 'auth', redirectTo: 'LOGIN' },
      { type: 'membership', redirectTo: 'HOME' },
    ],
    inNav: true,
  },
] as const

export type RouteKey = (typeof ROUTE_CONFIG_DATA)[number]['key']

export type RouteEntry = (typeof ROUTE_CONFIG_DATA)[number] & {
  meta?: Record<string, unknown>
}

export const ROUTE_CONFIG: readonly RouteEntry[] = ROUTE_CONFIG_DATA

export const DEFAULT_REDIRECT: RouteKey = 'HOME'

/** Global redirect targets. Used by getRedirectPath; auth routes (LOGIN, REGISTER) use auth* keys. */
export const REDIRECT_CONFIG = {
  defaultSuccessRedirect: 'HOME' as RouteKey,
  defaultFailureRedirect: 'HOME' as RouteKey,
  authSuccessRedirect: 'TODOS' as RouteKey,
  authFailureRedirect: 'HOME' as RouteKey,
} as const

/**
 * Returns the path for a route key. Use this instead of magic strings.
 */
export function getPath(key: RouteKey): string {
  const entry = ROUTE_CONFIG.find((e) => e.key === key)
  if (!entry) throw new Error(`Unknown route key: ${key}`)
  return entry.path
}


export type RedirectKind = 'successRedirect' | 'failureRedirect'

const AUTH_ROUTE_KEYS: RouteKey[] = ['LOGIN', 'REGISTER']

/**
 * Returns the path to redirect to for success or failure. Uses REDIRECT_CONFIG: auth routes
 * (LOGIN, REGISTER) use authSuccessRedirect / authFailureRedirect; all others use defaultSuccessRedirect / defaultFailureRedirect.
 */
export function getRedirectPath(routeKey: RouteKey, kind: RedirectKind): string {
  const isAuthRoute = AUTH_ROUTE_KEYS.includes(routeKey)
  const targetKey =
    kind === 'successRedirect'
      ? isAuthRoute
        ? REDIRECT_CONFIG.authSuccessRedirect
        : REDIRECT_CONFIG.defaultSuccessRedirect
      : isAuthRoute
        ? REDIRECT_CONFIG.authFailureRedirect
        : REDIRECT_CONFIG.defaultFailureRedirect
  return getPath(targetKey)
}

/**
 * Strips locale prefix from pathname so it can be matched against ROUTE_CONFIG paths.
 */
export function stripLocalePrefix(pathname: string): string {
  const locales = routing.locales as readonly string[]
  for (const locale of locales) {
    if (pathname === `/${locale}`) return '/'
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 2)
  }
  return pathname
}

/**
 * Returns true if the path (after stripping locale) is a public route (no guards).
 */
export function isPublicPath(pathname: string): boolean {
  const normalized = stripLocalePrefix(pathname)
  const entry = ROUTE_CONFIG.find((e) => e.path === normalized || (normalized === '' && e.path === '/'))
  if (!entry) return false
  return !entry.guards || entry.guards.length === 0
}

/**
 * Evaluates the guard pipeline for a pathname.
 * Returns the redirect *path string* for the first failing guard, or null (all pass).
 */
export function evaluateGuards(
  pathname: string,
  context: { isAuthenticated: boolean; hasMembership: boolean }
): string | null {
  const normalized = stripLocalePrefix(pathname)
  const entry = ROUTE_CONFIG.find((e) => e.path === normalized || (normalized === '' && e.path === '/'))
  if (!entry || !entry.guards?.length) return null

  for (const guard of entry.guards) {
    if (guard.type === 'auth' && !context.isAuthenticated) {
      return getPath(guard.redirectTo)
    }
    if (guard.type === 'membership' && !context.hasMembership) {
      return getPath(guard.redirectTo)
    }
  }
  return null
}

/**
 * Returns the route key for a pathname (locale-normalized), or null if not found.
 */
export function getRouteKeyByPath(pathname: string): RouteKey | null {
  const normalized = stripLocalePrefix(pathname)
  const entry = ROUTE_CONFIG.find((e) => e.path === normalized || (normalized === '' && e.path === '/'))
  return entry ? (entry.key as RouteKey) : null
}

/**
 * Returns path with locale prefix when pathname has one (e.g. /de/login -> /de/todos).
 * Use in middleware for redirects.
 */
export function getPathWithLocale(pathname: string, path: string): string {
  const locales = routing.locales as readonly string[]
  for (const locale of locales) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) {
      return path === '/' ? `/${locale}` : `/${locale}${path}`
    }
  }
  return path
}

const SENSITIVE_PATHS = [getPath('LOGIN'), getPath('REGISTER')] as const

/**
 * Returns true if the path is safe for redirect (e.g. next param): relative, no protocol, known route, not login/register.
 */
export function isAllowedRedirectPath(path: string): boolean {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return false
  const normalized = stripLocalePrefix(path)
  if (SENSITIVE_PATHS.some((p) => p === normalized)) return false
  return ROUTE_CONFIG.some((e) => e.path === normalized || (normalized === '' && e.path === '/'))
}
