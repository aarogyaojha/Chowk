import { Controller, Get } from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler";
import { InjectConnection } from "@nestjs/mongoose";
import type { Connection } from "mongoose";
import { Public } from "../auth/decorators/public.decorator";
@Controller("health")
@Public()
@SkipThrottle()
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}
  @Get()
  status(): { status: string; uptime: number; mongo: string } {
    return {
      status: "ok",
      uptime: process.uptime(),
      mongo: this.connection.readyState === 1 ? "connected" : "disconnected",
    };
  }
}
