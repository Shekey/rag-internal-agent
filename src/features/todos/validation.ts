import { z } from 'zod';

export const TodoSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    completed: z.boolean(),
    user_id: z.string(),
    created_at: z.date(),
    updated_at: z.date(),
  })
  .transform((data) => ({
    id: data.id,
    title: data.title,
    completed: data.completed,
    userId: data.user_id,
    createdAt: data.created_at.toISOString(),
    updatedAt: data.updated_at.toISOString(),
  }));

export const TodoFiltersSchema = z.object({
  userId: z.string().optional(),
  completed: z.boolean().optional(),
});

export const CreateTodoSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long'),
  userId: z.string().min(1, 'User ID is required'),
  completed: z.boolean().optional(),
})

export type ValidationT = (key: string) => string

export function getCreateTodoSchema(t: ValidationT) {
  return z.object({
    title: z.string().min(1, t('titleRequired')).max(255, t('titleTooLong')),
    userId: z.string().min(1, t('userIdRequired')),
    completed: z.boolean().optional(),
  })
}

export const UpdateTodoSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long').optional(),
  completed: z.boolean().optional(),
});

// Route-specific schemas for API validation
export const TodoQuerySchema = z.object({
  userId: z.string().optional(),
  completed: z.preprocess((val) => {
    if (val === 'true') return true;
    if (val === 'false') return false;
    return undefined;
  }, z.boolean().optional()),
});

export const TodoStatsQuerySchema = z.object({
  userId: z.string().optional(),
});

export const TodoIdParamsSchema = z.object({
  id: z.string().min(1, 'Todo ID is required'),
});
