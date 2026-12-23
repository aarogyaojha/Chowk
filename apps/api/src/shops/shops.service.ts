import { Injectable, Optional } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuditService } from "../audit/audit.service";
import { assertShopAccess } from "../common/helpers/shop-access.helper";
import { encryptSecret } from "../common/helpers/secret-crypto.helper";
import { isValidHttpUrl, isValidPrice } from "./validators";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import {
  BUSINESS_TYPES,
  ShopStatus,
  SYSTEM_ROLE_SLUGS,
  UserStatus,
  TemplateType,
  validateSlug,
  normalizePhone,
  SHOP_LIMITS,
  LANGUAGES,
  isValidHexColor,
  normalizeHexColor,
} from "@chowk/shared";
import { AppException } from "../common/app-exception";
import { paginated } from "../common/interceptors/response.interceptor";
import { PAGINATION } from "@chowk/shared";
import { Shop, ShopDocument } from "./shop.schema";
import { CatalogCategory, CategoryDocument, CatalogItem, ItemDocument } from "./catalog.schema";
import { AuthenticatedUser } from "../auth/auth.types";
import * as argon2 from "argon2";
import { User, UserDocument } from "../users/user.schema";
import { Role, RoleDocument } from "../roles/role.schema";
import { RefreshToken, RefreshTokenDocument } from "../auth/refresh-token.schema";
import { SettingsService } from "../settings/settings.service";
@Injectable()
export class ShopsService {
  constructor(
    @InjectModel(Shop.name) private shops: Model<ShopDocument>,
    @InjectModel(CatalogCategory.name) private cats: Model<CategoryDocument>,
    @InjectModel(CatalogItem.name) private items: Model<ItemDocument>,
    @InjectModel(User.name) private users: Model<UserDocument>,
    @InjectModel(Role.name) private roles: Model<RoleDocument>,
    @InjectModel(RefreshToken.name) private tokens: Model<RefreshTokenDocument>,
    private audit: AuditService,
    private settings: SettingsService,
    @Optional() private config?: ConfigService,
  ) {}
  private getTrackitSecret(): string {
    return (
      this.config?.get<string>("TRACKIT_ENCRYPTION_KEY") ??
      this.config?.get<string>("JWT_ACCESS_SECRET") ??
      "chowk-dev-trackit-encryption-fallback-key"
    );
  }
  private prepareTrackitInput(data: any) {
    if (!data || typeof data !== "object") return data;
    const out = { ...data };
    if (out.trackitOrgSlug !== undefined) {
      const slug =
        typeof out.trackitOrgSlug === "string" ? out.trackitOrgSlug.trim().toLowerCase() : "";
      if (slug && !/^[a-z0-9-]+$/.test(slug)) throw new AppException("COMMON_VALIDATION_FAILED");
      out.trackitOrgSlug = slug || null;
    }
    if (out.trackitApiKey !== undefined) {
      const rawKey = typeof out.trackitApiKey === "string" ? out.trackitApiKey.trim() : "";
      if (rawKey) {
        out.trackitApiKeyEncrypted = encryptSecret(rawKey, this.getTrackitSecret());
        out.trackitApiKeyPrefix = rawKey.slice(0, 16);
      } else {
        out.trackitApiKeyEncrypted = null;
        out.trackitApiKeyPrefix = null;
      }
      delete out.trackitApiKey;
    }
    return out;
  }
  private sanitizeShop(raw: any) {
    if (!raw) return raw;
    const rest = { ...raw };
    delete rest.trackitApiKeyEncrypted;
    return {
      ...rest,
      trackitConfigured: Boolean(rest.trackitOrgSlug && rest.trackitApiKeyPrefix),
    };
  }
  private validateShopData(data: any) {
    if (data.businessTypes !== undefined) {
      if (
        !Array.isArray(data.businessTypes) ||
        data.businessTypes.length === 0 ||
        data.businessTypes.some((b: unknown) => !BUSINESS_TYPES.includes(b as any))
      ) {
        throw new AppException("COMMON_VALIDATION_FAILED");
      }
      data.businessTypes = Array.from(new Set(data.businessTypes));
      data.businessType = data.businessTypes[0];
    } else if (data.businessType !== undefined) {
      if (!BUSINESS_TYPES.includes(data.businessType)) {
        throw new AppException("COMMON_VALIDATION_FAILED");
      }
      data.businessTypes = [data.businessType];
    }
    if (data.name !== undefined) this.validateI18n(data.name, SHOP_LIMITS.NAME);
    for (const key of ["shortDescription", "welcome", "about", "whatWeDo", "story"]) {
      const value = data[key];
      if (value !== undefined) this.validateI18n(value, SHOP_LIMITS.TEXT);
    }
    if (data.openingHours && data.openingHours.length > SHOP_LIMITS.HOURS_ENTRIES)
      throw new AppException("COMMON_VALIDATION_FAILED");
    if (data.defaultLanguage && !LANGUAGES.some((lang) => lang === data.defaultLanguage))
      throw new AppException("COMMON_VALIDATION_FAILED");
    if (
      data.enabledLanguages &&
      (data.enabledLanguages.length > LANGUAGES.length ||
        data.enabledLanguages.some((l: string) => !LANGUAGES.some((lang) => lang === l)))
    )
      throw new AppException("COMMON_VALIDATION_FAILED");
    if (
      data.social &&
      (Object.keys(data.social).length > SHOP_LIMITS.SOCIAL_FIELDS ||
        Object.keys(data.social).some(
          (k) => !["facebook", "instagram", "tiktok", "website"].includes(k),
        ))
    )
      throw new AppException("COMMON_VALIDATION_FAILED");
    for (const key of ["logoUrl", "heroImageUrl", "googleReviewUrl"]) {
      if (data[key] && !isValidHttpUrl(data[key]))
        throw new AppException("COMMON_VALIDATION_FAILED");
    }
    if (data.themeColor !== undefined) {
      if (data.themeColor === null || data.themeColor === "") {
        data.themeColor = undefined;
      } else if (!isValidHexColor(data.themeColor)) {
        throw new AppException("COMMON_VALIDATION_FAILED");
      } else {
        data.themeColor = normalizeHexColor(data.themeColor);
      }
    }
    if (data.location?.mapUrl && !isValidHttpUrl(data.location.mapUrl))
      throw new AppException("COMMON_VALIDATION_FAILED");
    if (data.location?.address !== undefined)
      this.validateI18n(data.location.address, SHOP_LIMITS.TEXT);
    for (const key of ["facebook", "instagram", "tiktok", "website"]) {
      if (data.social?.[key] && !isValidHttpUrl(data.social[key]))
        throw new AppException("COMMON_VALIDATION_FAILED");
    }
    if (data.contact?.phone) {
      const phone = normalizePhone(data.contact.phone);
      if (!phone) throw new AppException("COMMON_VALIDATION_FAILED");
      data.contact.phone = phone;
    }
    if (data.contact?.whatsapp) {
      const phone = normalizePhone(data.contact.whatsapp);
      if (!phone) throw new AppException("COMMON_VALIDATION_FAILED");
      data.contact.whatsapp = phone;
    }
    if (data.contact?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact.email))
      throw new AppException("COMMON_VALIDATION_FAILED");
    if (data.whatWeDoSection !== undefined) {
      this.validateWhatWeDoSection(data.whatWeDoSection);
    }
    if (data.ourStorySection !== undefined) {
      this.validateOurStorySection(data.ourStorySection);
    }
    if (data.howTrackingWorksSection !== undefined) {
      this.validateHowTrackingWorksSection(data.howTrackingWorksSection);
    }
  }
  private validateWhatWeDoSection(section: any) {
    if (!section || typeof section !== "object" || Array.isArray(section)) {
      throw new AppException("COMMON_VALIDATION_FAILED");
    }
    if (section.heading !== undefined) this.validateI18n(section.heading, SHOP_LIMITS.NAME);
    if (section.body !== undefined) this.validateI18n(section.body, SHOP_LIMITS.TEXT);
    if (section.examples !== undefined) {
      if (
        !Array.isArray(section.examples) ||
        section.examples.length > SHOP_LIMITS.WHAT_WE_DO_EXAMPLES
      ) {
        throw new AppException("COMMON_VALIDATION_FAILED");
      }
      for (const ex of section.examples) {
        if (!ex || typeof ex !== "object") throw new AppException("COMMON_VALIDATION_FAILED");
        this.validateI18n(ex.title, SHOP_LIMITS.NAME, true);
        this.validateI18n(ex.subtitle, SHOP_LIMITS.TEXT, true);
        if (ex.imageUrl && !isValidHttpUrl(ex.imageUrl)) {
          throw new AppException("COMMON_VALIDATION_FAILED");
        }
        if (
          ex.icon !== undefined &&
          (typeof ex.icon !== "string" || ex.icon.length > SHOP_LIMITS.WHAT_WE_DO_ICON)
        ) {
          throw new AppException("COMMON_VALIDATION_FAILED");
        }
        if (
          ex.categoryId !== undefined &&
          ex.categoryId !== null &&
          !Types.ObjectId.isValid(ex.categoryId)
        ) {
          throw new AppException("COMMON_VALIDATION_FAILED");
        }
      }
    }
  }
  private validateOurStorySection(section: any) {
    if (!section || typeof section !== "object" || Array.isArray(section)) {
      throw new AppException("COMMON_VALIDATION_FAILED");
    }
    if (section.heading !== undefined) this.validateI18n(section.heading, SHOP_LIMITS.NAME);
    if (section.body !== undefined) this.validateI18n(section.body, SHOP_LIMITS.TEXT);
    if (section.buttonLabel !== undefined) this.validateI18n(section.buttonLabel, SHOP_LIMITS.NAME);
    if (section.imageUrl && !isValidHttpUrl(section.imageUrl)) {
      throw new AppException("COMMON_VALIDATION_FAILED");
    }
  }
  private validateHowTrackingWorksSection(section: any) {
    if (!section || typeof section !== "object" || Array.isArray(section)) {
      throw new AppException("COMMON_VALIDATION_FAILED");
    }
    if (section.heading !== undefined) this.validateI18n(section.heading, SHOP_LIMITS.NAME);
    if (section.steps !== undefined) {
      if (!Array.isArray(section.steps) || section.steps.length > SHOP_LIMITS.HOW_TRACKING_STEPS) {
        throw new AppException("COMMON_VALIDATION_FAILED");
      }
      for (const step of section.steps) {
        if (!step || typeof step !== "object") throw new AppException("COMMON_VALIDATION_FAILED");
        this.validateI18n(step.title, SHOP_LIMITS.NAME, true);
        this.validateI18n(step.subtitle, SHOP_LIMITS.TEXT, true);
      }
    }
  }
  private validateI18n(value: any, max: number, required = false) {
    if (value === undefined && !required) return;
    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value) ||
      LANGUAGES.some((lang) => typeof value[lang] !== "string" || value[lang].length > max) ||
      Object.keys(value).some((k) => !LANGUAGES.includes(k as any))
    )
      throw new AppException("COMMON_VALIDATION_FAILED");
  }
  private async shop(id: string) {
    const s = Types.ObjectId.isValid(id)
      ? await this.shops.findOne({ _id: id, deletedAt: null }).exec()
      : null;
    if (!s) throw new AppException("SHOP_NOT_FOUND");
    return s;
  }
  async access(shopId: string, actor: AuthenticatedUser) {
    await this.shop(shopId);
    assertShopAccess(shopId, actor);
  }
  async create(data: any, actor: AuthenticatedUser | null = null) {
    if (
      !data?.slug ||
      !data?.name ||
      !data?.templateType ||
      (!data?.businessType &&
        (!Array.isArray(data?.businessTypes) || data.businessTypes.length === 0))
    )
      throw new AppException("COMMON_VALIDATION_FAILED");
    const slugCheck = validateSlug(data.slug);
    if (!slugCheck.valid)
      throw new AppException(
        slugCheck.reason === "RESERVED" ? "SHOP_SLUG_RESERVED" : "COMMON_VALIDATION_FAILED",
      );
    this.validateShopData(data);
    this.validateI18n(data.name, SHOP_LIMITS.NAME, true);
    const { admin, ...shopInput } = this.prepareTrackitInput(data);
    let shop: ShopDocument | undefined;
    try {
      shop = await this.shops.create({ ...shopInput, createdBy: actor?.id ?? null });
      if (admin) {
        if (data.templateType === TemplateType.GENERAL)
          throw new AppException("SHOP_ADMIN_NOT_ALLOWED");
        const role = await this.roles.findOne({ slug: SYSTEM_ROLE_SLUGS.SHOP_ADMIN }).exec();
        if (!role) throw new AppException("ROLE_NOT_FOUND");
        if (admin.phone && !(await this.settings.get()).phone.enabled)
          throw new AppException("PHONE_DISABLED");
        const adminPhone = admin.phone ? normalizePhone(admin.phone) : undefined;
        if (admin.phone && !adminPhone) throw new AppException("COMMON_VALIDATION_FAILED");
        await this.users.create({
          email: admin.email.toLowerCase(),
          name: admin.name,
          passwordHash: await argon2.hash(admin.password),
          ...(adminPhone ? { phone: adminPhone } : {}),
          status: UserStatus.ACTIVE,
          shopId: shop._id,
          roleIds: [role._id],
          grantedPermissions: [],
          deniedPermissions: [],
        });
      }
      return this.sanitizeShop(shop.toObject());
    } catch (e) {
      if (shop) await this.shops.deleteOne({ _id: shop._id }).exec();
      if (e instanceof AppException) throw e;
      if ((e as { code?: number }).code === 11000) {
        const key = (e as { keyPattern?: Record<string, number> }).keyPattern;
        throw new AppException(
          key?.email ? "USER_EMAIL_TAKEN" : key?.phone ? "USER_PHONE_TAKEN" : "SHOP_SLUG_TAKEN",
        );
      }
      throw e;
    }
  }
  async list(query: any = {}) {
    const page = Math.max(1, Number(query.page) || PAGINATION.DEFAULT_PAGE),
      limit = Math.min(
        PAGINATION.MAX_LIMIT,
        Math.max(1, Number(query.limit) || PAGINATION.DEFAULT_LIMIT),
      );
    const filter: any = { deletedAt: null };
    for (const field of ["status", "templateType"]) if (query[field]) filter[field] = query[field];
    if (query.businessType)
      filter.$and = [
        ...(filter.$and ?? []),
        { $or: [{ businessType: query.businessType }, { businessTypes: query.businessType }] },
      ];
    if (query.q)
      filter.$or = [
        { "name.en": new RegExp(String(query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
        { slug: new RegExp(String(query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
      ];
    const [data, total] = await Promise.all([
      this.shops
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.shops.countDocuments(filter),
    ]);
    return paginated(
      data.map((d) => this.sanitizeShop(d)),
      { page, limit, total, totalPages: Math.ceil(total / limit) },
    );
  }
  async get(id: string) {
    return this.sanitizeShop((await this.shop(id)).toObject());
  }
  async update(id: string, data: any) {
    const s = await this.shop(id);
    if (Object.hasOwn(data, "admin")) throw new AppException("COMMON_VALIDATION_FAILED");
    this.validateShopData(data);
    if (data.templateType && data.templateType !== s.templateType)
      throw new AppException("COMMON_VALIDATION_FAILED");
    if (data.slug) {
      const check = validateSlug(data.slug);
      if (!check.valid)
        throw new AppException(
          check.reason === "RESERVED" ? "SHOP_SLUG_RESERVED" : "COMMON_VALIDATION_FAILED",
        );
    }
    Object.assign(s, this.prepareTrackitInput(data));
    try {
      await s.save();
    } catch (e) {
      if ((e as { code?: number }).code === 11000) throw new AppException("SHOP_SLUG_TAKEN");
      throw e;
    }
    return this.sanitizeShop(s.toObject());
  }
  async remove(id: string, actorId: string | null = null, requestId = "system") {
    const s = await this.shop(id),
      now = new Date();
    s.deletedAt = now;
    await s.save();
    const u = await this.users.find({ shopId: s._id, deletedAt: null }).select("_id").lean().exec();
    const ids = u.map((x) => x._id);
    await this.users
      .updateMany({ shopId: s._id, deletedAt: null }, { $set: { status: UserStatus.DISABLED } })
      .exec();
    await this.tokens
      .updateMany({ userId: { $in: ids }, revokedAt: null }, { $set: { revokedAt: now } })
      .exec();
    await this.audit.log({
      actorId,
      action: "SHOP_DELETE",
      targetType: "SHOP",
      targetId: id,
      shopId: id,
      changes: { deletedAt: now.toISOString(), disabledUsers: ids.length },
      requestId,
    });
    return { deleted: true };
  }
  async profile(actor: AuthenticatedUser) {
    if (!actor.shopId) throw new AppException("SHOP_NOT_FOUND");
    return this.get(actor.shopId);
  }
  async patchProfile(actor: AuthenticatedUser, data: any) {
    if (!actor.shopId) throw new AppException("SHOP_NOT_FOUND");
    const allowed = new Set([
      "shortDescription",
      "welcome",
      "about",
      "whatWeDo",
      "whatWeDoSection",
      "story",
      "ourStorySection",
      "howTrackingWorksSection",
      "logoUrl",
      "heroImageUrl",
      "themeColor",
      "contact",
      "location",
      "openingHours",
      "social",
      "googleReviewUrl",
      "defaultLanguage",
      "enabledLanguages",
      "trackitOrgSlug",
      "trackitApiKey",
    ]);
    if (Object.keys(data).some((k) => !allowed.has(k)))
      throw new AppException("COMMON_VALIDATION_FAILED");
    if (data.contact?.phone) {
      const phone = normalizePhone(data.contact.phone);
      if (!phone) throw new AppException("COMMON_VALIDATION_FAILED");
      data.contact.phone = phone;
    }
    if (data.contact?.whatsapp) {
      const phone = normalizePhone(data.contact.whatsapp);
      if (!phone) throw new AppException("COMMON_VALIDATION_FAILED");
      data.contact.whatsapp = phone;
    }
    for (const k of ["logoUrl", "heroImageUrl", "googleReviewUrl"]) {
      if (data[k] && !/^https?:\/\//i.test(data[k]))
        throw new AppException("COMMON_VALIDATION_FAILED");
    }
    return this.update(actor.shopId, data);
  }
  async categories(
    shopId: string,
    actor: AuthenticatedUser,
    body?: any,
    id?: string,
    method = "GET",
  ) {
    await this.access(shopId, actor);
    if (body && Object.hasOwn(body, "shopId")) throw new AppException("COMMON_VALIDATION_FAILED");
    const sid = new Types.ObjectId(shopId);
    if (method === "GET") {
      const page = Math.max(1, Number(body?.page) || 1),
        limit = Math.min(
          PAGINATION.MAX_LIMIT,
          Math.max(1, Number(body?.limit) || PAGINATION.DEFAULT_LIMIT),
        );
      const [data, total] = await Promise.all([
        this.cats
          .find({ shopId: sid })
          .sort({ sortOrder: 1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean()
          .exec(),
        this.cats.countDocuments({ shopId: sid }),
      ]);
      return paginated(data, { page, limit, total, totalPages: Math.ceil(total / limit) });
    }
    if (method === "POST") {
      if ((await this.cats.countDocuments({ shopId: sid })) >= SHOP_LIMITS.CATEGORIES)
        throw new AppException("COMMON_CONFLICT");
      this.validateI18n(body?.name, SHOP_LIMITS.NAME, true);
      return this.cats.create({ ...body, shopId: sid });
    }
    if (!id || !Types.ObjectId.isValid(id)) throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
    const cat = await this.cats.findOne({ _id: new Types.ObjectId(id!), shopId: sid }).exec();
    if (!cat) throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
    if (method === "PATCH") {
      if (body?.name !== undefined) this.validateI18n(body.name, SHOP_LIMITS.NAME, true);
      Object.assign(cat, body);
      return cat.save();
    }
    const assignedItem = await this.items
      .findOne({ shopId: sid, categoryId: { $in: [cat._id, cat._id.toString()] } })
      .lean()
      .exec();
    if (assignedItem) throw new AppException("COMMON_CONFLICT");
    await cat.deleteOne();
    return { deleted: true };
  }
  async catalog(
    shopId: string,
    actor: AuthenticatedUser,
    query: any,
    body?: any,
    id?: string,
    method = "GET",
  ) {
    await this.access(shopId, actor);
    if (
      body &&
      (Array.isArray(body)
        ? body.some((x) => Object.hasOwn(x, "shopId"))
        : Object.hasOwn(body, "shopId"))
    )
      throw new AppException("COMMON_VALIDATION_FAILED");
    const sid = new Types.ObjectId(shopId);
    if (method === "GET") {
      const page = Math.max(1, Number(query.page) || 1),
        limit = Math.min(
          PAGINATION.MAX_LIMIT,
          Math.max(1, Number(query.limit) || PAGINATION.DEFAULT_LIMIT),
        );
      if (query.category && !Types.ObjectId.isValid(query.category))
        throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
      const filter: any = {
        shopId: sid,
        ...(query.category ? { categoryId: new Types.ObjectId(query.category) } : {}),
        ...(query.featured !== undefined ? { featured: query.featured } : {}),
        ...(query.available !== undefined ? { available: query.available } : {}),
        ...(query.q
          ? {
              $or: [
                {
                  "name.en": new RegExp(
                    String(query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    "i",
                  ),
                },
                {
                  "description.en": new RegExp(
                    String(query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    "i",
                  ),
                },
              ],
            }
          : {}),
      };
      const [data, total] = await Promise.all([
        this.items
          .find(filter)
          .sort({ sortOrder: 1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean()
          .exec(),
        this.items.countDocuments(filter),
      ]);
      return paginated(data, { page, limit, total, totalPages: Math.ceil(total / limit) });
    }
    if (method === "POST") {
      const n = await this.items.countDocuments({ shopId: sid });
      if (n + (Array.isArray(body) ? body.length : 1) > SHOP_LIMITS.ITEMS)
        throw new AppException("COMMON_CONFLICT");
      if (Array.isArray(body)) {
        if (body.length > SHOP_LIMITS.BULK_CREATE)
          throw new AppException("COMMON_VALIDATION_FAILED");
        for (const x of body) {
          this.validateI18n(x.name, SHOP_LIMITS.NAME, true);
          if (x.description !== undefined) this.validateI18n(x.description, SHOP_LIMITS.TEXT);
          if (x.unit !== undefined) this.validateI18n(x.unit, SHOP_LIMITS.UNIT);
          if (
            (x.price !== undefined && !isValidPrice(x.price)) ||
            (x.tags?.length ?? 0) > SHOP_LIMITS.TAGS
          )
            throw new AppException("COMMON_VALIDATION_FAILED");
          if (x.categoryId) {
            if (!Types.ObjectId.isValid(x.categoryId))
              throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
            if (!(await this.cats.exists({ _id: x.categoryId, shopId: sid })))
              throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
          }
          if (x.imageUrl && !isValidHttpUrl(x.imageUrl))
            throw new AppException("COMMON_VALIDATION_FAILED");
        }
        return this.items.insertMany(
          body.map((x) => ({
            ...x,
            categoryId: x.categoryId ? new Types.ObjectId(x.categoryId) : null,
            shopId: sid,
          })),
          { ordered: true },
        );
      }
      this.validateI18n(body.name, SHOP_LIMITS.NAME, true);
      if (body.description !== undefined) this.validateI18n(body.description, SHOP_LIMITS.TEXT);
      if (body.unit !== undefined) this.validateI18n(body.unit, SHOP_LIMITS.UNIT);
      if (body.categoryId) {
        if (!Types.ObjectId.isValid(body.categoryId))
          throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
        if (!(await this.cats.exists({ _id: body.categoryId, shopId: sid })))
          throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
      }
      if (body.price !== undefined && !isValidPrice(body.price))
        throw new AppException("COMMON_VALIDATION_FAILED");
      if (body.imageUrl && !isValidHttpUrl(body.imageUrl))
        throw new AppException("COMMON_VALIDATION_FAILED");
      if ((body.tags?.length ?? 0) > SHOP_LIMITS.TAGS)
        throw new AppException("COMMON_VALIDATION_FAILED");
      return this.items.create({
        ...body,
        categoryId: body.categoryId ? new Types.ObjectId(body.categoryId) : null,
        shopId: sid,
      });
    }
    if (!id || !Types.ObjectId.isValid(id)) throw new AppException("CATALOG_ITEM_NOT_FOUND");
    const item = await this.items.findOne({ _id: new Types.ObjectId(id!), shopId: sid }).exec();
    if (!item) throw new AppException("CATALOG_ITEM_NOT_FOUND");
    if (method === "PATCH") {
      if (body.name !== undefined) this.validateI18n(body.name, SHOP_LIMITS.NAME, true);
      if (body.description !== undefined) this.validateI18n(body.description, SHOP_LIMITS.TEXT);
      if (body.unit !== undefined) this.validateI18n(body.unit, SHOP_LIMITS.UNIT);
      if ((body.tags?.length ?? 0) > SHOP_LIMITS.TAGS)
        throw new AppException("COMMON_VALIDATION_FAILED");
      if (body.categoryId) {
        if (!Types.ObjectId.isValid(body.categoryId))
          throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
        if (!(await this.cats.exists({ _id: body.categoryId, shopId: sid })))
          throw new AppException("CATALOG_CATEGORY_NOT_FOUND");
      }
      if (body.price !== undefined && !isValidPrice(body.price))
        throw new AppException("COMMON_VALIDATION_FAILED");
      if (body.imageUrl && !isValidHttpUrl(body.imageUrl))
        throw new AppException("COMMON_VALIDATION_FAILED");
      Object.assign(item, {
        ...body,
        ...(body.categoryId !== undefined
          ? { categoryId: body.categoryId ? new Types.ObjectId(body.categoryId) : null }
          : {}),
      });
      return item.save();
    }
    await item.deleteOne();
    return { deleted: true };
  }
  async publicShop(slug: string) {
    const s = await this.shops
      .findOne({ slug, deletedAt: null, status: ShopStatus.ACTIVE })
      .lean()
      .exec();
    if (!s) throw new AppException("SHOP_NOT_FOUND");
    const fields = [
      "slug",
      "name",
      "shortDescription",
      "welcome",
      "about",
      "whatWeDo",
      "whatWeDoSection",
      "story",
      "ourStorySection",
      "howTrackingWorksSection",
      "logoUrl",
      "heroImageUrl",
      "themeColor",
      "templateType",
      "businessType",
      "businessTypes",
      "contact",
      "location",
      "openingHours",
      "social",
      "googleReviewUrl",
      "defaultLanguage",
      "enabledLanguages",
    ];
    const featuredItems = await this.items
      .find({ shopId: s._id, featured: true, available: true })
      .sort({ sortOrder: 1 })
      .limit(8)
      .select("name description unit price imageUrl featured tags sortOrder")
      .lean()
      .exec();
    const result: any = Object.fromEntries(
      fields.filter((k) => (s as any)[k] !== undefined).map((k) => [k, (s as any)[k]]),
    );
    if (result.themeColor !== undefined) {
      if (isValidHexColor(result.themeColor)) {
        result.themeColor = normalizeHexColor(result.themeColor);
      } else {
        delete result.themeColor;
      }
    }
    if (!result.businessTypes?.length && result.businessType) {
      result.businessTypes = [result.businessType];
    }
    if (result.contact)
      result.contact = Object.fromEntries(
        ["phone", "whatsapp", "email"]
          .filter((k) => result.contact[k] !== undefined)
          .map((k) => [k, result.contact[k]]),
      );
    if (result.location)
      result.location = Object.fromEntries(
        ["address", "mapUrl", "lat", "lng"]
          .filter((k) => result.location[k] !== undefined)
          .map((k) => [k, result.location[k]]),
      );
    if (result.social)
      result.social = Object.fromEntries(
        ["facebook", "instagram", "tiktok", "website"]
          .filter((k) => result.social[k] !== undefined)
          .map((k) => [k, result.social[k]]),
      );
    if (result.openingHours)
      result.openingHours = result.openingHours.map((h: any) =>
        Object.fromEntries(
          ["day", "open", "close", "closed"]
            .filter((k) => h[k] !== undefined)
            .map((k) => [k, h[k]]),
        ),
      );
    return {
      ...result,
      featuredItems: featuredItems.map((i) => ({
        name: i.name,
        ...(i.description ? { description: i.description } : {}),
        ...(i.unit ? { unit: i.unit } : {}),
        ...(i.price !== undefined ? { price: i.price } : {}),
        ...(i.imageUrl ? { imageUrl: i.imageUrl } : {}),
        featured: i.featured,
        tags: i.tags,
        sortOrder: i.sortOrder,
      })),
    };
  }
  async publicCatalog(slug: string) {
    const s = await this.shops
      .findOne({ slug, deletedAt: null, status: ShopStatus.ACTIVE })
      .lean()
      .exec();
    if (!s) throw new AppException("SHOP_NOT_FOUND");
    const categories = await this.cats
      .find({ shopId: s._id })
      .sort({ sortOrder: 1 })
      .select("name sortOrder")
      .lean()
      .exec();
    const items = await this.items
      .find({ shopId: s._id, available: true })
      .sort({ sortOrder: 1 })
      .select("categoryId name description unit price imageUrl available featured sortOrder tags")
      .lean()
      .exec();
    return {
      categories: categories.map((c) => ({
        id: String(c._id),
        name: c.name,
        sortOrder: c.sortOrder,
      })),
      items: items.map((i) => ({
        id: String(i._id),
        categoryId: i.categoryId ? String(i.categoryId) : null,
        name: i.name,
        ...(i.description ? { description: i.description } : {}),
        ...(i.unit ? { unit: i.unit } : {}),
        ...(i.price !== undefined ? { price: i.price } : {}),
        ...(i.imageUrl ? { imageUrl: i.imageUrl } : {}),
        available: i.available,
        featured: i.featured,
        sortOrder: i.sortOrder,
        tags: i.tags,
      })),
    };
  }
}
