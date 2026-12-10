import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Role, RoleSchema } from "../roles/role.schema";
import { SettingsModule } from "../settings/settings.module";
import { SmsModule } from "../sms/sms.module";
import { User, UserSchema } from "../users/user.schema";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { PermissionsGuard } from "./guards/permissions.guard";
import { OtpChallenge, OtpChallengeSchema } from "./otp-challenge.schema";
import { OtpService } from "./otp.service";
import { RefreshToken, RefreshTokenSchema } from "./refresh-token.schema";
import { RefreshTokenService } from "./refresh-token.service";
import { RegistrationService } from "./registration.service";

@Module({
  imports: [
    SettingsModule,
    SmsModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: OtpChallenge.name, schema: OtpChallengeSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    RegistrationService,
    RefreshTokenService,
    OtpService,
    JwtAuthGuard,
    PermissionsGuard,
  ],
  exports: [AuthService, RefreshTokenService, OtpService, JwtAuthGuard, PermissionsGuard],
})
export class AuthModule {}
