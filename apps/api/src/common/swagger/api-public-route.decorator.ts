import { applyDecorators } from "@nestjs/common";
import { ApiExtension, ApiSecurity } from "@nestjs/swagger";

export function ApiPublicRoute(): MethodDecorator & ClassDecorator {
  return applyDecorators(ApiSecurity({}), ApiExtension("x-public", true));
}
