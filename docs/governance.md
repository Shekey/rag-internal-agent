# Governance

## Purpose

Keep implementation knowledge synchronized across teammates and agents as the codebase evolves.

## PR Checklist

Use this checklist for every PR:

- [ ] Code changes are aligned with `docs/architecture.md` and `docs/conventions.md`.
- [ ] API changes follow `docs/api-patterns.md`.
- [ ] At least one knowledge artifact is updated when behavior/contracts change:
  - [ ] `docs/*`
  - [ ] `.cursor/rules/*`
  - [ ] `.cursor/skills/*`
- [ ] PR description includes a **Knowledge Update** section.
- [ ] Any new pattern includes one concrete example.

## Drift-Control Process

Run a lightweight knowledge review monthly:

1. Identify duplicate or overlapping rules.
2. Remove stale rules and obsolete skills.
3. Confirm docs still match actual implementation patterns.
4. Create ADRs for any major process or architecture shifts discovered during review.

## Ownership

- PR author owns updating knowledge artifacts for their change.
- PR reviewer verifies checklist compliance before merge.
- Team lead (or rotating owner) runs monthly drift-control review.
