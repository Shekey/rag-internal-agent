# 🎯 Minimal Clean Architecture

A **minimal, production-ready** Next.js 15 app demonstrating clean architecture with maximum reusability and great DX.

## ✨ Key Features

- ✅ **Zod-First Types** - Single source of truth for validation & types
- ✅ **Generic Core** - 100% reusable DTO builder, repository, use-cases
- ✅ **Minimal Feature Code** - Just 3 files per feature
- ✅ **TanStack Query** - Optimistic UI with automatic rollback
- ✅ **Next.js 15** - Turbopack, async params, server actions
- ✅ **Tailwind 4** - CSS-first configuration
- ✅ **TypeScript** - End-to-end type safety

---

## 🚀 Quick Start

```bash
# Install
npm install

# Run dev server
npm run dev

# Open browser
http://localhost:3000
```

---

## 🧠 Knowledge System

This repository includes a layered knowledge system so teammates and AI agents follow the same standards.

### Precedence

When guidance conflicts, use this order:

1. `.cursor/rules/*.mdc`
2. `AGENTS.md`
3. `docs/*.md`
4. `README.md`

### Knowledge Files

- `docs/AGENTS.md` - repository-level operating contract for agents
- `docs/architecture.md` - architecture and module boundaries
- `docs/conventions.md` - coding and workflow conventions
- `docs/api-patterns.md` - API route patterns and response contracts
- `docs/governance.md` - PR checklist and drift-control process
- `.cursor/rules/*` - enforceable Cursor guardrails
- `.cursor/skills/*` - reusable implementation playbooks

### When To Update What

- Behavior or contract changed: update `docs/*`
- New repeated review issue: update `.cursor/rules/*`
- New repeated implementation workflow: update `.cursor/skills/*`
- Major architecture/process change: add ADR in `docs/decision-records/*`

### How To Propose Changes

1. Implement the behavior change in code.
2. Update the relevant knowledge artifact (`docs`, rules, skills, or ADR).
3. Add a short rationale in the PR description under a "Knowledge Update" heading.
4. Confirm the PR checklist in `docs/governance.md` is satisfied.

---

## 📁 Project Structure

```
src/
├── services/                      # Reusable cross-feature services
│   ├── error.ts
│   ├── password.ts
│   ├── session.ts
│   └── token.ts
│
├── db/
│   └── index.ts                  # Database client (in-memory for demo)
│
├── lib/
│   ├── dto/
│   │   └── builder.ts            # 🔑 Generic DTO builder (100% reusable)
│   │
│   ├── db-access/
│   │   └── repository.ts         # 🔑 Generic repository (100% reusable)
│   │
│   └── use-cases/
│       └── entity.ts             # 🔑 Generic use-cases (100% reusable)
│
├── features/
│   └── todos/
│       ├── types.ts              # ✨ Zod schemas + inferred types
│       ├── config.ts             # ✨ Feature glue (entity + repo + use-cases)
│       └── hooks/
│           └── use-todos.ts      # ✨ TanStack Query hooks
│
├── app/
│   ├── api/todos/                # API routes (thin layer)
│   └── todos/
│       └── page.tsx              # UI page
```

---

## 🎯 Architecture Explained

### 1. **Generic Core (100% Reusable)**

#### DTO Builder (`lib/dto/builder.ts`)

Creates entities with Zod validation and transformations:

```typescript
export const todoEntity = createEntity<TodoDB, TodoDTO>({
  name: 'todo',
  dbSchema: TodoDBSchema,  // Zod schema
  dtoSchema: TodoDTOSchema, // Zod schema
  toDTO: (db) => ({ ... }), // DB → DTO transform
  toDB: (dto) => ({ ... }), // DTO → DB transform
});
```

#### Repository (`lib/db-access/repository.ts`)

Generic CRUD operations for any entity:

```typescript
export const todoRepository = createRepository(todoEntity, 'todos');

// Auto-generates:
// - findMany(filters)
// - findOne(id)
// - create(data)
// - update(id, data)
// - delete(id)
```

#### Use-Cases (`lib/use-cases/entity.ts`)

Generic business logic with hooks:

```typescript
export const createTodo = createEntityUseCase(todoRepository, {
  validate: (input) => CreateTodoSchema.parse(input), // Zod!
  revalidate: ['/todos'],
  afterCreate: async (todo) => { ... },
});
```

---

### 2. **Feature Code (Minimal)**

For each feature, you only need **3 files**:

#### `types.ts` - Zod Schemas

```typescript
// Define schema once
export const TodoDTOSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(200),
  completed: z.boolean(),
  // ...
});

// Infer type automatically
export type TodoDTO = z.infer<typeof TodoDTOSchema>;
```

#### `config.ts` - Feature Glue

```typescript
// 1. Create entity
export const todoEntity = createEntity({ ... });

// 2. Create repository
export const todoRepository = createRepository(todoEntity, 'todos');

// 3. Create use-cases
export const createTodo = createEntityUseCase(todoRepository, { ... });
export const updateTodo = updateEntityUseCase(todoRepository, { ... });
export const deleteTodo = deleteEntityUseCase(todoRepository, { ... });

// 4. Feature-specific use-cases
export async function toggleTodo(id: string) {
  const todo = await todoRepository.findOne(id);
  return updateTodo(id, { completed: !todo.completed });
}
```

