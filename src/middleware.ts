import { NextResponse, type NextRequest } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { routing } from '@/services/i18n/routing'
import {
  TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_EXPIRY_SECONDS,
  jwtService,
  setAuthCookies,
} from '@/services/token'
import { sessionClient } from '@/db/clients/sessions'
import {
  isPublicPath,
  getRouteKeyByPath,
  getRedirectPath,
  getPathWithLocale,
  evaluateGuards,
} from '@/services/route-config'

const intlMiddleware = createIntlMiddleware(routing)

export async function middleware(request: NextRequest) {
  const intlResponse = intlMiddleware(request)
  if (intlResponse.status >= 300 && intlResponse.status < 400) {
    return intlResponse
  }

  let user: { userId: string; email: string; hasMembership: boolean } | null = null
  let rotatedTokens: { access: string; refresh: string } | null = null
  const accessToken = request.cookies.get(TOKEN_COOKIE_NAME)?.value
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value
  if (accessToken) {
    user = await jwtService.verify(accessToken)
  }
  if (!user && refreshToken) {
    const refreshPayload = await jwtService.verifyRefresh(refreshToken)
    if (refreshPayload) {
      const session = sessionClient.findByJti(refreshPayload.jti)
      if (session && session.consumed) {
        sessionClient.deleteFamily(session.family)
      } else if (session) {
        sessionClient.consume(session.jti)
        const newSession = sessionClient.create({
          userId: session.userId,
          email: session.email,
          hasMembership: session.hasMembership,
          expiresInSeconds: REFRESH_TOKEN_EXPIRY_SECONDS,
          family: session.family,
        })
        user = { userId: session.userId, email: session.email, hasMembership: session.hasMembership }
        rotatedTokens = {
          access: await jwtService.sign(user),
          refresh: await jwtService.signRefresh({
            ...user,
            jti: newSession.jti,
          }),
        }
      }
    }
  }

  const pathname = request.nextUrl.pathname
  let response: NextResponse
  if (user && isPublicPath(pathname)) {
    const routeKey = getRouteKeyByPath(pathname)
    const targetPath = routeKey ? getRedirectPath(routeKey, 'successRedirect') : null
    const redirectPath = targetPath ? getPathWithLocale(pathname, targetPath) : null
    if (redirectPath && redirectPath !== pathname) {
      response = NextResponse.redirect(new URL(redirectPath, request.url))
    } else {
      response = new NextResponse(intlResponse.body, {
        status: intlResponse.status,
        headers: new Headers(intlResponse.headers),
      })
    }
  } else {
    const redirectPath = evaluateGuards(pathname, {
      isAuthenticated: !!user,
      hasMembership: !!user?.hasMembership,
    })
    if (redirectPath) {
      response = NextResponse.redirect(new URL(getPathWithLocale(pathname, redirectPath), request.url))
    } else {
      response = new NextResponse(intlResponse.body, {
        status: intlResponse.status,
        headers: new Headers(intlResponse.headers),
      })
    }
  }
  if (rotatedTokens) setAuthCookies(response, rotatedTokens)
  return response
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
