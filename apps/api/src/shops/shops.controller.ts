import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseArrayPipe,
  Patch,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import {
  HEADERS,
  PUBLIC_SHOP_CACHE_CONTROL,
  PUBLIC_SHOP_THROTTLE,
  SHOP_LIMITS,
} from "@chowk/shared";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Public } from "../auth/decorators/public.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import type { AuthenticatedUser } from "../auth/auth.types";
import { AppException } from "../common/app-exception";
import { ApiEnvelopeResponse } from "../common/swagger/api-envelope-response.decorator";
import { ApiErrorResponses } from "../common/swagger/api-error-responses.decorator";
import { ApiPaginatedResponse } from "../common/swagger/api-paginated-response.decorator";
import { DeletedResponseDto } from "../common/swagger/swagger-schemas";
import { ApiPublicRoute } from "../common/swagger/api-public-route.decorator";
import { PublicCatalogDto, PublicShopDto } from "./dto/public-shop.dto";
import {
  CatalogCategoryResponseDto,
  CatalogItemResponseDto,
  ShopResponseDto,
} from "./dto/shop-response.dto";
import { ShopsService } from "./shops.service";
import {
  CatalogCategoryInputDto,
  CatalogItemInputDto,
  CatalogListQueryDto,
  CreateShopDto,
  ShopListQueryDto,
  ShopProfilePatchDto,
  UpdateCatalogCategoryDto,
  UpdateCatalogItemDto,
  UpdateShopDto,
} from "./dto/shop.dto";

// Note: MENU_QR catalog UI is currently gated behind TEMPLATE_FEATURES in @chowk/shared (see docs/deferred-features.md).
@ApiTags("shops")
@ApiBearerAuth()
@Controller("shops")
export class ShopsController {
  constructor(private readonly service: ShopsService) {}

  @Post()
  @RequirePermissions("shops:create")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(ShopResponseDto, { status: 201 })
  @ApiOperation({ summary: "Create a shop and optional administrator" })
  create(@Body() body: CreateShopDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.service.create(body, actor);
  }
  @Get()
  @RequirePermissions("shops:read")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiPaginatedResponse(ShopResponseDto)
  @ApiOperation({ summary: "List shops" })
  list(@Query() query: ShopListQueryDto) {
    return this.service.list(query);
  }
  @Get(":id")
  @RequirePermissions("shops:read")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(ShopResponseDto)
  @ApiOperation({ summary: "Read a shop" })
  get(@Param("id") id: string) {
    return this.service.get(id);
  }
  @Patch(":id")
  @RequirePermissions("shops:update")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(ShopResponseDto)
  @ApiOperation({ summary: "Update a shop" })
  update(@Param("id") id: string, @Body() body: UpdateShopDto) {
    return this.service.update(id, body);
  }
  @Delete(":id")
  @RequirePermissions("shops:delete")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(DeletedResponseDto)
  @ApiOperation({ summary: "Soft delete a shop" })
  remove(
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Headers(HEADERS.REQUEST_ID) requestId: string,
  ) {
    return this.service.remove(id, actor.id, requestId);
  }

  @Get(":shopId/categories")
  @RequirePermissions("catalog:read")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiPaginatedResponse(CatalogCategoryResponseDto)
  @ApiOperation({ summary: "List catalog categories" })
  categories(
    @Param("shopId") shopId: string,
    @Query() query: any,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.categories(shopId, actor, query);
  }
  @Post(":shopId/categories")
  @RequirePermissions("catalog:create")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(CatalogCategoryResponseDto, { status: 201 })
  @ApiOperation({ summary: "Create a catalog category" })
  addCategory(
    @Param("shopId") shopId: string,
    @Body() body: CatalogCategoryInputDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.categories(shopId, actor, body, undefined, "POST");
  }
  @Patch(":shopId/categories/:id")
  @RequirePermissions("catalog:update")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(CatalogCategoryResponseDto)
  @ApiOperation({ summary: "Update a catalog category" })
  editCategory(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @Body() body: UpdateCatalogCategoryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.categories(shopId, actor, body, id, "PATCH");
  }
  @Delete(":shopId/categories/:id")
  @RequirePermissions("catalog:delete")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(DeletedResponseDto)
  @ApiOperation({ summary: "Delete a catalog category" })
  deleteCategory(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.categories(shopId, actor, undefined, id, "DELETE");
  }

