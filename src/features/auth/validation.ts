import { z } from 'zod'

export const LoginSchema = z.object({
  email: z.string().email('Must be a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const RegisterSchema = z
  .object({
    email: z.string().email('Must be a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export type ValidationT = (key: string) => string

export function getLoginSchema(t: ValidationT) {
  return z.object({
    email: z.string().email(t('emailInvalid')),
    password: z.string().min(1, t('passwordRequired')),
  })
}

export function getRegisterSchema(t: ValidationT) {
  return z
    .object({
      email: z.string().email(t('emailInvalid')),
      password: z.string().min(6, t('passwordMin')),
      confirmPassword: z.string().min(1, t('confirmPassword')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('passwordsMismatch'),
      path: ['confirmPassword'],
    })
}
