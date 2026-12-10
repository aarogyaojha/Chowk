import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Role, RoleSchema } from "../roles/role.schema";
import { User, UserSchema } from "../users/user.schema";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { PermissionsGuard } from "./guards/permissions.guard";
import { RefreshToken, RefreshTokenSchema } from "./refresh-token.schema";
import { RefreshTokenService } from "./refresh-token.service";
import { SettingsModule } from "../settings/settings.module";
import { RegistrationService } from "./registration.service";

@Module({
  imports: [
    SettingsModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    RegistrationService,
    RefreshTokenService,
    JwtAuthGuard,
    PermissionsGuard,
  ],
  exports: [AuthService, RefreshTokenService, JwtAuthGuard, PermissionsGuard],
})
export class AuthModule {}
