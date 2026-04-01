import { NextRequest } from 'next/server';
import {
  TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_EXPIRY_SECONDS,
  jwtService,
} from '@/services/token';
import { sessionClient } from '@/db/clients/sessions';

/**
 * Authenticated user context
 */
export interface AuthUser {
  userId: string;
  email: string;
  hasMembership: boolean;
}

/**
 * Result of authentication with optional token rotation
 */
export interface AuthResult {
  user: AuthUser | null;
  rotatedTokens?: {
    access: string;
    refresh: string;
  };
}

/**
 * Authenticates a request by validating JWT tokens from cookies.
 * Handles token refresh with reuse detection if access token is expired.
 *
 * @param request - Next.js request object with cookies
 * @returns AuthResult with user info and optionally rotated tokens
 */
export async function authenticateRequest(request: NextRequest): Promise<AuthResult> {
  const accessToken = request.cookies.get(TOKEN_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

  let user: AuthUser | null = null;
  let rotatedTokens: { access: string; refresh: string } | undefined;

  // 1. Verify access token
  if (accessToken) {
    user = await jwtService.verify(accessToken);
  }

  // 2. Access token missing or expired — attempt refresh with reuse detection
  if (!user && refreshToken) {
    const refreshPayload = await jwtService.verifyRefresh(refreshToken);
    if (refreshPayload) {
      const session = sessionClient.findByJti(refreshPayload.jti);

      if (session && session.consumed) {
        // Reuse detected: this token was already rotated out.
        // Someone else (attacker) already used it and got a new token.
        // Nuke the entire family — kills the attacker's token too.
        sessionClient.deleteFamily(session.family);
        // Fall through → unauthenticated
      } else if (session) {
        // Valid, first use — mark consumed and rotate
        sessionClient.consume(session.jti);
        const newSession = sessionClient.create({
          userId: session.userId,
          email: session.email,
          hasMembership: session.hasMembership,
          expiresInSeconds: REFRESH_TOKEN_EXPIRY_SECONDS,
          family: session.family, // same chain
        });

        user = { userId: session.userId, email: session.email, hasMembership: session.hasMembership };
        rotatedTokens = {
          access: await jwtService.sign(user),
          refresh: await jwtService.signRefresh({ ...user, jti: newSession.jti }),
        };
      }
    }
  }

  return { user, rotatedTokens };
}
