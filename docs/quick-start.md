# ⚡ Quick Start

Get running in 30 seconds!

## 🚀 Installation

```bash
# 1. Extract the archive
unzip nextjs-minimal-clean.zip
cd nextjs-minimal-clean

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

## ✅ That's It!

Open http://localhost:3000 and you'll see:

- ✨ Todo list with optimistic updates
- 📊 Real-time statistics
- 🎨 Clean, modern UI

---

## 🎯 What to Explore

### 1. Try the UI
- Create a todo → **Instant feedback**
- Toggle completion → **Optimistic update**
- Delete a todo → **Auto-removed**

### 2. Study the Code

**Generic Core (100% reusable):**
- `src/services/api/` - API route validation and auth
- `src/services/utils/` - Shared helpers (e.g. cn, formatTime)
- `src/db/` - Data access and clients

**Feature Code (minimal):**
- `src/features/todos/types.ts` - Zod schemas
- `src/features/todos/config.ts` - Feature glue
- `src/features/todos/hooks/use-todos.ts` - React Query

### 3. Test the API

```bash
# Get all todos
curl http://localhost:3000/api/todos

# Create todo
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn clean architecture", "userId": "user-1"}'

# Toggle todo
curl -X POST http://localhost:3000/api/todos/YOUR_ID/toggle

# Get stats
curl http://localhost:3000/api/todos/stats
```

---

## 🎓 Add Your Own Feature

Copy the pattern:

1. **Create types** with Zod schemas
2. **Create config** using generic builders
3. **Create hooks** for React Query
4. **Done!**

See `README.md` for detailed guide.

---

## 📦 What's Inside

- **22 files total**
- **16 TypeScript files**
- **3 files per feature** (types, config, hooks)
- **Generic core** (100% reusable)
- **Working todo app** with optimistic UI

---

## 🐛 Common Issues

**Port 3000 in use:**
```bash
npm run dev -- -p 3001
```

**Module not found:**
```bash
rm -rf node_modules .next
npm install
```

---

**Enjoy! 🎉**
