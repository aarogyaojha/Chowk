import type { NestExpressApplication } from "@nestjs/platform-express";
import { getConnectionToken } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import { getStorageToken, ThrottlerStorageService } from "@nestjs/throttler";
import type { Connection } from "mongoose";
import { API_PREFIX, API_VERSION } from "@chowk/shared";
import { configureApp } from "../../src/bootstrap";
import { validateEnv } from "../../src/config";
import { setupSwagger } from "../../src/swagger";
import { assertSafeTestDatabaseUri } from "./test-db-guard";

export const TEST_ACCESS_SECRET = "e2e-access-secret-at-least-32-chars-long";
export const TEST_REFRESH_SECRET = "e2e-refresh-secret-at-least-32-chars-long";
export const TEST_SUPERADMIN_EMAIL = "superadmin@chowk.test";
export const TEST_SUPERADMIN_PASSWORD = "SuperadminPassword123!";

class OverrideThrottlerStorage extends ThrottlerStorageService {
  constructor(private readonly overrideLimit: number) {
    super();
  }

  override async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ) {
    const record = await super.increment(
      key,
      ttl,
      this.overrideLimit,
      blockDuration,
      throttlerName,
    );
    if (record.totalHits <= this.overrideLimit) {
      return {
        ...record,
        totalHits: Math.min(record.totalHits, limit),
        isBlocked: false,
      };
    }
    return record;
  }
}

export interface CreateTestAppOptions {
  throttleLimit?: number;
  useRealThrottle?: boolean;
  dropDatabase?: boolean;
  enableSwagger?: boolean;
}

export interface TestAppContext {
  app: NestExpressApplication;
  connection: Connection;
  apiPath: string;
}

export async function createTestApp(options: CreateTestAppOptions = {}): Promise<TestAppContext> {
  const {
    throttleLimit = 1000,
    useRealThrottle = false,
    dropDatabase = true,
    enableSwagger = false,
  } = options;
  const mongoUri = assertSafeTestDatabaseUri(process.env.MONGODB_URI_TEST);

  process.env.NODE_ENV = "test";
  process.env.PORT = "3001";
  process.env.MONGODB_URI = mongoUri;
  process.env.MONGODB_URI_TEST = mongoUri;
  process.env.WEB_ORIGIN = "http://localhost:3000";
  process.env.TRUST_PROXY = "false";
  process.env.JWT_ACCESS_SECRET = TEST_ACCESS_SECRET;
  process.env.JWT_REFRESH_SECRET = TEST_REFRESH_SECRET;
  process.env.ACCESS_TOKEN_TTL = "15m";
  process.env.REFRESH_TOKEN_TTL = "7d";
  process.env.SUPERADMIN_EMAIL = TEST_SUPERADMIN_EMAIL;
  process.env.SUPERADMIN_PASSWORD = TEST_SUPERADMIN_PASSWORD;
  process.env.COOKIE_SECURE = "false";
  process.env.SWAGGER_ENABLED = enableSwagger ? "true" : "false";

  const { AppModule } = await import("../../src/app.module");
  const builder = Test.createTestingModule({
    imports: [AppModule],
  });

  if (!useRealThrottle) {
    builder
      .overrideProvider(getStorageToken())
      .useValue(new OverrideThrottlerStorage(throttleLimit));
  }

  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>();
  app.useLogger(false);
  const config = validateEnv(process.env);
  configureApp(app, config);
  if (enableSwagger) {
    setupSwagger(app, config);
  }

  const connection = moduleRef.get<Connection>(getConnectionToken());
  if (dropDatabase) {
    assertSafeTestDatabaseUri(mongoUri);
    await connection.dropDatabase();
  }

  await app.init();
  await app.listen(0);

  return {
    app,
    connection,
    apiPath: `/${API_PREFIX}/${API_VERSION}`,
  };
}
