import { NextResponse } from 'next/server';
import { register } from '@/features/auth/actions';
import { jwtService, setAuthCookies, REFRESH_TOKEN_EXPIRY_SECONDS } from '@/services/token';
import { sessionClient } from '@/db/clients/sessions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { RegisterSchema } from '@/features/auth/validation';

export const POST = createValidatedRouteHandler(
  { 
    auth: 'public',
    body: RegisterSchema 
  },
  async ({ body }) => {
    const user = await register(body);

    const session = sessionClient.create({
      userId: user.id,
      email: user.email,
      hasMembership: user.hasMembership,
      expiresInSeconds: REFRESH_TOKEN_EXPIRY_SECONDS,
    });

    const response = NextResponse.json({ success: true, data: user }, { status: 201 });
    setAuthCookies(response, {
      access: await jwtService.sign({ userId: user.id, email: user.email, hasMembership: user.hasMembership }),
      refresh: await jwtService.signRefresh({ userId: user.id, email: user.email, jti: session.jti }),
    });
    return response;
  }
);
