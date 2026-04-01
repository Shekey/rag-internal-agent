import { getContacts, createContact } from '@/features/contacts/actions';
import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { CreateContactSchema } from '@/features/contacts/validation';

// Public GET for demo purposes - in production you'd likely want this private
export async function GET() {
  const contacts = await getContacts();
  return NextResponse.json({ success: true, data: contacts });
}

export const POST = createValidatedRouteHandler(
  { 
    auth: 'private',
    body: CreateContactSchema 
  },
  async ({ body }) => {
    const contact = await createContact(body);
    return NextResponse.json({ success: true, data: contact }, { status: 201 });
  }
);
