"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError } from "@/services/error";
import { getPath } from "@/services/route-config";
import { CreateContactSchema, contactRepository, type Contact } from "./domain";

export async function getContacts(): Promise<Contact[]> {
  return contactRepository.findMany();
}

export async function createContact(input: unknown): Promise<Contact> {
  try {
    const data = input instanceof FormData ? Object.fromEntries(input) : input;
    const validated = CreateContactSchema.parse(data);
    const result = await contactRepository.create(validated);

    revalidatePath(getPath("CONTACTS"));
    return result;
  } catch (error) {
    // Zod validation errors
    if (error instanceof z.ZodError) {
      throw new AppError('Invalid input data', 'VALIDATION', 400);
    }

    // Already wrapped AppError
    if (error instanceof AppError) throw error;

    // Unknown errors
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to create contact',
      'UNKNOWN',
      500
    );
  }
}

export async function createContactFormAction(formData: FormData): Promise<void> {
  await createContact(formData);
}
