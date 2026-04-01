import type { z } from 'zod';
import { contactClient } from '@/db/clients/contacts';
import { ContactSchema, CreateContactSchema } from './validation';

export { CreateContactSchema } from './validation';

// Types

export type Contact = z.infer<typeof ContactSchema>;
export type CreateContactInput = z.infer<typeof CreateContactSchema>;

/**
 * Contact repository - provides data access with business logic.
 * Wraps the client layer and adds domain-specific transformations via Zod .transform().
 */
export const contactRepository = {
  async findMany(): Promise<Contact[]> {
    const raw = await contactClient.findMany();
    return ContactSchema.array().parse(raw);
  },

  /**
   * Create a new contact.
   * Maps empty strings to null for optional fields before persisting.
   */
  async create(input: CreateContactInput): Promise<Contact> {
    const raw = await contactClient.create({
      name: input.name,
      email: input.email,
      phone: input.phone === '' ? null : input.phone,
      role: input.role,
      notes: input.notes === '' ? null : input.notes,
    });
    return ContactSchema.parse(raw);
  },
};
