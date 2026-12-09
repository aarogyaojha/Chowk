import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { configureApp } from "./bootstrap";
import { shouldWarnSwaggerInProduction, validateEnv } from "./config";
import { setupSwagger } from "./swagger";

async function bootstrap(): Promise<void> {
  const config = validateEnv(process.env);
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configureApp(app, config);
  setupSwagger(app, config);
  if (shouldWarnSwaggerInProduction(config)) {
    Logger.warn(
      "SWAGGER_ENABLED=true with NODE_ENV=production; Swagger is publicly enabled.",
      "Bootstrap",
    );
  }
  await app.listen(config.PORT);
}

void bootstrap();
