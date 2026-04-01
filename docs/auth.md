# Authentication System — How It Works

## The Big Picture

The app uses a **two-token rotation** pattern with **httpOnly cookies**. Two tokens live in the browser, each with a different job:

| Token | Cookie name | Lifetime | Job |
|---|---|---|---|
| Access token | `token` | 15 min | Proves identity on every request |
| Refresh token | `token_refresh` | 7 days | Gets you a new access token when the old one expires. **Single-use.** |

Both are JWTs signed with HS256 using `JWT_SECRET` from `.env.local`. Both are stored as `httpOnly` cookies — JavaScript in the page cannot read them (`document.cookie` will not show them). Only the browser and the server see them. That is the main reason cookies are used instead of localStorage.

---

## Why Two Tokens?

One token with a 7-day expiry: if stolen, the attacker has 7 full days.
One token with a 15-minute expiry: the user has to re-enter their password every 15 minutes.

Two tokens solve both:

- The **access token** is short-lived. A stolen access token is usable for at most 15 minutes.
- The **refresh token** is long-lived but **single-use**. Every time it is used, it is marked consumed and a brand-new one is issued. If an attacker steals and uses a refresh token, the legitimate user's next attempt to use the same token triggers **reuse detection**, and the entire session chain is destroyed — killing the attacker's new tokens too. See the reuse-attack diagram in `AUTH-FLOWS.md`.

---

## Where Everything Lives

```
src/
├── services/
│   ├── token.ts          → JWT sign/verify, cookie set/clear helpers
│   └── password.ts       → scrypt hash and verify
├── db/clients/
│   ├── users/index.ts    → User store (in-memory, seeded with admin@demo.com)
│   └── sessions/index.ts → Refresh-token session store (in-memory, family-based)
├── middleware.ts          → Runs on every request. Guards APIs. Does refresh rotation.
├── features/auth/
│   ├── validation.ts     → Zod schemas: LoginSchema, RegisterSchema
│   ├── domain.ts         → authRepository: login, register, findById
│   ├── actions.ts        → "use server" wrappers around the repository
│   ├── server.ts         → getSessionUser() — reads the cookie, verifies the token
│   └── hooks/
│       └── use-auth.ts   → Client-side React Query hook (login, register, logout, user)
└── app/
    ├── api/auth/
    │   ├── login/route.ts     → POST: check creds, sign tokens, set cookies
    │   ├── register/route.ts  → POST: create user, sign tokens, set cookies
    │   ├── logout/route.ts    → POST: destroy session chain, clear cookies
    │   └── me/route.ts        → GET: return current user info
    ├── (auth)/                → Route group for public pages
    │   ├── layout.tsx         → Already logged in? → redirect /todos
    │   ├── login/page.tsx
    │   └── register/page.tsx
    └── (main)/                → Route group for protected pages
        ├── layout.tsx         → Not logged in? → redirect /login. Renders Nav.
        ├── _components/nav.tsx
        ├── todos/
        ├── contacts/
        └── recipes/
```

---

## Each Piece Explained

### Password hashing — `services/password.ts`

Passwords are never stored plain text.

On register:
1. A random 16-byte **salt** is generated.
2. The password + salt are run through **scrypt** (N=16384, r=8, p=1) → 64-byte hash.
3. Both the salt and hash are stored alongside the user.

On login: the same scrypt derivation runs with the stored salt. If the output matches the stored hash, the password is correct.

Scrypt is built into Node's `crypto` module, so no extra package is needed. It is memory-hard, which makes brute-force attacks expensive.

### JWT signing and verification — `services/token.ts`

**Access token payload:**
```json
{
  "userId": "seed-admin",
  "email": "admin@demo.com",
  "iat": 1770298506,
  "exp": 1770299406
}
```
`exp` is 15 minutes after `iat`.

**Refresh token payload — same, plus one extra field:**
```json
{
  "userId": "seed-admin",
  "email": "admin@demo.com",
  "jti": "a-uuid-here",
  "iat": 1770298506,
  "exp": 1770905106
}
```
`jti` (JWT ID) is a unique identifier that links this token to a record in the server-side session store. `exp` is 7 days after `iat`.

Both tokens are signed with HS256 using `JWT_SECRET`. The secret is read at call time (not at module load) so it works safely on Next.js Edge Runtime.

### Cookies — `setAuthCookies` / `clearAuthCookies` in `services/token.ts`

Every cookie is set with these flags:

| Flag | Value | Why |
|---|---|---|
| `httpOnly` | true | JS cannot read it. Browser sends it automatically. |
| `secure` | true (prod only) | Only sent over HTTPS. |
| `sameSite` | lax | Sent on same-origin requests and top-level navigations. Blocks most CSRF. |
| `path` | / | Available on every route in the app. |
| `maxAge` | 900 or 604800 | Cookie expires at the same time as the JWT inside it. |

On logout both cookies are set with `maxAge: 0`, which tells the browser to delete them immediately.

### Session store — `db/clients/sessions/index.ts`

An in-memory `Map` that holds one record per active refresh token. Each record:

```
jti        — unique ID, matches the jti claim in the refresh JWT
family     — shared ID across every token in one rotation chain
userId    — who owns this session
email      — cached for convenience
expiresAt  — when to clean up this record
consumed   — false at first; becomes true once the token is rotated out
```

