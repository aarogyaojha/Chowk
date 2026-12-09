import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { configureApp } from "./bootstrap";
import { validateEnv } from "./config";
import { setupSwagger } from "./swagger";

async function bootstrap(): Promise<void> {
  const config = validateEnv(process.env);
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configureApp(app, config);
  setupSwagger(app, config);
  await app.listen(config.PORT);
}

void bootstrap();
