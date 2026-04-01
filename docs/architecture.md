# Architecture

## Overview

The repository uses a feature-first structure with shared infrastructure for API validation, error handling, and data access.

- App routes live in `src/app`.
- Feature logic lives in `src/features/<feature>`.
- Shared API route helpers live in `src/services/api`.
- Cross-feature reusable services live in `src/services`.
- Low-level data clients live in `src/db/clients`.
- When a shared concern grows beyond a single file, group it in a dedicated subfolder under `src/services/<concern>/*`.

## Feature Module Shape

Each feature should follow this shape when possible:

- `validation.ts`: Zod schemas and validation contracts
- `domain.ts`: domain types and repository wrapper
- `actions.ts`: server actions and business operations
- `hooks/*`: client hooks, decomposed by concern (one hook per query or mutation)
- `components/*`: feature UI components

Add these only when the feature needs them:

- `errors.ts`: custom error classes shared between hooks and page components (e.g. `AuthValidationError` in `auth`)
- `index.ts`: `'use client'` barrel re-exporting the public client-side API when the feature has enough public surface to warrant it — do not re-export server-only files here

This pattern is already present in `contacts`, `todos`, `recipes`, and `auth`.

## Data Flow

1. UI triggers feature hooks or form actions.
2. Hooks/actions call feature actions in `src/features/<feature>/actions.ts`.
3. Actions call reusable cross-feature services from `src/services/*` when shared logic exists.
4. Domain repositories map to DB clients in `src/db/clients/*`.
5. API routes in `src/app/api/*` stay thin and delegate to feature actions.

## API Boundary

API routes should rely on `createValidatedRouteHandler` from `src/services/api/route-validation.ts` for:

- params/query/body validation
- auth policy checks
- normalized error handling

## Decision Principles

- Prefer consistency with existing feature patterns over introducing new abstractions.
- Keep route handlers and UI components thin.
- Keep validation at boundaries (routes/actions) using Zod schemas.
- Put cross-feature logic in `src/services/*` instead of duplicating it per feature.
- Reuse shared helpers before introducing custom one-off logic.
- Keep related general-purpose implementations grouped in one service folder to avoid scattered architecture.