**Family** is the key concept. When a refresh token is used and a new one is issued, the new record keeps the same `family`. This forms a chain. If anyone presents a token that is already `consumed`, the server knows it is a reuse attack and calls `deleteFamily` — which removes every record in that chain in one pass.

> **Production note:** This store is an in-memory Map. It works fine in single-process deployments (`next dev`, `next start` on one machine). On serverless platforms like Vercel, each function invocation is a fresh process and the Map is empty. You would swap the inside of `sessionClient` for Redis or a database — the interface stays the same.

### Middleware — `middleware.ts`

Runs on every request except static files (`_next/static`, `favicon.ico`, etc.). Decision tree:

1. **Strip forged headers.** Any `x-user-id` or `x-user-email` header the client sent is deleted before anything else runs. These are internal-only.

2. **Public auth endpoints.** `/api/auth/login`, `/api/auth/register`, `/api/auth/logout` pass through with no token check. (You cannot require a token to log in.)

3. **Try the access token.** Read the `token` cookie, run `jwtVerify`. If it is valid, the user is authenticated. Done.

4. **Try the refresh token** (only if access token was missing or expired):
   - Verify the refresh JWT signature and expiry.
   - Look up the session by `jti`.
   - If `consumed === true` → reuse attack → `deleteFamily` → return 401.
   - If `consumed === false` → first use, legitimate → mark consumed, create new session (same family), sign new access + refresh tokens, attach them as cookies on the response.

5. **Route decision:**
   - No user + path starts with `/api/` → return `401 { error: "Unauthorized" }`.
   - No user + any other path → let through (the layout will redirect to `/login`).
   - User exists → continue.

### Server-side auth — `features/auth/server.ts`

`getSessionUser()` is used by server components (the layouts) to check the current request:

1. Read the `token` cookie using Next.js's `cookies()` API.
2. Run `jwtVerify` on it.
3. Return `{ userId, email }` if valid, `null` if not.

This is how `(main)/layout.tsx` decides: render the page, or redirect to `/login`.

It reads the cookie directly — not a header stamped by middleware — because Next.js does not reliably forward headers set via `NextResponse.next({ request: { headers } })` to server components in all runtimes.

### Client-side auth — `features/auth/hooks/use-auth.ts`

A React Query hook used by client components (the login and register forms, the todos page, etc.).

It uses **fetch** for every auth call — not server actions. Reason: httpOnly cookies are only set by the browser when a real HTTP response comes back with a `Set-Cookie` header. Server actions use React's RSC transport, which does not trigger the browser's cookie machinery.

What it exposes:

| Return value | What it is |
|---|---|
| `user` | Current user object, or `null`. Comes from polling `GET /api/auth/me`. |
| `isAuthenticated` | `true` if `user` is not null. |
| `isLoading` | `true` while the initial `/api/auth/me` fetch is in flight. |
| `login(data)` | POSTs to `/api/auth/login`. On success, invalidates the user query and shows a toast. |
| `register(data)` | POSTs to `/api/auth/register`. Same pattern. |
| `logout()` | POSTs to `/api/auth/logout`. Invalidates everything. |
| `isLoginPending` | `true` while a login request is in flight. |
| `isRegisterPending` | `true` while a register request is in flight. |

### Route groups — `(auth)/` and `(main)/`

Next.js route groups use parenthesized folder names. The parentheses do not appear in the URL — `/todos` stays `/todos` even though the file lives at `(main)/todos/page.tsx`.

Each group has its own `layout.tsx` that runs auth logic:

- **`(auth)/layout.tsx`** — the "you should not be here if you are logged in" guard. Calls `getSessionUser()`. If a user is returned, redirects to `/todos`. Otherwise renders the login or register form.
- **`(main)/layout.tsx`** — the "you must be logged in" guard. Calls `getSessionUser()`. If no user, redirects to `/login`. Otherwise renders the `Nav` component (with the email and logout button) and the page content.

The root page (`/`) also checks auth: logged in users go straight to `/todos`, everyone else sees the landing page.

---

## Why Certain Decisions Were Made

| Decision | Why |
|---|---|
| httpOnly cookies, not localStorage | localStorage is readable by any JS on the page. A single XSS vulnerability gives the attacker the token. httpOnly cookies are invisible to JS. |
| Two tokens instead of one | Short access token limits damage if stolen. Long refresh token keeps the user logged in. Single-use refresh tokens enable reuse detection. |
| scrypt, not bcrypt | Built into Node's `crypto`. No npm dependency. Same security properties (memory-hard). |
| jose, not jsonwebtoken | jose is ESM-native and works on Edge Runtime (Next.js middleware). jsonwebtoken is CJS and requires Node APIs not available on the edge. |
| Fetch in use-auth, not server actions | Server actions use RSC transport. The browser does not attach `Set-Cookie` headers from RSC responses to its cookie jar. Fetch uses normal HTTP, so cookies work. |
| Layout guards, not middleware redirects for pages | Middleware runs before any rendering starts. Putting the auth check in the layout lets Next.js show the loading skeleton immediately while the auth check resolves in parallel. |
| Session store in memory | Simplest possible implementation. The interface (`create`, `findByJti`, `consume`, `deleteFamily`) is the same regardless of backend. Swap the internals for Redis when deploying to serverless. |
| Family-based reuse detection | If you only deleted the consumed token, an attacker who uses it first silently owns the session. The legitimate user just gets a 401 with no indication of compromise. Nuking the entire family forces both parties out and flags that something is wrong. |
