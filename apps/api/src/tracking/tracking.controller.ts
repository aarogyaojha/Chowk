import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Res,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import { PUBLIC_TRACK_THROTTLE } from "@chowk/shared";
import type { AuthenticatedUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Public } from "../auth/decorators/public.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import {
  ApiEnvelopeResponse,
  ApiErrorResponses,
  ApiPaginatedResponse,
  ApiPublicRoute,
  DeletedResponseDto,
} from "../common/swagger";
import {
  AdvanceTrackingJobDto,
  CreateTrackingJobDto,
  PublicTrackQueryDto,
  PublicTrackingResultDto,
  PutWorkflowDto,
  TrackingJobListQueryDto,
  TrackingJobResponseDto,
  TrackingWorkflowResponseDto,
  UpdateTrackingJobDto,
} from "./dto/tracking.dto";
import { TrackingService } from "./tracking.service";

// Note: Tracking UI is currently gated behind TEMPLATE_FEATURES in @chowk/shared (see docs/deferred-features.md).
@ApiTags("tracking")
@ApiBearerAuth()
@Controller("shops/:shopId/tracking")
export class TrackingController {
  constructor(private readonly service: TrackingService) {}

  @Get("workflow")
  @RequirePermissions("tracking:read")
  @ApiOperation({ summary: "Read shop tracking workflow" })
  @ApiEnvelopeResponse(TrackingWorkflowResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
  )
  getWorkflow(@Param("shopId") shopId: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.service.getWorkflow(shopId, actor);
  }

  @Put("workflow")
  @RequirePermissions("tracking:update")
  @ApiOperation({ summary: "Replace shop tracking workflow steps" })
  @ApiEnvelopeResponse(TrackingWorkflowResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
    "COMMON_CONFLICT",
    "COMMON_VALIDATION_FAILED",
  )
  putWorkflow(
    @Param("shopId") shopId: string,
    @Body() dto: PutWorkflowDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.putWorkflow(shopId, dto, actor);
  }

  @Get("jobs")
  @RequirePermissions("tracking:read")
  @ApiOperation({ summary: "List shop tracking jobs" })
  @ApiPaginatedResponse(TrackingJobResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
  )
  listJobs(
    @Param("shopId") shopId: string,
    @Query() query: TrackingJobListQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.listJobs(shopId, query, actor);
  }

  @Post("jobs")
  @RequirePermissions("tracking:create")
  @ApiOperation({ summary: "Create a tracking job" })
  @ApiEnvelopeResponse(TrackingJobResponseDto, { status: 201 })
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
    "COMMON_VALIDATION_FAILED",
  )
  createJob(
    @Param("shopId") shopId: string,
    @Body() dto: CreateTrackingJobDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.createJob(shopId, dto, actor);
  }

  @Get("jobs/:id")
  @RequirePermissions("tracking:read")
  @ApiOperation({ summary: "Read a tracking job" })
  @ApiEnvelopeResponse(TrackingJobResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
    "TRACKING_NOT_FOUND",
  )
  getJob(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.getJob(shopId, id, actor);
  }

  @Patch("jobs/:id")
  @RequirePermissions("tracking:update")
  @ApiOperation({ summary: "Update a tracking job" })
  @ApiEnvelopeResponse(TrackingJobResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
    "TRACKING_NOT_FOUND",
    "COMMON_VALIDATION_FAILED",
  )
  updateJob(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @Body() dto: UpdateTrackingJobDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.updateJob(shopId, id, dto, actor);
  }

  @Post("jobs/:id/advance")
  @HttpCode(HttpStatus.OK)
  @RequirePermissions("tracking:update")
  @ApiOperation({ summary: "Advance a tracking job to the next or specified step" })
  @ApiEnvelopeResponse(TrackingJobResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
    "TRACKING_NOT_FOUND",
    "COMMON_VALIDATION_FAILED",
  )
  advanceJob(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @Body() dto: AdvanceTrackingJobDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.advanceJob(shopId, id, dto, actor);
  }

  @Delete("jobs/:id")
  @RequirePermissions("tracking:delete")
  @ApiOperation({ summary: "Delete a tracking job" })
  @ApiEnvelopeResponse(DeletedResponseDto)
  @ApiErrorResponses(
    "AUTH_UNAUTHENTICATED",
    "AUTH_FORBIDDEN",
    "SHOP_NOT_FOUND",
    "SHOP_TEMPLATE_INVALID",
    "TRACKING_NOT_FOUND",
  )
  deleteJob(
    @Param("shopId") shopId: string,
    @Param("id") id: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.service.deleteJob(shopId, id, actor);
  }
}

@ApiTags("public shops")
@Controller("public/shops")
export class PublicTrackingController {
  constructor(private readonly service: TrackingService) {}

  @Get(":slug/track")
  @Public()
  @ApiPublicRoute()
  @Throttle({ default: { limit: PUBLIC_TRACK_THROTTLE.LIMIT, ttl: PUBLIC_TRACK_THROTTLE.TTL_MS } })
  @ApiOperation({ summary: "Track service jobs by tracking number or phone" })
  @ApiEnvelopeResponse(PublicTrackingResultDto, { isArray: true })
  @ApiErrorResponses("SHOP_NOT_FOUND", "TRACKING_NOT_FOUND", "COMMON_VALIDATION_FAILED")
  async track(
    @Param("slug") slug: string,
    @Query() query: PublicTrackQueryDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    res.setHeader("Cache-Control", "no-store");
    return this.service.publicTrack(slug, query.trackingNo, query.phone);
  }
}