  @Get(":shopId/items")
  @RequirePermissions("catalog:read")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiPaginatedResponse(CatalogItemResponseDto)
  @ApiOperation({ summary: "List catalog items" })
  items(
    @Param("shopId") shopId: string,
    @Query() query: CatalogListQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.catalog(shopId, actor, query);
  }
  @Post(":shopId/items")
  @RequirePermissions("catalog:create")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(CatalogItemResponseDto, { status: 201 })
  @ApiOperation({ summary: "Create a catalog item" })
  addItem(
    @Param("shopId") shopId: string,
    @Body() body: CatalogItemInputDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.catalog(shopId, actor, {}, body, undefined, "POST");
  }
  @Post(":shopId/items/bulk")
  @RequirePermissions("catalog:create")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(CatalogItemResponseDto, { status: 201, isArray: true })
  @ApiOperation({ summary: "Create catalog items in bulk" })
  @ApiBody({ type: [CatalogItemInputDto] })
  bulk(
    @Param("shopId") shopId: string,
    @Body(
      new ParseArrayPipe({
        items: CatalogItemInputDto,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    )
    body: CatalogItemInputDto[],
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    if (!Array.isArray(body) || body.length > SHOP_LIMITS.BULK_CREATE)
      throw new AppException("COMMON_VALIDATION_FAILED");
    return this.service.catalog(shopId, actor, {}, body, undefined, "POST");
  }
  @Patch(":shopId/items/:id")
  @RequirePermissions("catalog:update")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(CatalogItemResponseDto)
  @ApiOperation({ summary: "Update a catalog item" })
  editItem(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @Body() body: UpdateCatalogItemDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.catalog(shopId, actor, {}, body, id, "PATCH");
  }
  @Delete(":shopId/items/:id")
  @RequirePermissions("catalog:delete")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(DeletedResponseDto)
  @ApiOperation({ summary: "Delete a catalog item" })
  deleteItem(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.catalog(shopId, actor, {}, undefined, id, "DELETE");
  }
}

@ApiTags("shop profile")
@ApiBearerAuth()
@Controller("shop")
export class ShopProfileController {
  constructor(private readonly service: ShopsService) {}
  @Get()
  @RequirePermissions("shop-profile:read")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(ShopResponseDto)
  @ApiOperation({ summary: "Read the current shop profile" })
  get(@CurrentUser() actor: AuthenticatedUser) {
    return this.service.profile(actor);
  }
  @Patch()
  @RequirePermissions("shop-profile:update")
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiEnvelopeResponse(ShopResponseDto)
  @ApiOperation({ summary: "Update the current shop profile" })
  patch(@Body() body: ShopProfilePatchDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.service.patchProfile(actor, body);
  }
}

@ApiTags("public shops")
@Controller("public/shops")
export class PublicShopsController {
  constructor(private readonly service: ShopsService) {}
  @Get(":slug")
  @Public()
  @ApiPublicRoute()
  @Throttle({ default: { limit: PUBLIC_SHOP_THROTTLE.LIMIT, ttl: PUBLIC_SHOP_THROTTLE.TTL_MS } })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiOperation({ summary: "Read an active public shop profile" })
  @ApiEnvelopeResponse(PublicShopDto)
  async shop(@Param("slug") slug: string, @Res({ passthrough: true }) res: Response) {
    res.setHeader("Cache-Control", PUBLIC_SHOP_CACHE_CONTROL);
    return this.service.publicShop(slug);
  }
  @Get(":slug/catalog")
  @Public()
  @ApiPublicRoute()
  @Throttle({ default: { limit: PUBLIC_SHOP_THROTTLE.LIMIT, ttl: PUBLIC_SHOP_THROTTLE.TTL_MS } })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_ADMIN_NOT_ALLOWED",
    "CATALOG_CATEGORY_NOT_FOUND",
    "CATALOG_ITEM_NOT_FOUND",
    "SHOP_SLUG_TAKEN",
    "SHOP_SLUG_RESERVED",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
    "USER_EMAIL_TAKEN",
    "PHONE_DISABLED",
  )
  @ApiOperation({ summary: "Read an active public shop catalog" })
  @ApiEnvelopeResponse(PublicCatalogDto)
  async catalog(@Param("slug") slug: string, @Res({ passthrough: true }) res: Response) {
    res.setHeader("Cache-Control", PUBLIC_SHOP_CACHE_CONTROL);
    return this.service.publicCatalog(slug);
  }
}
