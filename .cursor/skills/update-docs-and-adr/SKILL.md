---
name: update-docs-and-adr
description: Updates repository knowledge artifacts after behavior or architecture changes. Use when implementation changes require documentation, rule, or ADR updates.
---

# Update Docs And ADR

## Goal

Keep team and agent knowledge synchronized with implementation changes.

## Workflow

1. Identify what changed: behavior, API contract, architecture, or workflow.
2. Update relevant canonical docs under `docs/*`.
3. Update `AGENTS.md` if operating expectations changed.
4. Update `.cursor/rules/*` if a new rule should be enforced automatically.
5. Update `.cursor/skills/*` if a repeatable workflow changed.
6. Ensure README links still point to current knowledge artifacts.

## Decision Heuristic

- Minor behavior adjustment: docs update only.
- Repeated review feedback on same issue: add or refine rule.
- Repeated implementation workflow: add or refine skill.
- Major direction change: create ADR.

## Minimal Checklist

- Affected docs updated.
- Affected rules/skills updated when needed.
- Rationale documented for non-trivial decisions.
