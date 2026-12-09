import { Controller, Get } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import type { Connection } from "mongoose";
import { Public } from "../auth/decorators/public.decorator";
import { ApiEnvelopeResponse, ApiErrorResponses, ApiPublicRoute } from "../common/swagger";
import { HealthResponseDto } from "./dto/health-response.dto";

@ApiTags("Health")
@Controller("health")
@Public()
@ApiPublicRoute()
@SkipThrottle()
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get()
  @ApiOperation({
    summary: "Check API health",
    description: "Public endpoint. Returns service status, uptime, and MongoDB connection state.",
  })
  @ApiEnvelopeResponse(HealthResponseDto, { description: "Service health status" })
  @ApiErrorResponses("COMMON_INTERNAL_ERROR")
  status(): { status: string; uptime: number; mongo: string } {
    return {
      status: "ok",
      uptime: process.uptime(),
      mongo: this.connection.readyState === 1 ? "connected" : "disconnected",
    };
  }
}
