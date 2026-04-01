---
name: add-api-route
description: Adds or updates Next.js API routes using validated handlers, auth policy, and consistent response contracts. Use when creating or modifying files in src/app/api.
---

# Add API Route

## Goal

Create API routes that are validated, secure by default, and consistent with repository standards.

## Workflow

1. Locate or create target route in `src/app/api/**/route.ts`.
2. Import feature actions from `src/features/<feature>/actions`.
3. Import route helper from `src/services/api/route-validation`.
4. Import Zod schemas from feature `validation.ts` or `domain.ts`.
5. Implement `GET/POST/PATCH/DELETE` with `createValidatedRouteHandler`.
6. Set explicit `auth` policy and matching schema config (`params`, `query`, `body`).
7. Return consistent envelope `{ success, data/error }` with proper status codes.
8. Keep logic thin; move branching/business decisions into feature actions.

## Route Template

```ts
export const POST = createValidatedRouteHandler(
  { auth: 'private', body: CreateEntitySchema },
  async ({ body }) => {
    const entity = await createEntity(body)
    return Response.json({ success: true, data: entity }, { status: 201 })
  }
)
```

## Guardrails

- Do not parse raw body/query/params manually if helper already covers it.
- Do not duplicate validation logic that belongs to feature schemas.
- Keep route files focused and short.
