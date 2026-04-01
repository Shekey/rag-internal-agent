# API Patterns

## Route Construction Standard

Use `createValidatedRouteHandler` from `src/services/api/route-validation.ts` for API route methods.

### Private route with body validation

```ts
export const POST = createValidatedRouteHandler(
  { auth: 'private', body: CreateEntitySchema },
  async ({ body }) => {
    const entity = await createEntity(body)
    return Response.json({ success: true, data: entity }, { status: 201 })
  }
)
```

### Query validation route

```ts
export const GET = createValidatedRouteHandler(
  { auth: 'private', query: EntityQuerySchema },
  async ({ query }) => {
    const items = await getEntities(query)
    return Response.json({ success: true, data: items })
  }
)
```

## Auth Policy

- Default policy is private if not provided.
- Use `auth: 'public'` only for intentionally public endpoints.
- Keep policy explicit in route config for clarity.

## Validation and Business Logic Split

- Route handler: validate request shape and orchestrate response.
- Feature action: execute business logic and throw domain errors.
- Service (`src/services/*`): host reusable cross-feature behavior (auth, sessions, tokens, error helpers).
- Domain/repository: map and persist data through DB client layers.

## Error Handling

- Let route-validation + `errorService` normalize unexpected errors.
- Throw `AppError` in actions for known errors (`VALIDATION`, `NOT_FOUND`, etc).
- Return `401` for unauthorized private route access.
- Log handled and unhandled server errors through `logService`.
- Prefer passing request context (`method`, `path`) into centralized error handlers.

## Logging Pattern

- Keep logging implementation under `src/services/logging/*`.
- Use `src/services/logging` exports for server and client logging utilities.
- Keep log payloads structured with `source`, `message`, and `context`.
- For client-side events/errors, send logs to the private `POST /api/logs` endpoint.

### Route-level error logging via centralized handler

```ts
return errorService.handleApiError(error, 400, {
  method: request.method,
  path: request.nextUrl.pathname,
})
```

## Response Contract

- Always return JSON with a `success` boolean.
- Include `data` on success.
- Include `error` on failures when manually returning errors.
- Prefer consistent field naming across all route files.
