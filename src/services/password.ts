import { randomBytes, scryptSync } from 'crypto';

const SALT_LENGTH = 16;
const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;

export const passwordService = {
  hash(password: string): { hash: string; salt: string } {
    const salt = randomBytes(SALT_LENGTH).toString('hex');
    const hash = scryptSync(password, salt, KEY_LENGTH, SCRYPT_OPTIONS).toString('hex');
    return { hash, salt };
  },

  verify(password: string, hash: string, salt: string): boolean {
    const derived = scryptSync(password, salt, KEY_LENGTH, SCRYPT_OPTIONS).toString('hex');
    return derived === hash;
  },
};
