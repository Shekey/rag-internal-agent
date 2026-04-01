---
name: create-feature-module
description: Creates or extends a feature module using repository conventions (validation, domain, actions, hooks, components). Use when adding a new feature or expanding an existing feature in src/features.
---

# Create Feature Module

## Goal

Implement feature changes using the established module shape and shared patterns.

## Workflow

1. Identify feature scope and target folder under `src/features/<feature>`.
2. Define or update schemas in `validation.ts`.
3. Add/update domain repository wrapper in `domain.ts`.
4. Add/update server actions in `actions.ts`.
5. Add/update client hooks in `hooks/*` if UI needs query/mutation access.
6. Add/update `components/*` only for presentation and interaction.
7. Update API routes in `src/app/api/*` only as thin orchestration if needed.
8. Update docs/ADR when behavior or patterns changed.

## File Expectations

- `validation.ts`: Zod schemas for incoming/outgoing data.
- `domain.ts`: inferred types and repository wrapper over `src/db/clients/*`.
- `actions.ts`: business operations with validation and revalidation.
- `hooks/*`: feature-scoped React Query hooks — one hook per query or mutation (decomposed by concern). Compose them in a thin convenience wrapper when needed.
- `components/*`: feature-local UI components.

Add these only when the feature needs them:

- `errors.ts`: custom error classes shared between hooks and page components. Only create when such a class is actually needed (see `auth/errors.ts`).
- `index.ts`: `'use client'` barrel re-exporting the public client-side API. Only add when there is enough public surface to justify it. Do not re-export server-only files here.

## Guardrails

- Keep business logic out of `src/app/*`.
- Reuse `AppError` for known domain failures.
- Keep naming and response contracts consistent with existing features.

## Reference Modules

- `src/features/contacts/*`
- `src/features/todos/*`
- `src/features/recipes/*`
