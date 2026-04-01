import { NextResponse } from 'next/server';
import { jwtService, clearAuthCookies, REFRESH_TOKEN_COOKIE_NAME } from '@/services/token';
import { sessionClient } from '@/db/clients/sessions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';

export const POST = createValidatedRouteHandler(
  { auth: 'public' },
  async ({ request }) => {
    // Invalidate the entire rotation chain — not just the current token.
    // Any previously issued token in this chain is also dead.
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;
    if (refreshToken) {
      const payload = await jwtService.verifyRefresh(refreshToken);
      if (payload) {
        const session = sessionClient.findByJti(payload.jti);
        if (session) {
          sessionClient.deleteFamily(session.family);
        }
      }
    }

    const response = NextResponse.json({ success: true });
    clearAuthCookies(response);
    return response;
  }
);
