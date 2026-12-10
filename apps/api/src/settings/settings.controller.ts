import { Body, Controller, Get, Patch, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import { Public } from "../auth/decorators/public.decorator";
import type { AuthenticatedUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { RequestWithId } from "../common/middleware/request-id.middleware";
import { ApiEnvelopeResponse, ApiErrorResponses, ApiPublicRoute } from "../common/swagger";
import {
  PatchPlatformSettingsDto,
  PlatformSettingsResponseDto,
  PublicSettingsResponseDto,
} from "./settings.dto";
import { SettingsService } from "./settings.service";
@ApiTags("Settings")
@Controller("settings")
export class SettingsController {
  constructor(private readonly service: SettingsService) {}
  @Get()
  @RequirePermissions("settings:read")
  @ApiOperation({ summary: "Read platform settings" })
  @ApiEnvelopeResponse(PlatformSettingsResponseDto)
  @ApiErrorResponses("AUTH_FORBIDDEN")
  get() {
    return this.service.get();
  }
  @Patch()
  @RequirePermissions("settings:update")
  @ApiOperation({ summary: "Update platform settings" })
  @ApiEnvelopeResponse(PlatformSettingsResponseDto)
  @ApiErrorResponses("AUTH_FORBIDDEN", "COMMON_VALIDATION_FAILED")
  patch(
    @Body() dto: PatchPlatformSettingsDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithId,
  ) {
    return this.service.patch(dto, actor, req.id ?? "unknown");
  }
  @Get("public")
  @Public()
  @ApiPublicRoute()
  @ApiOperation({ summary: "Read public feature switches" })
  @ApiEnvelopeResponse(PublicSettingsResponseDto)
  getPublic() {
    return this.service.getPublic();
  }
}
