import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req } from "@nestjs/common";
import type { UserDto } from "@chowk/shared";
import type { AuthenticatedUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import type { PaginatedResult } from "../common/interceptors/response.interceptor";
import type { RequestWithId } from "../common/middleware/request-id.middleware";
import {
  AssignUserPermissionsDto,
  AssignUserRolesDto,
  CreateUserDto,
  ListUsersQueryDto,
  UpdateUserDto,
} from "./dto/user.dto";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @RequirePermissions("users:read")
  findAll(
    @Query() query: ListUsersQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<PaginatedResult<UserDto[]>> {
    return this.usersService.findAll(query, actor);
  }

  @Get(":id")
  @RequirePermissions("users:read")
  findOne(@Param("id") id: string, @CurrentUser() actor: AuthenticatedUser): Promise<UserDto> {
    return this.usersService.findOne(id, actor);
  }

  @Post()
  @RequirePermissions("users:create")
  create(
    @Body() dto: CreateUserDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<UserDto> {
    return this.usersService.create(dto, actor, req.id ?? "unknown");
  }

  @Patch(":id")
  @RequirePermissions("users:update")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<UserDto> {
    return this.usersService.update(id, dto, actor, req.id ?? "unknown");
  }

  @Delete(":id")
  @RequirePermissions("users:delete")
  remove(
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<{ deleted: true }> {
    return this.usersService.remove(id, actor, req.id ?? "unknown");
  }

  @Put(":id/roles")
  @RequirePermissions("users:assign-roles")
  assignRoles(
    @Param("id") id: string,
    @Body() dto: AssignUserRolesDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<UserDto> {
    return this.usersService.assignRoles(id, dto, actor, req.id ?? "unknown");
  }

  @Put(":id/permissions")
  @RequirePermissions("users:assign-permissions")
  assignPermissions(
    @Param("id") id: string,
    @Body() dto: AssignUserPermissionsDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<UserDto> {
    return this.usersService.assignPermissions(id, dto, actor, req.id ?? "unknown");
  }
}
