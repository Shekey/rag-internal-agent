'use client';

import { useQuery } from '@tanstack/react-query';
import type { AuthUser } from '../domain';

async function fetchMe(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me');
    if (!res.ok) return null;
    const json = await res.json();
    return json.data as AuthUser;
  } catch {
    return null;
  }
}

export function useSession() {
  const { data: user, isLoading } = useQuery<AuthUser | null>({
    queryKey: ['auth', 'me'],
    queryFn: fetchMe,
    retry: false,
  });

  return { user: user ?? null, isLoading, isAuthenticated: !!user };
}
