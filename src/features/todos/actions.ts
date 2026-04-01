"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError } from "@/services/error";
import { getPath } from "@/services/route-config";
import {
  CreateTodoSchema,
  UpdateTodoSchema,
  todoRepository,
  type Todo,
} from "./domain";

export async function createTodo(input: unknown): Promise<Todo> {
  try {
    const data =
      input instanceof FormData
        ? { title: input.get("title"), userId: input.get("userId"), completed: false }
        : input;
    const validated = CreateTodoSchema.parse(data);

    const result = await todoRepository.create({
      title: validated.title,
      completed: validated.completed ?? false,
      userId: validated.userId,
    });

    revalidatePath(getPath("TODOS"));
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
      error instanceof Error ? error.message : 'Failed to create todo',
      'UNKNOWN',
      500
    );
  }
}

export async function createTodoFormAction(formData: FormData): Promise<void> {
  await createTodo(formData);
}

export async function updateTodo(id: string, input: unknown): Promise<Todo> {
  try {
    const existing = await todoRepository.findOne(id);
    if (!existing) {
      throw new AppError('Todo not found', 'NOT_FOUND', 404);
    }

    const validated = UpdateTodoSchema.parse(input);

    const result = await todoRepository.update(id, {
      ...(validated.title !== undefined && { title: validated.title }),
      ...(validated.completed !== undefined && { completed: validated.completed }),
    });

    revalidatePath(getPath("TODOS"));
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
      error instanceof Error ? error.message : 'Failed to update todo',
      'UNKNOWN',
      500
    );
  }
}

export async function deleteTodo(id: string): Promise<void> {
  try {
    const existing = await todoRepository.findOne(id);
    if (!existing) {
      throw new AppError('Todo not found', 'NOT_FOUND', 404);
    }

    await todoRepository.delete(id);
    revalidatePath(getPath("TODOS"));
  } catch (error) {
    // Already wrapped AppError
    if (error instanceof AppError) throw error;

    // Unknown errors
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to delete todo',
      'UNKNOWN',
      500
    );
  }
}

export async function getTodos(filters?: { user_id?: string; completed?: boolean }): Promise<Todo[]> {
  return todoRepository.findMany(filters);
}

export async function toggleTodo(id: string): Promise<Todo> {
  try {
    const todo = await todoRepository.findOne(id);
    if (!todo) {
      throw new AppError('Todo not found', 'NOT_FOUND', 404);
    }

    const result = await updateTodo(id, { completed: !todo.completed });
    return result;
  } catch (error) {
    // Already wrapped AppError
    if (error instanceof AppError) throw error;

    // Unknown errors
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to toggle todo',
      'UNKNOWN',
      500
    );
  }
}

export async function getTodoStats(userId?: string) {
  const todos = await getTodos(userId ? { user_id: userId } : undefined);

  return {
    total: todos.length,
    completed: todos.filter((t) => t.completed).length,
    pending: todos.filter((t) => !t.completed).length,
  };
}
