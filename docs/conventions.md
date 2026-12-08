# Chowk conventions

| Area        | Rule                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------- |
| Slugs       | Shop slugs use lowercase letters and digits separated by single hyphens, 2–50 characters; reserved slugs are rejected |
| Files       | kebab-case; classes and React components use PascalCase                                                               |
| NestJS      | Feature module contains module, controller, service, schemas, DTOs, and tests                                         |
| Next.js     | App Router under `app/`; shared components under `components/`; feature code grouped by feature                       |
| TypeScript  | Strict mode; no `any`; prefer explicit boundary types                                                                 |
| Environment | Uppercase `SCREAMING_SNAKE_CASE`; validate at startup; never commit secrets                                           |
| Mongoose    | Plural camelCase collection names; timestamps enabled; `deletedAt` for soft delete; index `shopId`                    |
| I18n        | Localized values use `{ en, ne }`                                                                                     |
| Constants   | Shared strings, enums, constants, and error codes belong in `@chowk/shared` (`packages/shared`)                       |
| Tests       | Co-locate unit tests; cover tenant isolation, authorization, validation, and public behavior                          |
