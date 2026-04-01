import { SignJWT, jwtVerify } from 'jose';
import { type NextResponse } from 'next/server';
import { z } from 'zod';
import { env } from '@/env';

export const TOKEN_COOKIE_NAME = 'token';
export const REFRESH_TOKEN_COOKIE_NAME = 'token_refresh';
export const ACCESS_TOKEN_EXPIRY_SECONDS = 900;     // 15 min
export const REFRESH_TOKEN_EXPIRY_SECONDS = 604800; // 7 days

const JWTPayloadSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  hasMembership: z.boolean(),
});

const RefreshPayloadSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  jti: z.string(),
});

function getSecret(): Uint8Array {
  return new TextEncoder().encode(env.JWT_SECRET);
}

export const jwtService = {
  async sign({ userId, email, hasMembership }: { userId: string; email: string; hasMembership: boolean }): Promise<string> {
    return new SignJWT({ userId, email, hasMembership })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('15m')
      .sign(getSecret());
  },

  async signRefresh({ userId, email, jti }: { userId: string; email: string; jti: string }): Promise<string> {
    return new SignJWT({ userId, email, jti })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(getSecret());
  },

  async verify(token: string): Promise<{ userId: string; email: string; hasMembership: boolean } | null> {
    try {
      const { payload } = await jwtVerify(token, getSecret());
      const result = JWTPayloadSchema.safeParse(payload);
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  },

  async verifyRefresh(token: string): Promise<{ userId: string; email: string; jti: string } | null> {
    try {
      const { payload } = await jwtVerify(token, getSecret());
      const result = RefreshPayloadSchema.safeParse(payload);
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  },
};

// Cookie helpers for auth tokens
const COOKIE_BASE_CONFIG = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export function setAuthCookies(response: NextResponse, { access, refresh }: { access: string; refresh: string }) {
  response.cookies.set(TOKEN_COOKIE_NAME, access, {
    ...COOKIE_BASE_CONFIG,
    maxAge: ACCESS_TOKEN_EXPIRY_SECONDS,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE_NAME, refresh, {
    ...COOKIE_BASE_CONFIG,
    maxAge: REFRESH_TOKEN_EXPIRY_SECONDS,
  });
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(TOKEN_COOKIE_NAME, '', {
    ...COOKIE_BASE_CONFIG,
    maxAge: 0,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE_NAME, '', {
    ...COOKIE_BASE_CONFIG,
    maxAge: 0,
  });
}
