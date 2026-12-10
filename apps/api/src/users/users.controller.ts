import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
} from "@nestjs/common";
import { ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import type { UserDto } from "@chowk/shared";
import type { AuthenticatedUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import type { PaginatedResult } from "../common/interceptors/response.interceptor";
import type { RequestWithId } from "../common/middleware/request-id.middleware";
import {
  ApiEnvelopeResponse,
  ApiErrorResponses,
  ApiPaginatedResponse,
  DeletedResponseDto,
} from "../common/swagger";
import {
  AssignUserPermissionsDto,
  AssignUserRolesDto,
  CreateUserDto,
  ListUsersQueryDto,
  UpdateUserDto,
  UserResponseDto,
  ApproveUserDto,
  RejectUserDto,
} from "./dto/user.dto";
import { UsersService } from "./users.service";

@ApiTags("Users")
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post(":id/approve")
  @HttpCode(HttpStatus.OK)
  @RequirePermissions("users:approve")
  @ApiOperation({ summary: "Approve a pending registration" })
  @ApiEnvelopeResponse(UserResponseDto)
  @ApiErrorResponses(
    "AUTH_FORBIDDEN",
    "COMMON_VALIDATION_FAILED",
    "USER_NOT_FOUND",
    "USER_NOT_PENDING",
    "ROLE_NOT_FOUND",
    "USER_SCOPE_INVALID",
  )
  approve(
    @Param("id") id: string,
    @Body() dto: ApproveUserDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ) {
    return this.usersService.approve(id, dto, actor, req.id ?? "unknown");
  }

  @Post(":id/reject")
  @HttpCode(HttpStatus.OK)
  @RequirePermissions("users:approve")
  @ApiOperation({ summary: "Reject a pending registration" })
  @ApiEnvelopeResponse(DeletedResponseDto)
  @ApiErrorResponses("AUTH_FORBIDDEN", "USER_NOT_FOUND", "USER_NOT_PENDING")
  reject(
    @Param("id") id: string,
    @Body() dto: RejectUserDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ) {
    return this.usersService.reject(id, dto.reason, actor, req.id ?? "unknown");
  }

  @Get()
  @RequirePermissions("users:read")
  @ApiOperation({
    summary: "List users",
    description: "Requires users:read. Lists users scoped to the authenticated actor's tenant.",
  })
  @ApiPaginatedResponse(UserResponseDto, "Paginated list of users")
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "COMMON_VALIDATION_FAILED")
  findAll(
    @Query() query: ListUsersQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<PaginatedResult<UserDto[]>> {
    return this.usersService.findAll(query, actor);
  }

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

  @Post()
  @RequirePermissions("users:create")
  @ApiOperation({
    summary: "Create user",
    description: "Requires users:create. Creates a new user within the actor's scope.",
  })
  @ApiEnvelopeResponse(UserResponseDto, { status: 201, description: "User created" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "USER_PHONE_TAKEN",
    "USER_SCOPE_INVALID",
    "ROLE_NOT_FOUND",
    "PERMISSION_UNKNOWN",
  )
  create(
    @Body() dto: CreateUserDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<UserDto> {
    return this.usersService.create(dto, actor, req.id ?? "unknown");
  }

  @Patch(":id")
  @RequirePermissions("users:update")
  @ApiOperation({
    summary: "Update user",
    description: "Requires users:update. Updates user profile or status.",
  })
  @ApiParam({ name: "id", description: "User ID", example: "65f1a2b3c4d5e6f7a8b9c0d0" })
  @ApiEnvelopeResponse(UserResponseDto, { description: "User updated" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "COMMON_VALIDATION_FAILED",
    "USER_NOT_FOUND",
    "USER_EMAIL_TAKEN",
    "USER_PHONE_TAKEN",
  )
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
  @ApiOperation({
    summary: "Delete user",
    description: "Requires users:delete. Deletes a user within the actor's scope.",
  })
  @ApiParam({ name: "id", description: "User ID", example: "65f1a2b3c4d5e6f7a8b9c0d0" })
  @ApiEnvelopeResponse(DeletedResponseDto, { description: "User deleted" })
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "USER_NOT_FOUND")
  remove(
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<{ deleted: true }> {
    return this.usersService.remove(id, actor, req.id ?? "unknown");
  }

  @Put(":id/roles")
  @RequirePermissions("users:assign-roles")
  @ApiOperation({
    summary: "Assign roles to user",
    description: "Requires users:assign-roles. Replaces the user's assigned roles.",
  })
  @ApiParam({ name: "id", description: "User ID", example: "65f1a2b3c4d5e6f7a8b9c0d0" })
  @ApiEnvelopeResponse(UserResponseDto, { description: "User roles updated" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "COMMON_VALIDATION_FAILED",
    "USER_NOT_FOUND",
    "ROLE_NOT_FOUND",
    "USER_SCOPE_INVALID",
  )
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
  @ApiOperation({
    summary: "Assign permission overrides to user",
    description:
      "Requires users:assign-permissions. Replaces the user's granted and denied permission overrides.",
  })
  @ApiParam({ name: "id", description: "User ID", example: "65f1a2b3c4d5e6f7a8b9c0d0" })
  @ApiEnvelopeResponse(UserResponseDto, { description: "User permissions updated" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "COMMON_VALIDATION_FAILED",
    "USER_NOT_FOUND",
    "PERMISSION_UNKNOWN",
  )
  assignPermissions(
    @Param("id") id: string,
    @Body() dto: AssignUserPermissionsDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ): Promise<UserDto> {
    return this.usersService.assignPermissions(id, dto, actor, req.id ?? "unknown");
  }
}
