import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { PERMISSIONS, type PermissionDto } from "@chowk/shared";
import { ApiEnvelopeResponse, ApiErrorResponses } from "../common/swagger";
import { PermissionResponseDto } from "./dto/permission-response.dto";

@ApiTags("Permissions")
@Controller("permissions")
export class PermissionsController {
  @Get()
  @ApiOperation({
    summary: "List permission definitions",
    description:
      "Requires an authenticated session. Returns all registered permission keys, scopes, and descriptions.",
  })
  @ApiEnvelopeResponse(PermissionResponseDto, {
    isArray: true,
    description: "List of permission definitions",
  })
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_TOKEN_EXPIRED")
  list(): PermissionDto[] {
    return Object.entries(PERMISSIONS).map(([key, value]) => ({
      key,
      scope: value.scope,
      description: value.description,
    }));
  }
}
