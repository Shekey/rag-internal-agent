// Types

export interface ContactAPI {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  notes: string | null;
  created_at: Date;
}

/**
 * In-memory mock database for contacts.
 * Seed data demonstrates nullable field rendering (Alice has phone+notes, Bob does not).
 *
 * Uses globalThis to survive Next.js HMR module re-evaluations in development,
 * so contacts added at runtime are not lost when files change.
 */
const globalForDB = globalThis as unknown as { __mockContacts?: ContactAPI[] };

if (!globalForDB.__mockContacts) {
  globalForDB.__mockContacts = [
    {
      id: 'seed-1',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      phone: '+1 (555) 123-4567',
      role: 'Client',
      notes: 'Primary contact for the Q1 project. Prefers email.',
      created_at: new Date(),
    },
    {
      id: 'seed-2',
      name: 'Bob Martinez',
      email: 'bob@example.com',
      phone: null,
      role: 'Vendor',
      notes: null,
      created_at: new Date(),
    },
  ];
}

const mockDB = globalForDB.__mockContacts;

/**
 * Contact client with CRUD operations.
 * Returns raw API types — domain transformation happens in the repository via Zod.
 */
export const contactClient = {
  async findMany(): Promise<ContactAPI[]> {
    return mockDB;
  },

  async create(input: { name: string; email: string; phone: string | null; role: string; notes: string | null }): Promise<ContactAPI> {
    const newContact: ContactAPI = {
      id: crypto.randomUUID(),
      ...input,
      created_at: new Date(),
    };

    mockDB.push(newContact);
    return newContact;
  },
};
