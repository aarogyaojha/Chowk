import { ValidationPipe } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { API_PREFIX, API_VERSION, HEADERS } from "@chowk/shared";
import { AppException } from "./common/app-exception";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { requestIdMiddleware } from "./common/middleware/request-id.middleware";
import type { AppConfig } from "./config";

export function configureApp(app: NestExpressApplication, config: AppConfig): void {
  app.set("trust proxy", config.TRUST_PROXY);
  app.setGlobalPrefix(API_PREFIX + "/" + API_VERSION);
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({
    origin: config.WEB_ORIGIN,
    credentials: true,
    exposedHeaders: [HEADERS.REQUEST_ID],
  });
  app.use(requestIdMiddleware);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const details: Array<{ field: string; message: string }> = [];
        const visit = (items: typeof errors, parent = ""): void => {
          for (const error of items) {
            const field = parent ? parent + "." + error.property : error.property;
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
}
