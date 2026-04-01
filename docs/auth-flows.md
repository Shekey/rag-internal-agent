# Auth Flow Diagrams

Read `AUTH.md` first for what each piece is. These diagrams show what happens, step by step, in every scenario.

---

## 1. Login

```
User types email + password, clicks Sign In
│
▼
┌────────────────────────┐
│  (auth)/login/page.tsx │  ← 'use client'
│  React Hook Form       │
│  validates with Zod    │
└───────────┬────────────┘
            │
            │  fetch POST /api/auth/login
            ▼
┌────────────────────────┐
│  middleware.ts         │  /api/auth/login is in PUBLIC_API_PATHS
│  → passes through      │  no token check needed
└───────────┬────────────┘
            │
            ▼
┌────────────────────────────────┐
│  api/auth/login/route.ts       │
│                                │
│  1. parse request body         │
│  2. validate with LoginSchema  │
│  3. find user by email         │
│  4. scrypt-verify password     │
│  5. create session record      │  ← writes { jti, family, consumed:false } to store
│  6. sign access token          │  ← 15-min JWT { userId, email }
│  7. sign refresh token         │  ← 7-day JWT { userId, email, jti }
│  8. setAuthCookies on response │  ← both cookies go in Set-Cookie headers
└───────────┬────────────────────┘
            │
            │  HTTP 200 + Set-Cookie: token=...; token_refresh=...
            ▼
┌────────────────────────┐
│  Browser               │
│  stores both cookies   │  ← httpOnly, browser-only, JS cannot see them
└───────────┬────────────┘
            │
            │  mutation onSuccess fires
            ▼
┌────────────────────────┐
│  use-auth.ts           │
│  invalidate query      │  ← triggers background refetch of /api/auth/me
│  toast: "Logged in"    │
└───────────┬────────────┘
            │
            │  router.push('/todos')
            ▼
┌────────────────────────┐
│  Browser navigates     │
│  to /todos             │
│  sends cookies         │  ← browser attaches token + token_refresh automatically
└───────────┬────────────┘
            │
            ▼
            │  (see diagram 2 — normal page load)
```

---

## 2. Normal Authenticated Page Load

A logged-in user clicks a nav link (e.g. Contacts).

```
User clicks "Contacts" in Nav
│
▼
┌────────────────────────┐
│  Browser fetches       │
│  /contacts             │
│  sends cookies:        │
│    token               │  ← access token (still valid, < 15 min old)
│    token_refresh       │  ← refresh token
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  middleware.ts         │
│  reads token cookie    │
│  jwtVerify → valid     │
│  user = { id, email }  │
│  → NextResponse.next() │  ← request continues to the page
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  (main)/layout.tsx     │
│  getSessionUser()      │
│    reads token cookie  │
│    jwtVerify → valid   │
│  user exists           │
│  renders:              │
│    <Nav email={...} /> │
│    <main>{page}</>     │
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  contacts/page.tsx     │
│  renders content       │
└────────────────────────┘
```

---

## 3. Access Token Expired — Silent Refresh

User has been idle for 20 minutes. Access token (15 min) is expired. Refresh token (7 days) is still valid. The user does not need to log in again — this is transparent.

```
User navigates to /todos
│
▼
┌────────────────────────┐
│  Browser sends:        │
│    token               │  ← EXPIRED (20 min old, limit is 15)
│    token_refresh       │  ← still valid
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  middleware.ts         │
│  jwtVerify(token)      │
│  → FAILS (expired)     │
│  user = null           │
└───────────┬────────────┘
            │  access token failed → try refresh
            ▼
┌────────────────────────────────────────┐
│  middleware.ts — refresh rotation      │
│                                        │
│  jwtVerify(token_refresh) → valid      │
│  extract jti from payload              │
│  look up session by jti                │
│                                        │
│  session.consumed === false            │  ← first use, this is legitimate
│                                        │
│  sessionClient.consume(old jti)        │  ← mark old session as used
│  sessionClient.create({                │  ← new session record
│    family: same family as old,         │     same chain
│    consumed: false                     │
│  })                                    │
│  sign NEW access token                 │  ← fresh 15 min
│  sign NEW refresh token                │  ← fresh 7 days, new jti
│  attach both as Set-Cookie             │
│  user = { id, email }                  │
└───────────┬────────────────────────────┘
            │
            ▼
┌────────────────────────┐
│  (main)/layout.tsx     │
│  getSessionUser()      │
│  reads the NEW token   │  ← the rotated access token from this response
│  → valid               │
│  renders page          │
└────────────────────────┘

Session store after rotation:
  ┌────────────────────────────────────────────┐
  │  old jti → { consumed: true,  family: X }  │  ← kept for reuse detection
  │  new jti → { consumed: false, family: X }  │  ← active token
  └────────────────────────────────────────────┘
                                    ↑
                              same family
```

