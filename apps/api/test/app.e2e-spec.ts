import {
  Body,
  Controller,
  Get,
  Post,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { Test } from "@nestjs/testing";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { getConnectionToken } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import { IsNotEmpty, IsString, ValidateNested } from "class-validator";
import request from "supertest";
import { API_PREFIX, API_VERSION } from "@chowk/shared";
import { configureApp } from "../src/bootstrap";
import { validateEnv } from "../src/config";
import { HealthController } from "../src/health/health.controller";
import { THROTTLE_LIMIT, THROTTLE_TTL_MS } from "../src/rate-limit.constants";

class ProfileDto {
  @IsString()
  @IsNotEmpty()
  name!: string;
}

class PayloadDto {
  @ValidateNested()
  @Type(() => ProfileDto)
  profile!: ProfileDto;
}

@Controller("test-validation")
class ValidationController {
  @Post()
  create(@Body() value: PayloadDto): PayloadDto {
    return value;
  }
}

@Controller("test-auth")
class AuthController {
  @Get("unauthenticated")
  unauthenticated(): never {
    throw new UnauthorizedException();
  }

  @Get("forbidden")
  forbidden(): never {
    throw new ForbiddenException();
  }
}

@Controller("test-throttle")
class ThrottleController {
  @Get()
  status(): { ok: true } {
    return { ok: true };
  }
}

describe("HTTP envelope e2e", () => {
  let app: NestExpressApplication;
  const apiPath = "/" + API_PREFIX + "/" + API_VERSION;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: THROTTLE_TTL_MS, limit: THROTTLE_LIMIT }])],
      controllers: [HealthController, ValidationController, AuthController, ThrottleController],
      providers: [
        { provide: getConnectionToken(), useValue: { readyState: 1 } },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(
      app,
      validateEnv({
        NODE_ENV: "test",
        PORT: 3001,
        MONGODB_URI: "mongodb://localhost:27017/chowk",
        WEB_ORIGIN: "http://localhost:3000",
        TRUST_PROXY: "false",
        JWT_ACCESS_SECRET: "test-access-secret-must-be-at-least-32-chars",
        JWT_REFRESH_SECRET: "test-refresh-secret-must-be-at-least-32-chars",
        SUPERADMIN_EMAIL: "admin@chowk.local",
        SUPERADMIN_PASSWORD: "SuperadminPassword123!",
      }),
    );
    await app.listen(0);
  });

  afterAll(async () => app.close());

  it("returns health envelope and request id", async () => {
    const response = await request(app.getHttpServer())
      .get(apiPath + "/health")
      .expect(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.mongo).toBe("connected");
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  it("returns unknown route envelope", async () => {
    const response = await request(app.getHttpServer())
      .get(apiPath + "/does-not-exist")
      .expect(404);
    expect(response.body.error.code).toBe("COMMON_NOT_FOUND");
  });

  it("returns nested validation details", async () => {
    const response = await request(app.getHttpServer())
      .post(apiPath + "/test-validation")
      .send({ profile: { name: "" } })
      .expect(422);
    expect(response.body.error.code).toBe("COMMON_VALIDATION_FAILED");
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: "profile.name" })]),
    );
    console.log(JSON.stringify(response.body));
  });

  it.each([
    ["unauthenticated", 401, "AUTH_UNAUTHENTICATED"],
    ["forbidden", 403, "AUTH_FORBIDDEN"],
  ] as const)("returns %s envelope", async (route, status, code) => {
    const response = await request(app.getHttpServer())
      .get(apiPath + "/test-auth/" + route)
      .expect(status);
    expect(response.body.error.code).toBe(code);
    expect(response.body.error.requestId).toBe(response.headers["x-request-id"]);
    console.log(JSON.stringify(response.body));
  });

  it("limits 65 non-health requests while leaving health available", async () => {
    let limitedResponse: request.Response | undefined;
    let limitedAt = 0;
    for (let index = 1; index <= THROTTLE_LIMIT + 5; index += 1) {
      const response = await request(app.getHttpServer()).get(apiPath + "/test-throttle");
      if (response.status === 429 && !limitedResponse) {
        limitedResponse = response;
        limitedAt = index;
      }
    }
    expect(limitedAt).toBe(THROTTLE_LIMIT + 1);
    expect(limitedResponse?.body.error.code).toBe("COMMON_RATE_LIMITED");
    console.log("First 429 response: " + JSON.stringify(limitedResponse?.body));
    await request(app.getHttpServer())
      .get(apiPath + "/health")
      .expect(200);
    console.log("Health after rate limit: HTTP 200");
  });
});
