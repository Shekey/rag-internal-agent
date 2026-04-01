import type { z } from 'zod';
import { userClient } from '@/db/clients/users';
import { passwordService } from '@/services/password';
import { LoginSchema, RegisterSchema } from './validation';

export { LoginSchema, RegisterSchema } from './validation';

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;

export interface AuthUser {
  id: string;
  email: string;
  hasMembership: boolean;
}

export const authRepository = {
  async login(input: LoginInput): Promise<AuthUser | null> {
    const user = userClient.findByEmail(input.email);
    if (!user) return null;

    const valid = passwordService.verify(input.password, user.passwordHash, user.passwordSalt);
    if (!valid) return null;

    return { id: user.id, email: user.email, hasMembership: user.hasMembership };
  },

  async register(input: RegisterInput): Promise<AuthUser> {
    const existing = userClient.findByEmail(input.email);
    if (existing) throw new Error('Email already registered');

    const { hash, salt } = passwordService.hash(input.password);
    const user = userClient.create({ email: input.email, passwordHash: hash, passwordSalt: salt });
    return { id: user.id, email: user.email, hasMembership: user.hasMembership };
  },

  async findById(id: string): Promise<AuthUser | null> {
    const user = userClient.findById(id);
    if (!user) return null;
    return { id: user.id, email: user.email, hasMembership: user.hasMembership };
  },
};
