import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Res } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import { PUBLIC_SHOP_CACHE_CONTROL, PUBLIC_SHOP_THROTTLE } from "@chowk/shared";
import { Public } from "../auth/decorators/public.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import {
  ApiEnvelopeResponse,
  ApiErrorResponses,
  ApiPaginatedResponse,
  ApiPublicRoute,
  DeletedResponseDto,
} from "../common/swagger";
import { AdsService } from "./ads.service";
import { AdListQueryDto, AdResponseDto, CreateAdDto, PublicAdDto, UpdateAdDto } from "./dto/ad.dto";

@ApiTags("ads")
@ApiBearerAuth()
@Controller("ads")
export class AdsController {
  constructor(private readonly service: AdsService) {}

  @Post()
  @RequirePermissions("ads:create")
  @ApiOperation({ summary: "Create an advertisement" })
  @ApiEnvelopeResponse(AdResponseDto, { status: 201 })
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "COMMON_VALIDATION_FAILED")
  create(@Body() dto: CreateAdDto) {
    return this.service.create(dto);
  }

  @Get()
  @RequirePermissions("ads:read")
  @ApiOperation({ summary: "List advertisements" })
  @ApiPaginatedResponse(AdResponseDto)
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "COMMON_VALIDATION_FAILED")
  list(@Query() query: AdListQueryDto) {
    return this.service.list(query);
  }

  @Get(":id")
  @RequirePermissions("ads:read")
  @ApiOperation({ summary: "Read an advertisement" })
  @ApiEnvelopeResponse(AdResponseDto)
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "AD_NOT_FOUND")
  get(@Param("id") id: string) {
    return this.service.get(id);
  }

  @Patch(":id")
  @RequirePermissions("ads:update")
  @ApiOperation({ summary: "Update an advertisement" })
  @ApiEnvelopeResponse(AdResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "AD_NOT_FOUND",
    "COMMON_VALIDATION_FAILED",
  )
  update(@Param("id") id: string, @Body() dto: UpdateAdDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @RequirePermissions("ads:delete")
  @ApiOperation({ summary: "Delete an advertisement" })
  @ApiEnvelopeResponse(DeletedResponseDto)
  @ApiErrorResponses("AUTH_UNAUTHENTICATED", "AUTH_FORBIDDEN", "AD_NOT_FOUND")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}

@ApiTags("public shops")
@Controller("public/shops")
export class PublicAdsController {
  constructor(private readonly service: AdsService) {}

  @Get(":slug/ads")
  @Public()
  @ApiPublicRoute()
  @Throttle({ default: { limit: PUBLIC_SHOP_THROTTLE.LIMIT, ttl: PUBLIC_SHOP_THROTTLE.TTL_MS } })
  @ApiOperation({ summary: "Read up to 3 active ads for a public shop" })
  @ApiEnvelopeResponse(PublicAdDto, { isArray: true })
  @ApiErrorResponses("SHOP_NOT_FOUND")
  async forShop(@Param("slug") slug: string, @Res({ passthrough: true }) res: Response) {
    res.setHeader("Cache-Control", PUBLIC_SHOP_CACHE_CONTROL);
    return this.service.publicForShop(slug);
  }
}
