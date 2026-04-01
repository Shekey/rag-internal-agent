---
name: build-component
description: Builds or updates feature UI components with clean boundaries between rendering and data logic. Use when creating or modifying files in src/features/*/components.
---

# Build Component

## Goal

Implement components that are easy to maintain and aligned with feature module boundaries.

## Workflow

1. Place component in `src/features/<feature>/components`.
2. Keep data logic in feature hooks/actions, not inside JSX-heavy files.
3. Use feature schemas/types for form and props typing.
4. Keep components focused on rendering, interaction, and accessibility.
5. Reuse existing utility functions and styling conventions.
6. Surface errors through existing app patterns (for example via hooks/toasts).

## Guardrails

- Avoid duplicating validation logic in multiple components.
- Prefer composing smaller components over very large single files.
- Keep props explicit and strongly typed.
- Keep feature-specific UI in feature folder instead of global shared space.

## Integration Checklist

- Hook/action contract matches component props and submit flow.
- Success and error states are visible to users.
- Any behavior change is reflected in docs when needed.
