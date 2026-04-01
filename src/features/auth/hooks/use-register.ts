'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import type { AuthUser } from '../domain';
import { AuthValidationError, type AuthValidationDetail } from '../errors';

async function fetchRegister(input: {
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<AuthUser> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const json = (await res.json().catch(() => ({}))) as {
      error?: string;
      details?: AuthValidationDetail[];
    };
    if (res.status === 400 && Array.isArray(json.details) && json.details.length > 0) {
      throw new AuthValidationError(json.error || 'Validation failed', json.details);
    }
    throw new Error(json.error || 'Registration failed');
  }
  return (await res.json()).data as AuthUser;
}

export function useRegister() {
  const queryClient = useQueryClient();
  const t = useTranslations('feedback.toasts');

  const mutation = useMutation({
    mutationFn: fetchRegister,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast.success(t('registerSuccess'));
    },
    onError: (err) => {
      if (err instanceof AuthValidationError) return;
      toast.error(t('registerFailed'), {
        description: err instanceof Error ? err.message : t('pleaseTryAgain'),
      });
    },
  });

  return { register: mutation.mutateAsync, isRegisterPending: mutation.isPending };
}
