import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { PAGINATION, ShopStatus, type PublicAd } from "@chowk/shared";
import { AppException } from "../common/app-exception";
import { Shop, type ShopDocument } from "../shops/shop.schema";
import { Ad, type AdDocument } from "./ad.schema";
import type { AdListQueryDto, CreateAdDto, UpdateAdDto } from "./dto/ad.dto";

@Injectable()
export class AdsService {
  constructor(
    @InjectModel(Ad.name) private readonly adModel: Model<AdDocument>,
    @InjectModel(Shop.name) private readonly shopModel: Model<ShopDocument>,
  ) {}

  async create(dto: CreateAdDto) {
    if (!dto.title?.en?.trim()) {
      throw new AppException("COMMON_VALIDATION_FAILED", [
        { field: "title.en", message: "English title is required" },
      ]);
    }
    const created = await this.adModel.create({
      ...dto,
      active: dto.active ?? true,
      startsAt: dto.startsAt ? new Date(dto.startsAt) : null,
      endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
    });
    return created.toObject();
  }

  async list(query: AdListQueryDto) {
    const page = query.page ?? PAGINATION.DEFAULT_PAGE;
    const limit = Math.min(query.limit ?? PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
    const filter: Record<string, unknown> = {};
    if (query.active !== undefined) filter.active = query.active;
    if (query.businessType) filter.advertiserBusinessType = query.businessType;

    const [items, total] = await Promise.all([
      this.adModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.adModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async get(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new AppException("AD_NOT_FOUND");
    const ad = await this.adModel.findById(id).lean().exec();
    if (!ad) throw new AppException("AD_NOT_FOUND");
    return ad;
  }

  async update(id: string, dto: UpdateAdDto) {
    if (!Types.ObjectId.isValid(id)) throw new AppException("AD_NOT_FOUND");
    const patch: Record<string, unknown> = { ...dto };
    if (dto.startsAt !== undefined) {
      patch.startsAt = dto.startsAt ? new Date(dto.startsAt) : null;
    }
    if (dto.endsAt !== undefined) {
      patch.endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
    }
    const updated = await this.adModel
      .findByIdAndUpdate(id, { $set: patch }, { returnDocument: "after", runValidators: true })
      .lean()
      .exec();
    if (!updated) throw new AppException("AD_NOT_FOUND");
    return updated;
  }

  async remove(id: string): Promise<{ deleted: true }> {
    if (!Types.ObjectId.isValid(id)) throw new AppException("AD_NOT_FOUND");
    const deleted = await this.adModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new AppException("AD_NOT_FOUND");
    return { deleted: true };
  }

  async publicForShop(slug: string): Promise<PublicAd[]> {
    const shop = await this.shopModel
      .findOne({ slug: slug.trim().toLowerCase(), status: ShopStatus.ACTIVE, deletedAt: null })
      .select("businessType businessTypes")
      .lean()
      .exec();
    if (!shop) throw new AppException("SHOP_NOT_FOUND");

    const excludedCategories = Array.from(
      new Set([
        ...(Array.isArray(shop.businessTypes) ? shop.businessTypes : []),
        ...(shop.businessType ? [shop.businessType] : []),
      ]),
    );

    const now = new Date();
    const ads = await this.adModel
      .aggregate<PublicAd>([
        {
          $match: {
            active: true,
            advertiserBusinessType: { $nin: excludedCategories },
            $and: [
              { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
              { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
            ],
          },
        },
        { $sample: { size: 3 } },
        { $project: { _id: 0, title: 1, imageUrl: 1, linkUrl: 1 } },
      ])
      .exec();

    return ads;
  }
}
