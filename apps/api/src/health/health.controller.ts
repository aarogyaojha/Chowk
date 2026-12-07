import { Controller, Get } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import type { Connection } from "mongoose";
@Controller("health")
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
