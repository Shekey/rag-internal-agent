'use client';

export { AuthValidationError } from './errors';
export type { AuthValidationDetail } from './errors';

export { getLoginSchema, getRegisterSchema } from './validation';
export type { ValidationT } from './validation';

export { useSession } from './hooks/use-session';
export { useLogin } from './hooks/use-login';
export { useRegister } from './hooks/use-register';
export { useLogout } from './hooks/use-logout';
export { useAuth } from './hooks/use-auth';
export { useAuthSubmit } from './hooks/use-auth-submit';
