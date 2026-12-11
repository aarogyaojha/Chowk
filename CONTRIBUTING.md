# Contributing

## Branches

Use `<type>/<kebab-case-description>`: `feat/`, `fix/`, `chore/`, or `docs/`.

## Commits

Use Conventional Commits: `<type>(<scope>): <imperative summary>`. Allowed types and scopes are enforced by commitlint.

```text
feat(web): add shop landing page
fix(api): scope tracking lookup by shop
docs(docs): clarify template behavior
```

## Pull requests

Squash merge. Before opening a PR, confirm:

- [ ] Change matches the relevant docs and has focused scope.
- [ ] Lint, typecheck, and tests pass.
- [ ] Docs and `CHANGELOG.md` are updated.
- [ ] No secrets or unrelated generated files are included.

## Definition of done

Lint and typecheck pass; unit tests pass (and integration/e2e/coverage when not in fast mode; coverage thresholds are never lowered); new API endpoints are decorated for Swagger with `docs/openapi.json` regenerated (`pnpm openapi:export`); affected docs (`README.md`, `docs/*`, `AGENTS.md`, `CHANGELOG.md` Unreleased) are updated in the same commit; review feedback is resolved. In fast mode, version bumps, tags, and extra test suites are skipped while docs and security invariants remain required.
