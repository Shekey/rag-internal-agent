'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

async function fetchLogout(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const t = useTranslations('feedback.toasts');

  const mutation = useMutation({
    mutationFn: fetchLogout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast.success(t('logoutSuccess'));
    },
    onError: (err) => {
      toast.error(t('logoutFailed'), {
        description: err instanceof Error ? err.message : t('pleaseTryAgain'),
      });
    },
  });

  return { logout: mutation.mutateAsync };
}
