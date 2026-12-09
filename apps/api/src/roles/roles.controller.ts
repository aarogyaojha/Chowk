import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from "@nestjs/common";
import type { RoleDto } from "@chowk/shared";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import type { AuthenticatedUser } from "../auth/auth.types";
import type { RequestWithId } from "../common/middleware/request-id.middleware";
import { CreateRoleDto, UpdateRoleDto } from "./dto/role.dto";
import { RolesService } from "./roles.service";

@Controller("roles")
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequirePermissions("roles:read")
  findAll(@CurrentUser() actor: AuthenticatedUser): Promise<RoleDto[]> {
    return this.rolesService.findAll(actor);
  }

  @Get(":id")
  @RequirePermissions("roles:read")
  findOne(@Param("id") id: string, @CurrentUser() actor: AuthenticatedUser): Promise<RoleDto> {
    return this.rolesService.findOne(id, actor);
  }

  @Post()
  @RequirePermissions("roles:create")
  create(
    @Body() dto: CreateRoleDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<RoleDto> {
    return this.rolesService.create(dto, actor, req.id ?? "unknown");
  }

  @Patch(":id")
  @RequirePermissions("roles:update")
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
  remove(
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<{ deleted: true }> {
    return this.rolesService.remove(id, actor, req.id ?? "unknown");
  }
}