#### `hooks/use-todos.ts` - React Query

```typescript
export function useTodos() {
  return useQuery({
    queryKey: ['todos'],
    queryFn: () => getTodos(),
  });
}

export function useCreateTodo() {
  return useMutation({
    mutationFn: createTodo,
    // Optimistic updates...
  });
}
```

---

## 🌐 API Usage

### API Routes (Thin Layer)

```typescript
// app/api/todos/route.ts
export async function POST(request: NextRequest) {
  const body = await request.json();
  const todo = await createTodo(body); // Use-case handles validation!
  return Response.json({ success: true, data: todo });
}
```

### Frontend (TanStack Query)

```typescript
// app/todos/page.tsx
const { data: todos } = useTodos();
const createTodo = useCreateTodo();

await createTodo.mutateAsync({ title: 'New todo', userId });
```

---

## ✅ Benefits

### Maximum Reusability

- **Generic core**: Write once, use for all features
- **DTO builder**: Transform DB ↔ API automatically
- **Repository**: CRUD operations generated
- **Use-cases**: Business logic with hooks

### Minimal Feature Code

- **3 files per feature**: types, config, hooks
- **Zod-first**: No duplicate type definitions
- **Copy & paste**: New feature in 5 minutes

### Great DX

- **Type-safe**: End-to-end TypeScript
- **Validated**: Zod at use-case level
- **Optimistic UI**: TanStack Query built-in
- **Simple**: Clear, predictable patterns

---

## 🎓 How to Add a New Feature

1. **Create types** (`features/posts/types.ts`):

   ```typescript
   export const PostDTOSchema = z.object({ ... });
   export type PostDTO = z.infer<typeof PostDTOSchema>;
   ```

2. **Create config** (`features/posts/config.ts`):

   ```typescript
   export const postEntity = createEntity({ ... });
   export const postRepository = createRepository(postEntity, 'posts');
   export const createPost = createEntityUseCase(postRepository, { ... });
   ```

3. **Create hooks** (`features/posts/hooks/use-posts.ts`):

   ```typescript
   export function usePosts() {
     return useQuery({ queryKey: ['posts'], queryFn: getPosts });
   }
   ```

4. **Done!** Use in your components.

---

## 📊 Comparison: Before vs After

| Aspect                | Traditional          | This Architecture            |
| --------------------- | -------------------- | ---------------------------- |
| **Files per feature** | 7+ files             | **3 files**                  |
| **Type definitions**  | Separate types + Zod | **Zod only** (inferred)      |
| **Repository**        | Write per feature    | **Generic** (auto-generated) |
| **Use-cases**         | Write per feature    | **Generic** (composable)     |
| **Boilerplate**       | High                 | **Minimal**                  |
| **DX**                | Complex              | **Simple**                   |

---

## 🧪 Try It Out

### Create a Todo

```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Test todo", "userId": "user-1"}'
```

### Get All Todos

```bash
curl http://localhost:3000/api/todos
```

### Toggle Todo

```bash
curl -X POST http://localhost:3000/api/todos/YOUR_TODO_ID/toggle
```

### Get Stats

```bash
curl http://localhost:3000/api/todos/stats
```

---

## 🎨 Tech Stack

- **Next.js 15.1.3** - React framework with Turbopack
- **React 19.0.0** - UI library
- **TypeScript 5.7.2** - Type safety
- **Zod 4** - Schema validation
- **TanStack Query 5.62.7** - Data fetching & caching
- **Tailwind CSS 4.0.0** - Utility-first CSS

---

## 📝 Key Files to Study

1. **Generic DTO Builder**: `src/lib/dto/builder.ts`
2. **Generic Repository**: `src/lib/db-access/repository.ts`
3. **Generic Use-Cases**: `src/lib/use-cases/entity.ts`
4. **Feature Example**: `src/features/todos/config.ts`
5. **React Query Hooks**: `src/features/todos/hooks/use-todos.ts`

---

## 🔑 Core Principles

1. **Zod is the source of truth** - All types inferred from schemas
2. **Generic core, specific features** - Write reusable code once
3. **Composition over inheritance** - Compose use-cases, don't extend
4. **Validate at use-case level** - One place for all validation
5. **Transform at repository** - DB ↔ DTO transformations isolated

---

## 🚀 Production Ready

This architecture scales from side projects to enterprise apps:

- ✅ Replace in-memory DB with Prisma/Drizzle
- ✅ Add authentication (Clerk, NextAuth)
- ✅ Add more features (copy the pattern)
- ✅ Deploy to Vercel (zero config)

---

## 📖 License

MIT - Free to use for learning and commercial projects

---

**Happy Coding! 🎉**

_This is clean architecture done right - minimal boilerplate, maximum reusability._

# nextjs-clean-repo
