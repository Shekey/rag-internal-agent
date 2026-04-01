import { getMe } from '@/features/auth/actions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';

export const GET = createValidatedRouteHandler(
  { auth: 'private' },
  async ({ user }) => {
    const userData = await getMe(user!.userId);
    return NextResponse.json({ success: true, data: userData });
  }
);
