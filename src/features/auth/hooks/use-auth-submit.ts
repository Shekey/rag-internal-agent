'use client';

import { useState } from 'react';
import { type FieldValues, type Path, type UseFormSetError, type UseFormSetValue } from 'react-hook-form';
import { useRouter, usePathname } from '@/services/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  getRedirectPath,
  getPathWithLocale,
  isAllowedRedirectPath,
  type RouteKey,
} from '@/services/route-config';
import { AuthValidationError } from '../errors';
import type { AuthUser } from '../domain';

interface UseAuthSubmitOptions<T extends FieldValues> {
  action: (data: T) => Promise<AuthUser>;
  setError: UseFormSetError<T>;
  setValue: UseFormSetValue<T>;
  passwordFields: Array<Path<T>>;
  routeKey: RouteKey;
}

export function useAuthSubmit<T extends FieldValues>({
  action,
  setError,
  setValue,
  passwordFields,
  routeKey,
}: UseAuthSubmitOptions<T>) {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tValidation = useTranslations('feedback.validation');

  const onSubmit = async (data: T) => {
    try {
      await action(data);
      setIsRedirecting(true);
      const nextParam = searchParams.get('next');
      const successTarget =
        nextParam && isAllowedRedirectPath(nextParam)
          ? nextParam
          : getPathWithLocale(pathname, getRedirectPath(routeKey, 'successRedirect'));
      if (pathname !== successTarget) router.push(successTarget);
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      passwordFields.forEach((field) => setValue(field, '' as any));
      if (err instanceof AuthValidationError) {
        err.details.forEach(({ path, message }) => {
          setError(path as Path<T>, { type: 'server', message });
        });
      } else {
        const message = err instanceof Error ? err.message : tValidation('pleaseFixErrors');
        setError('root', { type: 'server', message });
      }
    }
  };

  return { onSubmit, isRedirecting };
}
