import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Connection } from "mongoose";
import { RegistrationService } from "../../src/auth/registration.service";
import { createTestApp } from "../helpers/create-test-app";

jest.setTimeout(30_000);

describe("Registration persistence (integration)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let registration: RegistrationService;

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    connection = ctx.connection;
    registration = app.get(RegistrationService);
    await connection
      .collection("platformSettings")
      .updateOne({ _id: "platform" as never }, { $set: { "selfRegistration.enabled": true } });
  });
  afterAll(async () => {
    await app.close();
  });

  it("creates one user for concurrent duplicate registrations and returns identical acknowledgements", async () => {
    const input = {
      name: "Race Registration",
      email: "race-register@chowk.test",
      password: "Password123!",
    };
    const results = await Promise.all([
      registration.register(input, "race-one"),
      registration.register(input, "race-two"),
    ]);
    expect(results[0]).toEqual(results[1]);
    expect(await connection.collection("users").countDocuments({ email: input.email })).toBe(1);
  });
});
