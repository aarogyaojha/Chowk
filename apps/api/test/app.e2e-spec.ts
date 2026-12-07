import { Body, Controller, INestApplication, Post, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { API_PREFIX, API_VERSION } from "@chowk/shared";
import { IsNotEmpty, IsString } from "class-validator";
import { AppException } from "../src/common/app-exception";
import { getConnectionToken } from "@nestjs/mongoose";
import request from "supertest";
import { AllExceptionsFilter } from "../src/common/filters/all-exceptions.filter";
import { ResponseInterceptor } from "../src/common/interceptors/response.interceptor";
import { RequestIdMiddleware } from "../src/common/middleware/request-id.middleware";
import { HealthController } from "../src/health/health.controller";
class PayloadDto {
  @IsString() @IsNotEmpty() name!: string;
}
@Controller("test-validation")
class ValidationController {
  @Post() create(@Body() value: PayloadDto): PayloadDto {
    return value;
  }
}
describe("HTTP envelope e2e", () => {
  let app: INestApplication;
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController, ValidationController],
      providers: [{ provide: getConnectionToken(), useValue: { readyState: 1 } }],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix(`${API_PREFIX}/${API_VERSION}`);
    app.use(new RequestIdMiddleware().use);
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: (errors) =>
          new AppException(
            "COMMON_VALIDATION_FAILED",
            errors.flatMap((e: { property: string; constraints?: Record<string, string> }) =>
              Object.values(e.constraints ?? {}).map((message) => ({ field: e.property, message })),
            ),
          ),
      }),
    );
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.listen(0);
  });
  afterAll(async () => app.close());
  it("returns health envelope and request id", async () => {
    const response = await request(app.getHttpServer())
      .get(`/${API_PREFIX}/${API_VERSION}/health`)
      .expect(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.mongo).toBe("connected");
    expect(response.headers["x-request-id"]).toBeTruthy();
  });
  it("returns unknown route envelope", async () => {
    const response = await request(app.getHttpServer())
      .get(`/${API_PREFIX}/${API_VERSION}/does-not-exist`)
      .expect(404);
    expect(response.body.error.code).toBe("COMMON_NOT_FOUND");
  });
  it("returns validation envelope", async () => {
    const response = await request(app.getHttpServer())
      .post(`/${API_PREFIX}/${API_VERSION}/test-validation`)
      .send({ name: "", extra: true })
      .expect(422);
    expect(response.body.error.code).toBe("COMMON_VALIDATION_FAILED");
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: "name" })]),
    );
    console.log(JSON.stringify(response.body));
  });
});
