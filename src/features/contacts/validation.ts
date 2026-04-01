import { z } from 'zod';

export const ContactSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    phone: z.string().nullable(),
    role: z.string(),
    notes: z.string().nullable(),
    created_at: z.date(),
  })
  .transform((data) => ({
    id: data.id,
    name: data.name,
    email: data.email,
    phone: data.phone,
    role: data.role,
    notes: data.notes,
    createdAt: data.created_at.toISOString(),
  }));

export const CreateContactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must be at most 50 characters'),
  email: z.string().email('Must be a valid email address'),
  phone: z.string().regex(/^[\d\s()+-]*$/, 'Phone may only contain digits, spaces, parentheses, +, or -'),
  role: z.enum(['Client', 'Vendor', 'Partner'], { error: () => 'Please select a role' }),
  notes: z.string().max(500, 'Notes must be at most 500 characters'),
})

export type ValidationT = (key: string) => string

export function getCreateContactSchema(t: ValidationT) {
  return z.object({
    name: z.string().min(2, t('nameMin')).max(50, t('nameMax')),
    email: z.string().email(t('emailInvalid')),
    phone: z.string().regex(/^[\d\s()+-]*$/, t('phoneInvalid')),
    role: z.enum(['Client', 'Vendor', 'Partner'], {
      error: () => t('roleRequired'),
    }),
    notes: z.string().max(500, t('notesMax')),
  })
}

// Route-specific schemas for API validation (currently no query params needed for contacts)
