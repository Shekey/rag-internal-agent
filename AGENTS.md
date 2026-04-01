# Agent Operating Contract

This repository uses a layered knowledge system. Follow this precedence when instructions conflict:

1. `.cursor/rules/*.mdc`
2. `AGENTS.md`
3. `docs/*.md`
4. `README.md`

## Core Expectations

- Keep changes aligned with the feature architecture in `src/features/*`.
- Centralize reusable cross-feature logic in `src/services/*`.
- Prefer existing shared abstractions over ad-hoc implementations.
- For API routes, use validated handlers from `src/services/api/route-validation.ts`.
- Keep route handlers thin and delegate business logic to feature actions/domain.
- Keep response shape consistent: `{ success: boolean, data?: unknown, error?: string }`.

## Definition Of Done

- Behavior change implemented and validated.
- Types compile and lint remains clean for changed files.
- Any new API behavior follows `docs/api-patterns.md`.
- PR checklist in `docs/governance.md` is satisfied for the change.
- Knowledge artifacts are updated when needed:
  - update `docs/*` for behavior/pattern changes
  - update `.cursor/rules/*` for new enforcement rules
  - update `.cursor/skills/*` for reusable workflows
  - add ADR for significant architecture/process decisions

## If Unsure

- Follow existing patterns in `src/features/contacts`, `src/features/todos`, and `src/app/api`.
- Choose consistency over novelty.
- If a new approach is required, document the decision in `docs/decision-records`.
