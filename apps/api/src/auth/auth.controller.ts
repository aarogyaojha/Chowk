import { Body, Controller, Get, HttpCode, Post, Req, Res } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Throttle } from "@nestjs/throttler";
import type { CookieOptions, Request, Response } from "express";
import {
  API_PREFIX,
  API_VERSION,
  type AuthLoginDto,
  type AuthMeDto,
  type AuthRefreshDto,
} from "@chowk/shared";
import type { AuthenticatedUser } from "./auth.types";
import { AuthService } from "./auth.service";
import { CurrentUser } from "./decorators/current-user.decorator";
import { Public } from "./decorators/public.decorator";
import { LoginDto } from "./dto/auth.dto";
import { RefreshTokenService } from "./refresh-token.service";

export const REFRESH_COOKIE_NAME = "chowk_refresh";

@Controller("auth")
export class AuthController {
  private readonly cookieSecure: boolean;
  private readonly cookiePath = `/${API_PREFIX}/${API_VERSION}/auth`;

  constructor(
    private readonly authService: AuthService,
    private readonly refreshTokenService: RefreshTokenService,
    configService: ConfigService,
  ) {
    this.cookieSecure = configService.get<boolean>("COOKIE_SECURE") ?? false;
  }

  @Public()
  @Post("login")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthLoginDto> {
    const { result, refreshToken } = await this.authService.login(dto.identifier, dto.password);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.refreshCookieOptions());
    return result;
  }

  @Public()
  @Post("refresh")
  @HttpCode(200)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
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
  me(@CurrentUser() actor: AuthenticatedUser): AuthMeDto {
    return this.authService.me(actor);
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
