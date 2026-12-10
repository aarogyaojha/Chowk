import "reflect-metadata";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import { AuditLog, AuditLogSchema } from "../audit/audit-log.schema";
import { OtpChallenge, OtpChallengeSchema } from "../auth/otp-challenge.schema";
import { RefreshToken, RefreshTokenSchema } from "../auth/refresh-token.schema";
import { Role, RoleSchema } from "../roles/role.schema";
import { PlatformSetting, PlatformSettingSchema } from "../settings/platform-setting.schema";
import { User, UserSchema } from "../users/user.schema";

async function main(): Promise<void> {
  const envPath = resolve(__dirname, "..", "..", ".env");
  if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required");
  }

  const connection = await mongoose.createConnection(uri).asPromise();
  try {
    const models = [
      connection.model(User.name, UserSchema),
      connection.model(Role.name, RoleSchema),
      connection.model(RefreshToken.name, RefreshTokenSchema),
      connection.model(OtpChallenge.name, OtpChallengeSchema),
      connection.model(AuditLog.name, AuditLogSchema),
      connection.model(PlatformSetting.name, PlatformSettingSchema),
    ];

    const results: Record<string, string[]> = {};
    for (const model of models) {
      results[model.modelName] = await model.syncIndexes();
    }
    console.log("Synced indexes:", JSON.stringify(results, null, 2));
  } finally {
    await connection.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
