# API Documentation (Swagger / OpenAPI)

## Viewing Swagger

When enabled, the API serves:

- **Swagger UI**: `http://localhost:3001/api/v1/docs`
- **OpenAPI JSON**: `http://localhost:3001/api/v1/docs-json`

## Environment switch

`SWAGGER_ENABLED` (`"true"` | `"false"`) controls whether Swagger is mounted:

- Defaults to `true` when `NODE_ENV !== "production"`.
- Defaults to `false` when `NODE_ENV === "production"`.
- When disabled, `/api/v1/docs` and `/api/v1/docs-json` return the standard `404` `COMMON_NOT_FOUND` error envelope, and Helmet keeps its strict default CSP on all routes.

## Decorating endpoints

Every controller and endpoint must use explicit `@nestjs/swagger` and `src/common/swagger` decorators (no Nest CLI plugin):

- `@ApiTags("<Tag>")` on the controller.
- `@ApiOperation({ summary, description })` on each method (include the required permission key in `description`, e.g., `"Requires users:read."`).
- `@ApiEnvelopeResponse(Model, { status, isArray })` or `@ApiPaginatedResponse(Model)` for success responses.
- `@ApiErrorResponses(...errorCodes)` with all `ERROR_CODES` keys the route can return.
- `@ApiPublicRoute()` on `@Public()` routes so the spec marks them `security: []` and `x-public: true`.

Example:

```ts
@Get(":id")
@RequirePermissions("users:read")
@ApiOperation({
  summary: "Get user by ID",
  description: "Requires users:read. Fetches a single user within the actor's scope.",
})
@ApiParam({ name: "id", description: "User ID", example: "65f1a2b3c4d5e6f7a8b9c0d0" })
@ApiEnvelopeResponse(UserResponseDto, { description: "User found" })
@ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "USER_NOT_FOUND")
findOne(@Param("id") id: string, @CurrentUser() actor: AuthenticatedUser): Promise<UserDto> {
  return this.usersService.findOne(id, actor);
}
```

## Regenerating `docs/openapi.json`

Whenever endpoints or DTOs change, regenerate and commit the deterministic OpenAPI spec:

```sh
pnpm openapi:export
```

CI runs `pnpm check:openapi`, which re-exports the spec and fails with
`OpenAPI spec is out of date, run pnpm openapi:export and commit` if the committed spec is out of date.
