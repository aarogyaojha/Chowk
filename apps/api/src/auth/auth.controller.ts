import { Body, Controller, Get, HttpCode, Post, Req, Res } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { CookieOptions, Request, Response } from "express";
import {
  API_PREFIX,
  API_VERSION,
  type AuthLoginDto,
  type AuthMeDto,
  type AuthRefreshDto,
} from "@chowk/shared";
import { ApiEnvelopeResponse, ApiErrorResponses, ApiPublicRoute } from "../common/swagger";
import type { AuthenticatedUser } from "./auth.types";
import { AuthService } from "./auth.service";
import { CurrentUser } from "./decorators/current-user.decorator";
import { Public } from "./decorators/public.decorator";
import {
  AuthLoginResponseDto,
  AuthLogoutResponseDto,
  AuthMeResponseDto,
  AuthRefreshResponseDto,
  ConfirmPhoneVerificationDto,
  LoginDto,
  PhoneVerificationConfirmedResponseDto,
  PhoneVerificationSentResponseDto,
  RegisterDto,
  RegistrationResponseDto,
} from "./dto/auth.dto";
import {
  OTP_CONFIRM_THROTTLE_LIMIT,
  OTP_CONFIRM_THROTTLE_TTL_MS,
  OTP_SEND_THROTTLE_LIMIT,
  OTP_SEND_THROTTLE_TTL_MS,
  REGISTER_THROTTLE_LIMIT,
  REGISTER_THROTTLE_TTL_MS,
} from "../rate-limit.constants";
import { OtpService } from "./otp.service";
import { RefreshTokenService } from "./refresh-token.service";

export const REFRESH_COOKIE_NAME = "chowk_refresh";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  private readonly cookieSecure: boolean;
  private readonly cookiePath = `/${API_PREFIX}/${API_VERSION}/auth`;

  constructor(
    private readonly authService: AuthService,
    private readonly otpService: OtpService,
    private readonly refreshTokenService: RefreshTokenService,
    configService: ConfigService,
  ) {
    this.cookieSecure = configService.get<boolean>("COOKIE_SECURE") ?? false;
  }

  @Public()
  @ApiPublicRoute()
  @Post("register")
  @HttpCode(202)
  @Throttle({ default: { limit: REGISTER_THROTTLE_LIMIT, ttl: REGISTER_THROTTLE_TTL_MS } })
  @ApiOperation({ summary: "Submit a self-registration for approval" })
  @ApiEnvelopeResponse(RegistrationResponseDto, { status: 202 })
  @ApiErrorResponses(
    "AUTH_REGISTRATION_DISABLED",
    "PHONE_DISABLED",
    "COMMON_VALIDATION_FAILED",
    "COMMON_RATE_LIMITED",
  )
  register(@Body() dto: RegisterDto, @Req() req: Request & { id?: string }) {
    return this.authService.register(dto, req.id ?? "unknown");
  }

  @Public()
  @ApiPublicRoute()
  @Post("login")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({
    summary: "Authenticate with email/phone and password",
    description:
      "Public endpoint. Validates credentials, sets the HTTP-only chowk_refresh cookie, and returns a JWT access token.",
  })
  @ApiEnvelopeResponse(AuthLoginResponseDto, { description: "Authenticated successfully" })
  @ApiErrorResponses(
    "COMMON_VALIDATION_FAILED",
    "AUTH_INVALID_CREDENTIALS",
    "AUTH_ACCOUNT_DISABLED",
    "AUTH_ACCOUNT_PENDING",
    "COMMON_RATE_LIMITED",
  )
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthLoginDto> {
    const { result, refreshToken } = await this.authService.login(dto.identifier, dto.password);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.refreshCookieOptions());
    return result;
  }

  @Public()
  @ApiPublicRoute()
  @Post("refresh")
  @HttpCode(200)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({
    summary: "Rotate refresh token and issue new access token",
    description:
      "Public endpoint. Reads the chowk_refresh HTTP-only cookie, rotates the refresh token, and returns a new JWT access token.",
  })
  @ApiEnvelopeResponse(AuthRefreshResponseDto, { description: "Token refreshed successfully" })
  @ApiErrorResponses(
    "AUTH_REFRESH_INVALID",
    "AUTH_ACCOUNT_DISABLED",
    "AUTH_ACCOUNT_PENDING",
    "COMMON_RATE_LIMITED",
  )
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthRefreshDto> {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const { result, refreshToken } = await this.authService.refresh(rawToken);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.refreshCookieOptions());
    return result;
  }

  @Post("logout")
  @HttpCode(200)
  @ApiOperation({
    summary: "Log out and revoke refresh token",
    description:
      "Requires an authenticated session. Revokes the current refresh token family and clears the chowk_refresh cookie.",
  })
  @ApiEnvelopeResponse(AuthLogoutResponseDto, { description: "Logged out successfully" })
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_TOKEN_EXPIRED")
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ loggedOut: true }> {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    await this.authService.logout(rawToken);
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: this.cookieSecure,
      path: this.cookiePath,
    });
    return { loggedOut: true };
  }

  @Get("me")
  @ApiOperation({
    summary: "Get current authenticated user",
    description:
      "Requires an authenticated session. Returns the current actor profile and effective permissions.",
  })
  @ApiEnvelopeResponse(AuthMeResponseDto, { description: "Current user profile" })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_TOKEN_EXPIRED",
    "AUTH_ACCOUNT_DISABLED",
    "AUTH_ACCOUNT_PENDING",
  )
  me(@CurrentUser() actor: AuthenticatedUser): AuthMeDto {
    return this.authService.me(actor);
  }

  @Post("phone/verification/send")
  @HttpCode(200)
  @Throttle({ default: { limit: OTP_SEND_THROTTLE_LIMIT, ttl: OTP_SEND_THROTTLE_TTL_MS } })
  @ApiOperation({
    summary: "Send phone verification OTP",
    description:
      "Requires an authenticated active user with a phone number. Sends a 6-digit verification code via SMS.",
  })
  @ApiEnvelopeResponse(PhoneVerificationSentResponseDto, {
    description: "Verification code sent",
  })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "PHONE_DISABLED",
    "SMS_DISABLED",
    "PHONE_NOT_SET",
    "PHONE_ALREADY_VERIFIED",
    "COMMON_RATE_LIMITED",
    "SMS_PROVIDER_UNAVAILABLE",
    "SMS_SEND_FAILED",
  )
  sendPhoneVerification(
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request & { id?: string },
  ) {
    return this.otpService.sendPhoneVerification(user, req.id ?? "unknown");
  }

  @Post("phone/verification/confirm")
  @HttpCode(200)
  @Throttle({ default: { limit: OTP_CONFIRM_THROTTLE_LIMIT, ttl: OTP_CONFIRM_THROTTLE_TTL_MS } })
  @ApiOperation({
    summary: "Confirm phone verification OTP",
    description: "Verifies the 6-digit OTP code and marks the authenticated user's phone verified.",
  })
  @ApiEnvelopeResponse(PhoneVerificationConfirmedResponseDto, {
    description: "Phone verified successfully",
  })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "COMMON_VALIDATION_FAILED",
    "AUTH_OTP_INVALID",
    "COMMON_RATE_LIMITED",
  )
  confirmPhoneVerification(
    @Body() dto: ConfirmPhoneVerificationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request & { id?: string },
  ) {
    return this.otpService.confirmPhoneVerification(dto.code, user, req.id ?? "unknown");
  }

  private refreshCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: "lax",
      secure: this.cookieSecure,
      path: this.cookiePath,
      maxAge: this.refreshTokenService.ttlMs,
    };
  }
}
