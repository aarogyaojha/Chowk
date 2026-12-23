import { randomInt } from "node:crypto";
import { Injectable, Logger, Optional } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import {
  PAGINATION,
  ShopStatus,
  TRACKING_LIMITS,
  TemplateType,
  TrackingStatus,
  normalizePhone,
  type PublicTrackingResult,
} from "@chowk/shared";
import type { AuthenticatedUser } from "../auth/auth.types";
import { AppException } from "../common/app-exception";
import { decryptSecret } from "../common/helpers/secret-crypto.helper";
import { assertShopAccess } from "../common/helpers/shop-access.helper";
import { Shop, type ShopDocument } from "../shops/shop.schema";
import type {
  AdvanceTrackingJobDto,
  CreateTrackingJobDto,
  PutWorkflowDto,
  TrackingJobListQueryDto,
  UpdateTrackingJobDto,
} from "./dto/tracking.dto";
import {
  DEFAULT_TRACKING_STEPS,
  TrackingJob,
  TrackingWorkflow,
  type TrackingJobDocument,
  type TrackingWorkflowDocument,
} from "./tracking.schema";

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);

  constructor(
    @InjectModel(Shop.name) private readonly shopModel: Model<ShopDocument>,
    @InjectModel(TrackingWorkflow.name)
    private readonly workflowModel: Model<TrackingWorkflowDocument>,
    @InjectModel(TrackingJob.name) private readonly jobModel: Model<TrackingJobDocument>,
    @Optional() private readonly config?: ConfigService,
  ) {}

  private async assertTrackingShop(
    shopId: string,
    actor: AuthenticatedUser,
  ): Promise<ShopDocument> {
    assertShopAccess(shopId, actor);
    if (!Types.ObjectId.isValid(shopId)) throw new AppException("SHOP_NOT_FOUND");
    const shop = await this.shopModel.findOne({ _id: shopId, deletedAt: null }).exec();
    if (!shop) throw new AppException("SHOP_NOT_FOUND");
    if (shop.templateType !== TemplateType.TRACKING) {
      throw new AppException("SHOP_TEMPLATE_INVALID");
    }
    return shop;
  }

  private async ensureWorkflow(shopObjectId: Types.ObjectId) {
    const existing = await this.workflowModel.findOne({ shopId: shopObjectId }).lean().exec();
    if (existing) return existing;
    const created = await this.workflowModel.findOneAndUpdate(
      { shopId: shopObjectId },
      { $setOnInsert: { shopId: shopObjectId, steps: DEFAULT_TRACKING_STEPS } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    return created.toObject();
  }

  async getWorkflow(shopId: string, actor: AuthenticatedUser) {
    const shop = await this.assertTrackingShop(shopId, actor);
    return this.ensureWorkflow(shop._id);
  }

  async putWorkflow(shopId: string, dto: PutWorkflowDto, actor: AuthenticatedUser) {
    const shop = await this.assertTrackingShop(shopId, actor);
    const seen = new Set<string>();
    for (const step of dto.steps) {
      if (seen.has(step.key)) {
        throw new AppException("COMMON_VALIDATION_FAILED", [
          { field: "steps", message: `Duplicate step key "${step.key}"` },
        ]);
      }
      seen.add(step.key);
      if (!step.name?.en?.trim()) {
        throw new AppException("COMMON_VALIDATION_FAILED", [
          { field: "steps", message: `Step "${step.key}" requires an English name` },
        ]);
      }
    }

    const openJobs = await this.jobModel
      .find({ shopId: shop._id, status: TrackingStatus.OPEN })
      .select("currentStep")
      .lean()
      .exec();

    const conflict = openJobs.find((job) => !seen.has(job.currentStep));
    if (conflict) {
      throw new AppException("COMMON_CONFLICT", [
        {
          field: "steps",
          message: `Cannot remove step "${conflict.currentStep}" while open jobs use it`,
        },
      ]);
    }

    const updated = await this.workflowModel
      .findOneAndUpdate(
        { shopId: shop._id },
        { $set: { steps: dto.steps }, $setOnInsert: { shopId: shop._id } },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      )
      .lean()
      .exec();

    return updated;
  }

  private buildTrackingCode(slug: string): string {
    const prefix = slug
      .replace(/[^a-z]/gi, "")
      .toUpperCase()
      .slice(0, 3)
      .padEnd(3, "X");
    const digits = randomInt(100_000, 1_000_000);
    return `${prefix}-${digits}`;
  }

  async createJob(shopId: string, dto: CreateTrackingJobDto, actor: AuthenticatedUser) {
    const shop = await this.assertTrackingShop(shopId, actor);
    const normalizedPhone = normalizePhone(dto.customerPhone);
    if (!normalizedPhone) {
      throw new AppException("COMMON_VALIDATION_FAILED", [
        { field: "customerPhone", message: "Enter a valid phone number" },
      ]);
    }

    const workflow = await this.ensureWorkflow(shop._id);
    const firstStep = workflow.steps[0]?.key ?? "received";
    const now = new Date();

    for (let attempt = 0; attempt < 5; attempt++) {
      const trackingNo = this.buildTrackingCode(shop.slug);
      try {
        const created = await this.jobModel.create({
          shopId: shop._id,
          trackingNo,
          ...(dto.customerName?.trim() ? { customerName: dto.customerName.trim() } : {}),
          customerPhone: normalizedPhone,
          title: dto.title.trim(),
          currentStep: firstStep,
          history: [{ step: firstStep, at: now }],
          status: TrackingStatus.OPEN,
          ...(dto.price !== undefined ? { price: dto.price } : {}),
          ...(dto.billNote?.trim() ? { billNote: dto.billNote.trim() } : {}),
          completedAt: null,
        });
        return created.toObject();
      } catch (err: unknown) {
        if (
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code: number }).code === 11000 &&
          attempt < 4
        ) {
          continue;
        }
        throw err;
      }
    }
    throw new AppException("COMMON_INTERNAL_ERROR");
  }

  async listJobs(shopId: string, query: TrackingJobListQueryDto, actor: AuthenticatedUser) {
    const shop = await this.assertTrackingShop(shopId, actor);
    const page = query.page ?? PAGINATION.DEFAULT_PAGE;
    const limit = Math.min(query.limit ?? PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);

    const filter: Record<string, unknown> = { shopId: shop._id };
    if (query.status) filter.status = query.status;
    if (query.q?.trim()) {
      const escaped = query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ trackingNo: regex }, { customerPhone: regex }, { customerName: regex }];
    }

    const [items, total] = await Promise.all([
      this.jobModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.jobModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async getJob(shopId: string, id: string, actor: AuthenticatedUser) {
    const shop = await this.assertTrackingShop(shopId, actor);
    if (!Types.ObjectId.isValid(id)) throw new AppException("TRACKING_NOT_FOUND");
    const job = await this.jobModel.findOne({ _id: id, shopId: shop._id }).lean().exec();
    if (!job) throw new AppException("TRACKING_NOT_FOUND");
    return job;
  }

  async updateJob(shopId: string, id: string, dto: UpdateTrackingJobDto, actor: AuthenticatedUser) {
    const shop = await this.assertTrackingShop(shopId, actor);
    if (!Types.ObjectId.isValid(id)) throw new AppException("TRACKING_NOT_FOUND");

    const patch: Record<string, unknown> = {};
    if (dto.customerPhone !== undefined) {
      const normalized = normalizePhone(dto.customerPhone);
      if (!normalized) {
        throw new AppException("COMMON_VALIDATION_FAILED", [
          { field: "customerPhone", message: "Enter a valid phone number" },
        ]);
      }
      patch.customerPhone = normalized;
    }
    if (dto.customerName !== undefined) patch.customerName = dto.customerName.trim() || undefined;
    if (dto.title !== undefined) patch.title = dto.title.trim();
    if (dto.price !== undefined) patch.price = dto.price;
    if (dto.billNote !== undefined) patch.billNote = dto.billNote.trim() || undefined;
    if (dto.status !== undefined) {
      patch.status = dto.status;
      patch.completedAt = dto.status === TrackingStatus.COMPLETED ? new Date() : null;
    }

    const updated = await this.jobModel
      .findOneAndUpdate(
        { _id: id, shopId: shop._id },
        { $set: patch },
        { returnDocument: "after", runValidators: true },
      )
      .lean()
      .exec();
    if (!updated) throw new AppException("TRACKING_NOT_FOUND");
    return updated;
  }

  async advanceJob(
    shopId: string,
    id: string,
    dto: AdvanceTrackingJobDto,
    actor: AuthenticatedUser,
  ) {
    const shop = await this.assertTrackingShop(shopId, actor);
    if (!Types.ObjectId.isValid(id)) throw new AppException("TRACKING_NOT_FOUND");

    const job = await this.jobModel.findOne({ _id: id, shopId: shop._id }).exec();
    if (!job) throw new AppException("TRACKING_NOT_FOUND");

    const workflow = await this.ensureWorkflow(shop._id);
    const steps = workflow.steps;
    const now = new Date();

    if (dto.step) {
      const exists = steps.some((s) => s.key === dto.step);
      if (!exists) {
        throw new AppException("COMMON_VALIDATION_FAILED", [
          { field: "step", message: `Unknown step "${dto.step}"` },
        ]);
      }
      job.currentStep = dto.step;
      job.history.push({
        step: dto.step,
        at: now,
        ...(dto.note?.trim() ? { note: dto.note.trim() } : {}),
      });
    } else {
      const idx = steps.findIndex((s) => s.key === job.currentStep);
      const nextStepObj = idx >= 0 ? steps[idx + 1] : undefined;
      if (nextStepObj) {
        const nextStep = nextStepObj.key;
        job.currentStep = nextStep;
        job.history.push({
          step: nextStep,
          at: now,
          ...(dto.note?.trim() ? { note: dto.note.trim() } : {}),
        });
      } else {
        job.status = TrackingStatus.COMPLETED;
        job.completedAt = now;
        if (dto.note?.trim()) {
          job.history.push({ step: job.currentStep, at: now, note: dto.note.trim() });
        }
      }
    }

    await job.save();
    return job.toObject();
  }

  async deleteJob(
    shopId: string,
    id: string,
    actor: AuthenticatedUser,
  ): Promise<{ deleted: true }> {
    const shop = await this.assertTrackingShop(shopId, actor);
    if (!Types.ObjectId.isValid(id)) throw new AppException("TRACKING_NOT_FOUND");
    const deleted = await this.jobModel.findOneAndDelete({ _id: id, shopId: shop._id }).exec();
    if (!deleted) throw new AppException("TRACKING_NOT_FOUND");
    return { deleted: true };
  }

  async publicTrack(
    slug: string,
    trackingNo?: string,
    phone?: string,
  ): Promise<PublicTrackingResult[]> {
    const hasTrackingNo = Boolean(trackingNo?.trim());
    const hasPhone = Boolean(phone?.trim());
    if (hasTrackingNo === hasPhone) {
      throw new AppException("COMMON_VALIDATION_FAILED", [
        { field: "query", message: "Provide either trackingNo or phone" },
      ]);
    }

    const shop = await this.shopModel
      .findOne({
        slug: slug.trim().toLowerCase(),
        status: ShopStatus.ACTIVE,
        templateType: TemplateType.TRACKING,
        deletedAt: null,
      })
      .select("_id trackitOrgSlug trackitApiKeyEncrypted")
      .lean()
      .exec();
    if (!shop) throw new AppException("SHOP_NOT_FOUND");

    if (shop.trackitOrgSlug && shop.trackitApiKeyEncrypted) {
      return this.fetchFromTrackit(
        shop.trackitOrgSlug,
        shop.trackitApiKeyEncrypted,
        hasTrackingNo ? trackingNo!.trim() : undefined,
        hasPhone ? phone!.trim() : undefined,
      );
    }

    const workflow = await this.ensureWorkflow(shop._id);
    let jobs: TrackingJob[] = [];

    if (hasTrackingNo) {
      const job = await this.jobModel
        .findOne({ shopId: shop._id, trackingNo: trackingNo!.trim().toUpperCase() })
        .lean()
        .exec();
      if (!job) throw new AppException("TRACKING_NOT_FOUND");
      jobs = [job];
    } else {
      const normalized = normalizePhone(phone!.trim());
      if (!normalized) throw new AppException("TRACKING_NOT_FOUND");
      const lookback = new Date(
        Date.now() - TRACKING_LIMITS.PHONE_LOOKBACK_DAYS * 24 * 60 * 60 * 1000,
      );
      jobs = await this.jobModel
        .find({
          shopId: shop._id,
          customerPhone: normalized,
          createdAt: { $gte: lookback },
        })
        .sort({ createdAt: -1 })
        .limit(TRACKING_LIMITS.PHONE_MAX_RESULTS)
        .lean()
        .exec();
      if (jobs.length === 0) throw new AppException("TRACKING_NOT_FOUND");
    }

    return jobs.map((job) => {
      const currentIdx = workflow.steps.findIndex((s) => s.key === job.currentStep);
      const historyMap = new Map<string, Date>();
      for (const h of job.history) {
        if (!historyMap.has(h.step)) historyMap.set(h.step, h.at);
      }

      const steps = workflow.steps.map((s, idx) => {
        const done =
          job.status === TrackingStatus.COMPLETED || (currentIdx >= 0 && idx < currentIdx);
        const at = historyMap.get(s.key);
        return {
          key: s.key,
          name: s.name,
          done,
          completedAt: at ? new Date(at).toISOString() : null,
        };
      });

      const updatedAt =
        (job as unknown as { updatedAt?: Date }).updatedAt?.toISOString() ??
        new Date().toISOString();

      return {
        trackingNo: job.trackingNo,
        title: job.title,
        status: job.status,
        currentStep: job.currentStep,
        steps,
        ...(job.status === TrackingStatus.COMPLETED
          ? {
              ...(job.price !== undefined ? { price: job.price } : {}),
              ...(job.billNote ? { billNote: job.billNote } : {}),
            }
          : {}),
        updatedAt,
      };
    });
  }

  private async fetchFromTrackit(
    orgSlug: string,
    encryptedKey: string,
    trackingNo?: string,
    phone?: string,
  ): Promise<PublicTrackingResult[]> {
    const secret =
      this.config?.get<string>("TRACKIT_ENCRYPTION_KEY") ??
      this.config?.get<string>("JWT_ACCESS_SECRET") ??
      "chowk-dev-trackit-encryption-fallback-key";
    const apiKey = decryptSecret(encryptedKey, secret);
    if (!apiKey) {
      this.logger.warn(`Failed to decrypt TrackIt API key for org ${orgSlug}`);
      throw new AppException("COMMON_INTERNAL_ERROR");
    }

    const baseUrl = (
      this.config?.get<string>("TRACKIT_API_URL") ?? "http://localhost:3002/api/v1"
    ).replace(/\/+$/, "");

    const endpoint = trackingNo
      ? `${baseUrl}/integrations/v1/orgs/${encodeURIComponent(orgSlug)}/tickets/${encodeURIComponent(trackingNo)}`
      : `${baseUrl}/integrations/v1/orgs/${encodeURIComponent(orgSlug)}/lookup?query=${encodeURIComponent(phone ?? "")}`;

    let response: Response;
    try {
      response = await fetch(endpoint, {
        headers: { "x-api-key": apiKey },
        signal: AbortSignal.timeout(8000),
      });
    } catch (error) {
      this.logger.warn(`TrackIt request failed for ${orgSlug}: ${String(error)}`);
      throw new AppException("COMMON_INTERNAL_ERROR");
    }

    if (response.status === 404) {
      throw new AppException("TRACKING_NOT_FOUND");
    }
    if (!response.ok) {
      this.logger.warn(`TrackIt returned ${response.status} for ${orgSlug}`);
      throw new AppException("COMMON_INTERNAL_ERROR");
    }

    const payload = (await response.json()) as { data?: unknown };
    const rawList = Array.isArray(payload.data) ? payload.data : payload.data ? [payload.data] : [];
    if (rawList.length === 0) {
      throw new AppException("TRACKING_NOT_FOUND");
    }

    return rawList.map((item) => this.mapTrackitTicket(item as Record<string, unknown>));
  }

  private mapTrackitTicket(ticket: Record<string, unknown>): PublicTrackingResult {
    const category = String(ticket.category ?? "");
    const status =
      category === "COMPLETED"
        ? TrackingStatus.COMPLETED
        : category === "CANCELLED"
          ? TrackingStatus.CANCELLED
          : TrackingStatus.OPEN;

    const currentLabel = String(ticket.customerLabel ?? "");
    const history = Array.isArray(ticket.statusHistory)
      ? (ticket.statusHistory as Array<{ customerLabel?: string; changedAt?: string }>)
      : [];
    const historyMap = new Map<string, string>();
    for (const h of history) {
      if (h.customerLabel && h.changedAt && !historyMap.has(h.customerLabel)) {
        historyMap.set(h.customerLabel, h.changedAt);
      }
    }

    const stages = Array.isArray(ticket.stages)
      ? (ticket.stages as Array<{ customerLabel?: string }>)
      : [];
    const currentIdx = stages.findIndex((s) => s.customerLabel === currentLabel);
    const steps = stages.map((stage, idx) => {
      const label = stage.customerLabel ?? `Step ${idx + 1}`;
      const done = status === TrackingStatus.COMPLETED || (currentIdx >= 0 && idx < currentIdx);
      return {
        key: label,
        name: { en: label, ne: label },
        done,
        completedAt: historyMap.get(label) ?? null,
      };
    });

    const latestHistory = history[history.length - 1]?.changedAt;
    const updatedAt =
      latestHistory ??
      (typeof ticket.createdAt === "string" ? ticket.createdAt : new Date().toISOString());
    const price = typeof ticket.price === "number" ? ticket.price : undefined;

    return {
      trackingNo: String(ticket.code ?? ""),
      title: String(ticket.itemDescription ?? ""),
      status,
      currentStep: currentLabel,
      steps,
      ...(status === TrackingStatus.COMPLETED && price !== undefined ? { price } : {}),
      updatedAt,
    };
  }
}
