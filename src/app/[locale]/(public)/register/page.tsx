'use client';

import { Suspense, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@/services/i18n/navigation';
import { getPath } from '@/services/route-config';
import { useTranslations } from 'next-intl';
import { getRegisterSchema } from '@/features/auth/validation';
import { useRegister } from '@/features/auth/hooks/use-register';
import { useAuthSubmit } from '@/features/auth/hooks/use-auth-submit';
import { cn } from '@/services/utils';
import { fieldMessage } from '@/services/form';
import FormErrorSummary from '@/components/ui/form-error-summary';

function RegisterForm() {
  const t = useTranslations('pages.authRegister');
  const tValidation = useTranslations('feedback.validation');
  const { register: registerUser, isRegisterPending } = useRegister();
  const RegisterSchema = useMemo(() => getRegisterSchema((key) => tValidation(key)), [tValidation]);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(RegisterSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const { onSubmit, isRedirecting } = useAuthSubmit({
    action: registerUser,
    setError,
    setValue,
    passwordFields: ['password', 'confirmPassword'],
    routeKey: 'REGISTER',
  });

  const isSubmitDisabled = isSubmitting || isRegisterPending || isRedirecting;

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-600 mt-1">{t('subtitle')}</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 space-y-4"
        >
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              {t('email')}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className={cn(
                'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
                errors.email ? 'border-error' : 'border-gray-300',
              )}
            />
            {errors.email && (
              <p className="text-sm text-error mt-1" role="alert">
                {fieldMessage(errors.email)}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              {t('password')}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              {...register('password')}
              className={cn(
                'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
                errors.password ? 'border-error' : 'border-gray-300',
              )}
            />
            <p className="text-sm text-gray-500 mt-1">{t('passwordHint')}</p>
            {errors.password && (
              <p className="text-sm text-error mt-0.5" role="alert">
                {fieldMessage(errors.password)}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              {t('confirmPassword')}
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              {...register('confirmPassword')}
              className={cn(
                'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
                errors.confirmPassword ? 'border-error' : 'border-gray-300',
              )}
            />
            <p className="text-sm text-gray-500 mt-1">{t('confirmPasswordHint')}</p>
            {errors.confirmPassword && (
              <p className="text-sm text-error mt-0.5" role="alert">
                {fieldMessage(errors.confirmPassword)}
              </p>
            )}
          </div>

          <FormErrorSummary
            messages={errors.root?.message ? [errors.root.message] : []}
            label={tValidation('pleaseFixErrors')}
          />

          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="w-full px-4 py-2 bg-primary text-white font-medium rounded-md shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitDisabled ? t('submitting') : t('submit')}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          {t('hasAccount')}{' '}
          <Link href={getPath('LOGIN')} className="text-primary hover:text-primary/80 font-medium">
            {t('signIn')}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center py-12 px-4">
          <div className="w-full max-w-sm text-center text-gray-500">Loading...</div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
