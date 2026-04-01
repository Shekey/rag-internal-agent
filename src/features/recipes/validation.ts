import { z } from 'zod';

export const RecipeImageFormatSchema = z.object({
  Url: z.string(),
  Height: z.number(),
  Width: z.number(),
  MimeType: z.string(),
});

export const RecipeImageSchema = z.object({
  AlternativeText: z.string().nullable(),
  Title: z.string().nullable(),
  Formats: z.array(RecipeImageFormatSchema),
});

export const RecipeServingsSchema = z.object({
  from: z.number(),
  to: z.number(),
});

const DIFFICULTY_LABELS: Record<number, string> = { 0: 'Easy', 1: 'Medium', 2: 'Hard' };

export const RecipeSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable().default(''),
    category: z.object({ Title: z.string() }).nullable().default(null),
    difficulty: z.number().default(0),
    preparationTime: z.number(),
    bakingTime: z.number().nullable().default(0),
    portion: z.object({ from: z.number(), to: z.number().optional() }).nullable().default(null),
    slugs: z.array(z.object({ slug: z.string() })).nullable().default([]),
    images: z.array(RecipeImageSchema).nullable().default([]),
    dietTypes: z.array(z.string()).nullable().default([]),
  })
  .transform((data) => ({
    id: data.id,
    title: data.title,
    description: data.description ?? '',
    category: data.category?.Title ?? '',
    difficulty: DIFFICULTY_LABELS[data.difficulty] ?? 'Unknown',
    preparationTime: data.preparationTime,
    totalTime: data.preparationTime + (data.bakingTime ?? 0),
    servings: data.portion
      ? { from: data.portion.from, to: data.portion.to ?? data.portion.from }
      : { from: 1, to: 1 },
    slug: (data.slugs ?? [])[0]?.slug ?? '',
    images: data.images ?? [],
    dietType: data.dietTypes ?? [],
  }));

export const RecipePaginationSchema = z.object({
  take: z.number().min(1).max(100),
  skip: z.number().min(0),
});

export const RecipeSortSchema = z.object({
  property: z.string(),
  sorting: z.enum(['ASC', 'DESC']),
});

export const RecipeFiltersSchema = z.object({
  brand: z.string().optional(),
  recipeDBIds: z.array(z.string()).optional(),
  slugs: z.array(z.string()).optional(),
  language: z.string().optional(),
  countryCode: z.string().optional(),
});

export const RecipeResponseSchema = z.object({
  total: z.number(),
  data: z.array(RecipeSchema),
});

// Route-specific schemas for API validation
export const RecipeQuerySchema = z.object({
  page: z.preprocess((val) => {
    const num = Number(val);
    return isNaN(num) ? 1 : num;
  }, z.number().min(1).default(1)),
  limit: z.preprocess((val) => {
    const num = Number(val);
    return isNaN(num) ? 12 : Math.min(num, 100);
  }, z.number().min(1).max(100).default(12)),
  language: z.string().optional(),
  countryCode: z.string().optional(),
  recipeDBIds: z.preprocess((val) => {
    if (typeof val === 'string') return val.split(',').map(s => s.trim());
    return val;
  }, z.array(z.string()).optional()),
  slugs: z.preprocess((val) => {
    if (typeof val === 'string') return val.split(',').map(s => s.trim());
    return val;
  }, z.array(z.string()).optional()),
  sortBy: z.string().default('title'),
  sortOrder: z.enum(['ASC', 'DESC']).default('ASC'),
});
