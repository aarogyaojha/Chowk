import { Controller, Get } from "@nestjs/common";
import { PERMISSIONS, type PermissionDto } from "@chowk/shared";

@Controller("permissions")
export class PermissionsController {
  @Get()
  list(): PermissionDto[] {
    return Object.entries(PERMISSIONS).map(([key, value]) => ({
      key,
      scope: value.scope,
      description: value.description,
    }));
  }
}
