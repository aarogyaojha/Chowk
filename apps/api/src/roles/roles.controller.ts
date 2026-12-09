import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import type { RoleDto } from "@chowk/shared";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import type { AuthenticatedUser } from "../auth/auth.types";
import type { RequestWithId } from "../common/middleware/request-id.middleware";
import { ApiEnvelopeResponse, ApiErrorResponses, DeletedResponseDto } from "../common/swagger";
import { CreateRoleDto, RoleResponseDto, UpdateRoleDto } from "./dto/role.dto";
import { RolesService } from "./roles.service";

@ApiTags("Roles")
@Controller("roles")
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequirePermissions("roles:read")
  @ApiOperation({
    summary: "List roles",
    description: "Requires roles:read. Lists roles visible to the authenticated actor's scope.",
  })
  @ApiEnvelopeResponse(RoleResponseDto, { isArray: true, description: "List of roles" })
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN")
  findAll(@CurrentUser() actor: AuthenticatedUser): Promise<RoleDto[]> {
    return this.rolesService.findAll(actor);
  }

  @Get(":id")
  @RequirePermissions("roles:read")
  @ApiOperation({
    summary: "Get role by ID",
    description: "Requires roles:read. Fetches a single role.",
  })
  @ApiParam({ name: "id", description: "Role ID", example: "65f1a2b3c4d5e6f7a8b9c0d1" })
  @ApiEnvelopeResponse(RoleResponseDto, { description: "Role found" })
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "ROLE_NOT_FOUND")
  findOne(@Param("id") id: string, @CurrentUser() actor: AuthenticatedUser): Promise<RoleDto> {
    return this.rolesService.findOne(id, actor);
  }

  @Post()
  @RequirePermissions("roles:create")
  @ApiOperation({
    summary: "Create role",
    description: "Requires roles:create. Creates a custom role.",
  })
  @ApiEnvelopeResponse(RoleResponseDto, { status: 201, description: "Role created" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "COMMON_VALIDATION_FAILED",
    "ROLE_SLUG_TAKEN",
    "ROLE_SCOPE_INVALID",
    "PERMISSION_UNKNOWN",
  )
  create(
    @Body() dto: CreateRoleDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<RoleDto> {
    return this.rolesService.create(dto, actor, req.id ?? "unknown");
  }

  @Patch(":id")
  @RequirePermissions("roles:update")
  @ApiOperation({
    summary: "Update role",
    description: "Requires roles:update. Updates a non-system role.",
  })
  @ApiParam({ name: "id", description: "Role ID", example: "65f1a2b3c4d5e6f7a8b9c0d1" })
  @ApiEnvelopeResponse(RoleResponseDto, { description: "Role updated" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "COMMON_VALIDATION_FAILED",
    "ROLE_NOT_FOUND",
    "ROLE_SYSTEM_PROTECTED",
    "ROLE_SLUG_TAKEN",
    "ROLE_SCOPE_INVALID",
    "PERMISSION_UNKNOWN",
  )
  update(
    @Param("id") id: string,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<RoleDto> {
    return this.rolesService.update(id, dto, actor, req.id ?? "unknown");
  }

  @Delete(":id")
  @RequirePermissions("roles:delete")
  @ApiOperation({
    summary: "Delete role",
    description: "Requires roles:delete. Deletes a non-system role.",
  })
  @ApiParam({ name: "id", description: "Role ID", example: "65f1a2b3c4d5e6f7a8b9c0d1" })
  @ApiEnvelopeResponse(DeletedResponseDto, { description: "Role deleted" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "ROLE_NOT_FOUND",
    "ROLE_SYSTEM_PROTECTED",
  )
  remove(
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<{ deleted: true }> {
    return this.rolesService.remove(id, actor, req.id ?? "unknown");
  }
}
