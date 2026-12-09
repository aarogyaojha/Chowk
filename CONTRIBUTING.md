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

Lint, typecheck, and tests pass; coverage thresholds are never lowered; new endpoints are decorated for Swagger with `docs/openapi.json` regenerated and unit plus integration/e2e tests added; relevant docs and the Unreleased section of `CHANGELOG.md` are updated; review feedback is resolved.
