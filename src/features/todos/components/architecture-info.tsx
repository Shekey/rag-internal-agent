export default function ArchitectureInfo() {
  return (
    <>
      <div className="p-6 bg-gradient-to-r from-primary/10 to-success/10 rounded-lg border border-primary/20">
        <h2 className="font-bold text-gray-900 mb-3">✨ Architecture</h2>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>
            <strong>Generic:</strong> DTO Builder, Repository, Use-Cases (100% reusable)
          </li>
          <li>
            <strong>Feature:</strong> types.ts (Zod schemas), config.ts (3 lines), hooks.ts
          </li>
          <li>
            <strong>Validation:</strong> Zod at use-case level (single source of truth)
          </li>
          <li>
            <strong>Optimistic UI:</strong> TanStack Query with automatic rollback
          </li>
        </ul>
      </div>

      <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-sm">
        <h2 className="font-bold text-gray-900 mb-3">📁 Files per Feature</h2>
        <pre className="text-sm text-gray-700 overflow-x-auto">
          {`features/todos/
├── types.ts       (Zod schemas + types)
├── config.ts      (Entity + Repository + Use-Cases)
└── hooks/
    └── use-todos.ts (TanStack Query)`}
        </pre>
      </div>
    </>
  );
}
