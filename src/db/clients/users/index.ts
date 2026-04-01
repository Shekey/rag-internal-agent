import { passwordService } from '@/services/password';

export interface UserAPI {
  id: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  hasMembership: boolean;
  created_at: Date;
}

const mockDB: UserAPI[] = [];

if (process.env.NODE_ENV !== 'production') {
  const seedEmail = process.env.SEED_ADMIN_EMAIL || 'admin@demo.com';
  const seedPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123';
  const seed = passwordService.hash(seedPassword);

  mockDB.push({
    id: 'seed-admin',
    email: seedEmail,
    passwordHash: seed.hash,
    passwordSalt: seed.salt,
    hasMembership: true,
    created_at: new Date(),
  });
}

export const userClient = {
  findByEmail(email: string): UserAPI | null {
    return mockDB.find((u) => u.email === email) ?? null;
  },

  findById(id: string): UserAPI | null {
    return mockDB.find((u) => u.id === id) ?? null;
  },

  create(input: { email: string; passwordHash: string; passwordSalt: string }): UserAPI {
    const user: UserAPI = {
      id: crypto.randomUUID(),
      ...input,
      hasMembership: false,
      created_at: new Date(),
    };
    mockDB.push(user);
    return user;
  },
};
