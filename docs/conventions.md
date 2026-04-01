# Conventions

## General

- Use TypeScript for all source files.
- Use clear, descriptive names for functions, variables, and schemas.
- Keep business logic in feature actions/domain, not in app routes.
- Prefer small, single-purpose functions and early returns.

## Services

- Place reusable cross-feature logic in `src/services/*`.
- Keep services framework-agnostic when possible.
- Use services for shared concerns like auth/session/token/password/error handling.
- Avoid duplicating the same reusable logic across multiple feature folders.
- If a concern has multiple related files (for example server/client/contracts/helpers), group them under a single folder such as `src/services/<concern>/*`.
- For new general-purpose implementations, prefer extending an existing service folder before creating scattered files.

## Validation

- Define input/output schemas with Zod in `validation.ts`.
- Reuse feature schemas in both actions and API routes.
- Parse external/unknown input at boundaries only.

## API Responses

Use a consistent JSON envelope:

- Success: `{ success: true, data: ... }`
- Failure: `{ success: false, error: "..." }`

Use HTTP status codes that match behavior (`200`, `201`, `400`, `401`, `404`, `500`).

## Logging

- Keep all logging code under `src/services/logging/*`.
- Use `logService` from `src/services/logging` for structured server logs.
- Use `sendClientLog` from `src/services/logging` for client-side logging.
- Every caught server error must be logged before returning a response.
- Keep logs structured with `source`, `message`, and `context` fields.
- Never log secrets, tokens, passwords, or raw authorization headers.
- Use `logDuration` for operations where slow-path visibility is important.

## Server Actions

- Mark server action files with `"use server"` when required.
- Validate unknown/form input before repository calls.
- Use `revalidatePath` when writes should refresh route data.
- Throw `AppError` for known business failures.

## Environment Variables

- Validate all required env vars at startup in `src/env.ts`.
- Import from `@/env` in services — do not read `process.env` directly.
- Add optional vars with safe defaults to the `env` object; access them from one place.
- Fail fast with a clear message (`Missing required environment variable: NAME`) so misconfiguration surfaces at startup, not at runtime.

## Client Hooks

- Place React Query hooks under `src/features/<feature>/hooks`.
- Keep hook query keys stable and feature-scoped.
- Handle user-facing success/failure states in hook callbacks.
- **Decompose by concern**: prefer separate focused hooks (`useLogin`, `useRegister`, `useLogout`, `useSession`) over one large composite hook. Expose a thin convenience wrapper (e.g. `useAuth`) only when multiple components need the same combination.
- Each hook should own one mutation or one query — not both plus side effects plus translations.

## Components

- Keep feature components under `src/features/<feature>/components`.
- Keep components focused on rendering and interaction.
- Move data mutation/query logic into feature hooks/actions.

## Routes and redirects

- Route definitions and redirect helpers live in `src/services/route-config` (single source of truth). Nav and other UI import from this service. Use `getPath(key)` instead of hardcoding path strings.
- **Guard system**: Routes declare `guards: GuardEntry[]` (ordered array), not a single guard. Each guard is `{ type: 'auth' | 'membership', redirectTo: RouteKey }`. Guards are evaluated left-to-right; the first failing guard wins and redirects to its target. Empty guards array = public route. Use `evaluateGuards(pathname, context)` to evaluate the guard pipeline.
- **Public routes**: Empty `guards` array means public. Use `isPublicPath(pathname)` to check; middleware and client hook use `evaluateGuards()` for protection.
- **Multi-guard example** (PREMIUM route): Auth guard redirects to LOGIN if not logged in; membership guard (checked second) redirects to HOME if no membership. This gives different behavior based on auth state.
- **Success/failure redirects**: Defined globally in **REDIRECT_CONFIG** (defaultSuccessRedirect, defaultFailureRedirect, authSuccessRedirect, authFailureRedirect). Auth routes (LOGIN, REGISTER) use auth* keys; all others use default*. Use `getRedirectPath(routeKey, 'successRedirect' | 'failureRedirect')`.
- **Optional `next` param**: Login and register pages support a `?next=` query param for post-success redirect. Validate with `isAllowedRedirectPath(next)`; reject login/register and non-app paths to avoid open redirects.
- **Same-path no-op**: Before redirecting, if the target path equals the current path (e.g. already on login), skip the redirect.

## Form Components

- Wrap schema factory calls (e.g. `getLoginSchema(t)`) in `useMemo` — schema factories accept a translation function and must not recreate the Zod schema on every render.
- Pass only `errors.root?.message ? [errors.root.message] : []` to `<FormErrorSummary>`. Field errors belong inline next to their input; the summary banner is for server/root-level errors only.
- Extract repeated multi-step submission logic into a dedicated hook (see `useAuthSubmit` in `src/features/auth/hooks/use-auth-submit.ts` as the reference). The hook owns: action call, redirect with `?next=` support, `AuthValidationError` → field error mapping, password field clearing. Pages stay thin: `handleSubmit(onSubmit)` where `onSubmit` comes from the hook.

## Feature Public API (Barrel Files)

- Add `index.ts` only when a feature has enough public client-side surface to justify it (e.g. `auth` with multiple hooks and a shared error class).
- Mark it `'use client'` and re-export hooks, error classes, and schema factories.
- Do not re-export server-only modules (`domain.ts`, `actions.ts`) from a client barrel — server consumers import those directly.
- Feature-specific error classes that are shared between hooks and page components live in `errors.ts`, not inside hook files. Only create this file when such a class is actually needed.

## Internationalization (i18n)

- Use `next-intl` for all user-facing copy. Configuration lives under `src/services/i18n/` (routing, request, navigation).
- Keep messages in `src/services/i18n/messages/<locale>.json` with namespaces by page/feature: `shared.*`, `pages.*`, `features.*`, `feedback.*`.
- Use locale-aware navigation: import `Link`, `redirect`, `useRouter`, `usePathname` from `@/services/i18n/navigation` (not `next/navigation`) for links and redirects inside locale-scoped routes.
- Server Components: use `getTranslations('namespace')` from `next-intl/server`. Client Components: use `useTranslations('namespace')` from `next-intl`.
- For form validation messages, use schema factories that accept a translate function (e.g. `getLoginSchema(t)`) and pass `useTranslations('feedback.validation')` from the form component.
- Supported locales and default are defined in `src/services/i18n/routing.ts`. Default locale uses no URL prefix; other locales use a prefix (e.g. `/de/...`).

## Knowledge Updates

When changing behavior or standards, update at least one:

- `docs/*` for canonical guidance
- `.cursor/rules/*` for enforceable constraints
- `.cursor/skills/*` for repeatable workflows
