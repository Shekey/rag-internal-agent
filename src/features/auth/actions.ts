"use server";

import { z } from "zod";
import { AppError } from "@/services/error";
import { LoginSchema, RegisterSchema, authRepository, type AuthUser } from "./domain";

export async function login(input: unknown): Promise<AuthUser> {
  try {
    const validated = LoginSchema.parse(input);
    const user = await authRepository.login(validated);
    if (!user) {
      throw new AppError('Invalid email or password', 'VALIDATION', 401);
    }
    return user;
  } catch (error) {
    // Zod validation errors
    if (error instanceof z.ZodError) {
      throw new AppError('Invalid input data', 'VALIDATION', 400);
    }

    // Already wrapped AppError
    if (error instanceof AppError) throw error;

    // Unknown errors
    throw new AppError(
      error instanceof Error ? error.message : 'Login failed',
      'UNKNOWN',
      500
    );
  }
}

export async function register(input: unknown): Promise<AuthUser> {
  try {
    const validated = RegisterSchema.parse(input);
    return authRepository.register(validated);
  } catch (error) {
    // Zod validation errors
    if (error instanceof z.ZodError) {
      throw new AppError('Invalid input data', 'VALIDATION', 400);
    }

    // Already wrapped AppError
    if (error instanceof AppError) throw error;

    // Unknown errors
    throw new AppError(
      error instanceof Error ? error.message : 'Registration failed',
      'UNKNOWN',
      500
    );
  }
}

export async function getMe(userId: string): Promise<AuthUser> {
  const user = await authRepository.findById(userId);
  if (!user) throw new Error("User not found");
  return user;
}
