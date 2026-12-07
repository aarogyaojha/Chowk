# Chowk agent instructions

## Summary and layout

Chowk is a multi-tenant shop site builder. See [README](README.md) and the relevant [docs](docs/).

- `apps/web`: Next.js public sites and admin UI.
- `apps/api`: NestJS API with Mongoose and MongoDB.
- `packages/shared` (`@chowk/shared`): shared types, constants, enums, and error codes.
- `docs/`: architecture, API, conventions, templates, and ADRs.

## Commands

| Command          | Purpose                        |
| ---------------- | ------------------------------ |
| `pnpm install`   | Install workspace dependencies |
| `pnpm lint`      | Lint                           |
| `pnpm typecheck` | Typecheck app/package projects |
| `pnpm test`      | Run tests                      |
| `pnpm format`    | Format files                   |

## Hard rules

- Read this file and only the `docs/` files relevant to the task.
- Do only the requested task; follow `docs/`.
- No magic strings: constants, enums, and error codes live in `@chowk/shared` (`packages/shared`).
- Every tenant query is scoped by `shopId`.
- Use Conventional Commits.
- Update `CHANGELOG.md` Unreleased and this Status log after each task.
- Final reply under 15 lines.
- Avoid re-reading unchanged files, large outputs, exploratory refactors, and extra verification. Use targeted searches and line ranges.

## Status log

- Step 1 — 2026-12-07: Initialized repository foundation and documentation.
- Step 1.5 — 2026-12-07: Verified tooling and finalized Chowk project metadata.
