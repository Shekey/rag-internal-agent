import type { z } from 'zod';
import { todoClient } from '@/db/clients/todos';
import { TodoSchema, TodoFiltersSchema, CreateTodoSchema, UpdateTodoSchema } from './validation';

export { CreateTodoSchema, UpdateTodoSchema } from './validation';

// Types

export type Todo = z.infer<typeof TodoSchema>;
export type TodoFilters = z.infer<typeof TodoFiltersSchema>;
export type CreateTodoInput = z.infer<typeof CreateTodoSchema>;
export type UpdateTodoInput = z.infer<typeof UpdateTodoSchema>;

/**
 * Todo repository - provides data access with business logic.
 * Wraps the client layer and adds domain-specific transformations via Zod .transform().
 */
export const todoRepository = {
  /**
   * Find multiple todos with optional filters.
   * Transforms domain filters to API format before calling client, then parses response.
   */
  async findMany(filters?: TodoFilters): Promise<Todo[]> {
    const apiFilters = filters ? {
      user_id: filters.userId,
      completed: filters.completed,
    } : undefined;

    const raw = await todoClient.findMany(apiFilters);
    return TodoSchema.array().parse(raw);
  },

  /**
   * Find a single todo by ID.
   * Returns null if not found.
   */
  async findOne(id: string): Promise<Todo | null> {
    const raw = await todoClient.findOne(id);
    if (!raw) return null;
    return TodoSchema.parse(raw);
  },

  /**
   * Create a new todo.
   * Maps domain input to raw API fields, then parses the response.
   */
  async create(input: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): Promise<Todo> {
    const raw = await todoClient.create({
      title: input.title,
      completed: input.completed ?? false,
      user_id: input.userId,
    });
    return TodoSchema.parse(raw);
  },

  /**
   * Update an existing todo.
   * Maps only provided fields to raw format, then parses the response.
   * Throws error if todo not found.
   */
  async update(id: string, data: Partial<Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Todo> {
    const rawData: Partial<Pick<{ title: string; completed: boolean }, 'title' | 'completed'>> = {};
    if (data.title !== undefined) rawData.title = data.title;
    if (data.completed !== undefined) rawData.completed = data.completed;

    const raw = await todoClient.update(id, rawData);
    if (!raw) throw new Error('Todo not found');
    return TodoSchema.parse(raw);
  },

  /**
   * Delete a todo by ID.
   * Throws error if todo not found.
   */
  async delete(id: string): Promise<void> {
    const deleted = await todoClient.delete(id);
    if (!deleted) throw new Error('Todo not found');
  },
};
