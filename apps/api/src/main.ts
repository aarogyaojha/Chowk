import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { API_PREFIX, API_VERSION, ERROR_CODES, HEADERS } from "@chowk/shared";
import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import { AppException } from "./common/app-exception";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { RequestIdMiddleware } from "./common/middleware/request-id.middleware";
import { validateEnv } from "./config";
async function bootstrap(): Promise<void> {
  const config = validateEnv(process.env);
  const app = await NestFactory.create(AppModule);
  app.getHttpAdapter().getInstance().set("trust proxy", config.TRUST_PROXY);
  app.setGlobalPrefix(`${API_PREFIX}/${API_VERSION}`);
  app.use(helmet());
  app.enableCors({
    origin: config.WEB_ORIGIN,
    credentials: true,
    exposedHeaders: [HEADERS.REQUEST_ID],
  });
  app.use(new RequestIdMiddleware().use);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const details: Array<{ field: string; message: string }> = [];
        const visit = (items: typeof errors, parent = ""): void => {
          for (const error of items) {
            const field = parent ? `${parent}.${error.property}` : error.property;
            for (const message of Object.values(error.constraints ?? {}))
              details.push({ field, message });
            visit(error.children ?? [], field);
          }
        };
        visit(errors);
        return new AppException("COMMON_VALIDATION_FAILED", details);
      },
    }),
  );
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();
  await app.listen(config.PORT);
}
void bootstrap();
export { ERROR_CODES };
