'use client';

export { AuthValidationError } from '../errors';
export type { AuthValidationDetail } from '../errors';

import { useSession } from './use-session';
import { useLogout } from './use-logout';

export function useAuth() {
  const { user, isLoading, isAuthenticated } = useSession();
  const { logout } = useLogout();

  return { user, isLoading, isAuthenticated, logout, hasMembership: user?.hasMembership ?? false };
}