---

## 4. Refresh Token Reuse Attack — Detection and Nuke

An attacker steals a refresh token (e.g. via XSS or network interception). The legitimate user uses it first (normal rotation happens). Then the attacker tries to use the old stolen copy.

```
Timeline
────────────────────────────────────────────────────────────────

  T = 0      Login
             Session store:  R1 { consumed: false, family: "X" }
             User has:       token (access), token_refresh = R1

  T = 10 min Access token expires.
             ┌─ Legitimate user's browser sends R1 ─┐
             │                                       │
             │  middleware:                           │
             │    R1 found, consumed = false          │
             │    → consume R1                       │
             │    → create R2 (family: "X")          │
             │    → issue new access + R2            │
             │                                       │
             │  Session store:                       │
             │    R1 { consumed: true,  family: "X" }│
             │    R2 { consumed: false, family: "X" }│
             │                                       │
             │  User now has R2.                     │
             └───────────────────────────────────────┘

  T = 12 min ┌─ Attacker sends stolen R1 ────────────┐
             │                                       │
             │  middleware:                           │
             │    jwtVerify(R1) → valid               │  ← JWT sig is fine,
             │    look up R1 by jti                   │     it has not expired
             │    R1.consumed === true                │
             │                                       │
             │    *** REUSE DETECTED ***              │
             │                                       │
             │    sessionClient.deleteFamily("X")    │  ← nukes R1 AND R2
             │    return 401 Unauthorized            │
             │                                       │
             └───────────────────────────────────────┘

  Result:
    Attacker  → 401, gets nothing
    User      → R2 is gone from the store too
                next request will 401
                must log in again
                (intentional — we cannot tell who is
                 the real user, so both are logged out)

────────────────────────────────────────────────────────────────
```

---

## 5. Logout

```
User clicks Logout in Nav
│
▼
┌────────────────────────┐
│  nav.tsx               │
│  fetch POST            │
│  /api/auth/logout      │
└───────────┬────────────┘
            │
            ▼
┌────────────────────────────────────┐
│  api/auth/logout/route.ts          │
│                                    │
│  1. read token_refresh cookie      │
│  2. jwtVerify → extract jti        │
│  3. find session by jti            │
│  4. deleteFamily(session.family)   │  ← removes EVERY token in the chain
│  5. clearAuthCookies(response)     │  ← maxAge: 0 → browser deletes both
│  6. return { success: true }       │
└───────────┬────────────────────────┘
            │
            ▼
┌────────────────────────┐
│  nav.tsx               │
│  router.replace        │
│  ('/login')            │
└────────────────────────┘
```

---

## 6. Unauthenticated User Hits a Protected API

```
No cookies. Direct request to GET /api/todos.
│
▼
┌────────────────────────┐
│  middleware.ts         │
│  no token cookie       │
│  no refresh cookie     │
│  user = null           │
│  pathname starts       │
│  with /api/            │
│  → return 401          │
│  { error: "Unauthorized" }
└────────────────────────┘
```

---

## 7. Unauthenticated User Hits a Protected Page

This is why middleware does NOT block page routes — it lets the layout handle it instead.

```
No cookies. Browser navigates to /todos.
│
▼
┌────────────────────────┐
│  middleware.ts         │
│  no cookies            │
│  user = null           │
│  pathname = /todos     │  ← not /api/...
│  → NextResponse.next() │  ← let it through, do not 401
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  (main)/layout.tsx     │
│  getSessionUser()      │
│  no cookie → null      │
│  redirect('/login')    │  ← layout is the one that redirects
└────────────────────────┘

Why not block in middleware?
  Middleware runs before any rendering starts. If it redirected here,
  the page skeleton could not appear while the auth check ran.
  Layouts run alongside Next.js Suspense — the loading skeleton
  shows immediately while the layout resolves in the background.
```

---

## 8. Already-Logged-In User Visits the Login Page

```
User has valid cookies. Navigates to /login.
│
▼
┌────────────────────────┐
│  middleware.ts         │
│  verifies token        │
│  → user valid          │
│  → NextResponse.next() │  ← middleware does not care about page routes
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  (auth)/layout.tsx     │
│  getSessionUser()      │
│  → user exists         │
│  redirect('/todos')    │  ← sends them where they should be
└────────────────────────┘
```
