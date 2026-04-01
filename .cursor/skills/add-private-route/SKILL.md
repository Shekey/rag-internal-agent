---
name: add-private-route
description: Add a new private route with guard configuration. Use the multi-guard system to declare which guards protect the route and where unauthenticated/unauthorized users redirect to.
---

# Add Private Route

## Goal

Add a new route to the app with one or more guards (auth, membership) so that middleware and client-side navigation enforce access control correctly.

## Workflow

### 1. Add the route to ROUTE_CONFIG

Open `src/services/route-config/index.ts` and add a new entry to `ROUTE_CONFIG_DATA`:

```ts
{
  key: 'YOUR_ROUTE',          // Unique key for getPath()
  path: '/your-route',         // URL path
  labelKey: 'yourRoute',        // i18n key (e.g. features.yourRoute)
  guards: [                     // Array of guards (evaluated left-to-right)
    { type: 'auth', redirectTo: 'LOGIN' },      // Not logged in → /login
    { type: 'membership', redirectTo: 'HOME' },  // No membership → / (second guard)
  ],
  inNav: true,  // Show in nav (will only show if all guards pass)
}
```

### 2. Understand guard types

- **`auth`**: User must be logged in. If fails, redirects to the specified route.
- **`membership`**: User must be logged in AND have `hasMembership: true`. If fails, redirects to the specified route.
- **Order matters**: Guards are evaluated left-to-right. The first one that fails wins.

### 3. Choose guard order and redirects

Common patterns:

| Route | Guards | Behavior |
|-------|--------|----------|
| `/todos` | `[{ type: 'auth', redirectTo: 'HOME' }]` | Not logged in → /; logged in → allowed |
| `/premium` | `[{ type: 'auth', redirectTo: 'LOGIN' }, { type: 'membership', redirectTo: 'HOME' }]` | Not logged in → /login; logged in but no membership → /; has membership → allowed |
| `/about` | `[]` | Everyone allowed (public) |

### 4. Validation

After updating `ROUTE_CONFIG_DATA`:

- Run `pnpm tsc --noEmit` — the `RouteKey` type is auto-derived, so TypeScript will catch mismatches.
- Test in browser: navigate to the route unauthenticated → should redirect per first failing guard.
- Test logged in without membership (if applicable): should redirect per second guard (if present).

### 5. Use the route in code

- **In links**: `<Link href={getPath('YOUR_ROUTE')}>`
- **In redirects**: `redirect({ href: getPath('YOUR_ROUTE'), locale })`
- **In nav logic**: Nav component automatically hides the route if any guard fails (because `guards.every()` checks all).

## Key points

- The route config is the **single source of truth** for:
  - Public vs. protected routes
  - Guard order and redirect targets
  - Nav visibility
- **Middleware** evaluates guards and redirects before the page renders (server-side protection).
- **Client hook** (`useRouteGuard`) also evaluates guards as a fallback (for SPA-like behavior).
- **Nav component** filters routes: only shows them if `guards.every()` passes.

## Guardrails

- Never hardcode path strings in components; always use `getPath(key)`.
- Never add a route guard in layouts with custom logic; use the config system instead.
- If you need a third guard type (not `'auth'` or `'membership'`), it requires updating `GuardType` in the route-config and adding logic to `evaluateGuards()`, middleware, and the client hook.
- Membership status comes from the user entity (`user.hasMembership`). Ensure the user payload includes this field when logging in.
