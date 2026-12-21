import { SHOP_LIMITS } from "@chowk/shared";
import { AppException } from "../common/app-exception";
import { ShopsService } from "./shops.service";
import { Types } from "mongoose";
import type { AuthenticatedUser } from "../auth/auth.types";

const goodText = { en: "Text", ne: "विवरण" };
const oid = () => new Types.ObjectId();
const actor = (shopId: string | null = null) =>
  ({ shopId, id: oid().toString() }) as AuthenticatedUser;
const query = (value: any) => ({
  exec: async () => value,
  lean() {
    return this;
  },
  sort() {
    return this;
  },
  skip() {
    return this;
  },
  limit() {
    return this;
  },
  select() {
    return this;
  },
});
function serviceWithShop(overrides: Record<string, any> = {}) {
  const shop: any = {
    _id: oid(),
    slug: "unit-shop",
    name: { en: "Shop", ne: "पसल" },
    templateType: "TRACKING",
    businessType: "GARAGE",
    status: "ACTIVE",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    async save() {
      return this;
    },
    async deleteOne() {},
    toObject() {
      return { ...this };
    },
  };
  const service: any = Object.create(ShopsService.prototype);
  service.shops = {
    findOne: jest.fn(() => query(shop)),
    find: jest.fn(() => query([])),
    countDocuments: jest.fn(async () => 0),
    create: jest.fn(async (v) => ({ ...shop, ...v, toObject: () => ({ ...shop, ...v }) })),
    deleteOne: jest.fn(() => query({ deletedCount: 1 })),
  };
  service.cats = {
    find: jest.fn(() => query([])),
    countDocuments: jest.fn(async () => 0),
    create: jest.fn(async (v) => ({ ...v, _id: oid() })),
    findOne: jest.fn(() => query({ ...shop, name: goodText })),
    exists: jest.fn(async () => true),
  };
  service.items = {
    find: jest.fn(() => query([])),
    findOne: jest.fn(() =>
      query({
        _id: oid(),
        name: goodText,
        available: true,
        featured: false,
        tags: [],
        async save() {
          return this;
        },
        async deleteOne() {},
      }),
    ),
    countDocuments: jest.fn(async () => 0),
    create: jest.fn(async (v) => ({ ...v, _id: oid() })),
    insertMany: jest.fn(async (v) => v),
    exists: jest.fn(async () => false),
  };
  service.users = {
    create: jest.fn(async () => ({})),
    find: jest.fn(() => query([])),
    updateMany: jest.fn(() => query({ modifiedCount: 0 })),
  };
  service.roles = { findOne: jest.fn(() => query({ _id: oid() })) };
  service.tokens = { updateMany: jest.fn(() => query({ modifiedCount: 0 })) };
  service.audit = { log: jest.fn(async () => {}) };
  Object.assign(service, overrides);
  return { service, shop };
}

describe("ShopsService profile validation", () => {
  const service: any = Object.create(ShopsService.prototype);

  it("accepts valid profile values, normalizes phones, and checks supported social URLs", () => {
    const data: any = {
      name: { en: "Shop", ne: "पसल" },
      shortDescription: goodText,
      welcome: goodText,
      about: goodText,
      whatWeDo: goodText,
      story: goodText,
      openingHours: [{ day: 0, open: "09:00", close: "17:00", closed: false }],
      defaultLanguage: "en",
      enabledLanguages: ["en", "ne"],
      social: {
        facebook: "https://facebook.com/shop",
        instagram: "https://instagram.com/shop",
        tiktok: "https://tiktok.com/@shop",
        website: "https://shop.test",
      },
      logoUrl: "https://shop.test/logo.png",
      heroImageUrl: "https://shop.test/hero.png",
      googleReviewUrl: "https://maps.google.com/reviews",
      location: { mapUrl: "https://maps.google.com" },
      contact: { phone: "9841234567", whatsapp: "9841234568", email: "shop@test.example" },
    };
    expect(() => service.validateShopData(data)).not.toThrow();
    expect(data.contact.phone).toBe("+9779841234567");
    expect(data.contact.whatsapp).toBe("+9779841234568");
  });

  it.each([
    [{ openingHours: Array.from({ length: 8 }, () => ({})) }],
    [{ defaultLanguage: "fr" }],
    [{ enabledLanguages: ["en", "ne", "fr"] }],
    [{ enabledLanguages: ["fr"] }],
    [{ social: { x: "https://x.test" } }],
    [
      {
        social: {
          facebook: "https://a.test",
          instagram: "https://b.test",
          tiktok: "https://c.test",
          website: "https://d.test",
          extra: "https://e.test",
        },
      },
    ],
    [{ logoUrl: "javascript:alert(1)" }],
    [{ heroImageUrl: "not-a-url" }],
    [{ googleReviewUrl: "ftp://reviews.test" }],
    [{ location: { mapUrl: "invalid" } }],
    [{ location: { address: { en: "x" } } }],
    [{ social: { facebook: "invalid" } }],
    [{ contact: { phone: "bad" } }],
    [{ contact: { whatsapp: "bad" } }],
    [{ contact: { email: "not-email" } }],
    [{ name: { en: "Shop" } }],
    [{ about: { en: "x".repeat(2001), ne: "विवरण" } }],
  ])("rejects invalid profile input %#", (data) => {
    expect(() => service.validateShopData(data)).toThrow(AppException);
  });

  it("validates I18nText required shape, language keys, types, and lengths", () => {
    expect(() => service.validateI18n(undefined, 10)).not.toThrow();
    for (const value of [
      null,
      [],
      { en: "missing ne" },
      { en: 3, ne: "नेपाली" },
      { en: "x", ne: "न".repeat(11) },
      { en: "x", ne: "न", fr: "extra" },
    ]) {
      expect(() => service.validateI18n(value, 10, true)).toThrow(AppException);
    }
    expect(() => service.validateI18n(goodText, 100, true)).not.toThrow();
  });

  it("covers shop read, list filtering, update restrictions, and profile scoping", async () => {
    const { service, shop } = serviceWithShop();
    await expect(service.get("bad-id")).rejects.toMatchObject({ errorCode: "SHOP_NOT_FOUND" });
    await expect(service.get(shop._id.toString())).resolves.toMatchObject({ slug: "unit-shop" });
    await service.list({
      page: 2,
      limit: 400,
      status: "ACTIVE",
      templateType: "TRACKING",
      businessType: "GARAGE",
      q: "shop.*",
    });
    expect(service.shops.find).toHaveBeenCalled();
    await expect(service.update(shop._id.toString(), { admin: {} })).rejects.toMatchObject({
      errorCode: "COMMON_VALIDATION_FAILED",
    });
    await expect(
      service.update(shop._id.toString(), { templateType: "MENU_QR" }),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(service.update(shop._id.toString(), { slug: "admin" })).rejects.toMatchObject({
      errorCode: "SHOP_SLUG_RESERVED",
    });
    await expect(
      service.update(shop._id.toString(), { slug: "updated-shop" }),
    ).resolves.toMatchObject({ slug: "updated-shop" });
    await expect(service.profile(actor(null))).rejects.toMatchObject({
      errorCode: "SHOP_NOT_FOUND",
    });
    await expect(service.profile(actor(shop._id.toString()))).resolves.toMatchObject({
      slug: "updated-shop",
    });
    await expect(
      service.patchProfile(actor(shop._id.toString()), { slug: "forbidden" }),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.patchProfile(actor(shop._id.toString()), { logoUrl: "javascript:alert(1)" }),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
  });

  it("compensates a shop when optional admin creation fails", async () => {
    const { service } = serviceWithShop();
    const duplicateEmail = Object.assign(new Error("duplicate"), {
      code: 11000,
      keyPattern: { email: 1 },
    });
    service.users.create.mockRejectedValue(duplicateEmail);
    await expect(
      service.create({
        slug: "unit-new-shop",
        name: goodText,
        templateType: "TRACKING",
        businessType: "GARAGE",
        admin: { name: "Admin", email: "admin@example.test", password: "password123" },
      }),
    ).rejects.toMatchObject({ errorCode: "USER_EMAIL_TAKEN" });
    expect(service.shops.deleteOne).toHaveBeenCalled();
    expect(service.shops.create).toHaveBeenCalledWith(
      expect.not.objectContaining({ admin: expect.anything() }),
    );
  });

  it("covers category limits, patch, missing IDs, and delete policies", async () => {
    const { service, shop } = serviceWithShop();
    const shopId = shop._id.toString();
    await expect(service.categories(shopId, actor(), { shopId })).rejects.toMatchObject({
      errorCode: "COMMON_VALIDATION_FAILED",
    });
    await expect(service.categories(shopId, actor(), { page: 2, limit: 2 })).resolves.toMatchObject(
      { meta: { page: 2, limit: 2 } },
    );
    await expect(
      service.categories(shopId, actor(), { name: goodText }, undefined, "POST"),
    ).resolves.toBeTruthy();
    service.cats.countDocuments.mockResolvedValue(100);
    await expect(
      service.categories(shopId, actor(), { name: goodText }, undefined, "POST"),
    ).rejects.toMatchObject({ errorCode: "COMMON_CONFLICT" });
    service.cats.countDocuments.mockResolvedValue(0);
    await expect(service.categories(shopId, actor(), {}, "bad-id", "PATCH")).rejects.toMatchObject({
      errorCode: "CATALOG_CATEGORY_NOT_FOUND",
    });
    service.cats.findOne.mockReturnValue(query(null));
    await expect(
      service.categories(shopId, actor(), {}, oid().toString(), "PATCH"),
    ).rejects.toMatchObject({ errorCode: "CATALOG_CATEGORY_NOT_FOUND" });
    service.cats.findOne.mockReturnValue(
      query({
        _id: oid(),
        name: goodText,
        async save() {
          return this;
        },
        async deleteOne() {},
      }),
    );
    await expect(
      service.categories(shopId, actor(), { name: goodText }, oid().toString(), "PATCH"),
    ).resolves.toMatchObject({ name: goodText });
    service.items.findOne.mockReturnValue(query({ _id: oid() }));
    await expect(
      service.categories(shopId, actor(), undefined, oid().toString(), "DELETE"),
    ).rejects.toMatchObject({ errorCode: "COMMON_CONFLICT" });
    service.items.findOne.mockReturnValue(query(null));
    await expect(
      service.categories(shopId, actor(), undefined, oid().toString(), "DELETE"),
    ).resolves.toEqual({ deleted: true });
  });

  it("covers catalog filtering, body scoping, bulk limits, item validation, and mutations", async () => {
    const { service, shop } = serviceWithShop();
    const shopId = shop._id.toString();
    await expect(service.catalog(shopId, actor(), {}, { shopId })).rejects.toMatchObject({
      errorCode: "COMMON_VALIDATION_FAILED",
    });
    await expect(service.catalog(shopId, actor(), { category: "bad" })).rejects.toMatchObject({
      errorCode: "CATALOG_CATEGORY_NOT_FOUND",
    });
    await expect(
      service.catalog(shopId, actor(), { featured: true, available: false, q: "momo", page: 2 }),
    ).resolves.toMatchObject({ meta: { page: 2 } });
    service.items.countDocuments.mockResolvedValue(2000);
    await expect(
      service.catalog(shopId, actor(), {}, { name: goodText }, undefined, "POST"),
    ).rejects.toMatchObject({ errorCode: "COMMON_CONFLICT" });
    service.items.countDocuments.mockResolvedValue(0);
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        Array.from({ length: 201 }, () => ({ name: goodText })),
        undefined,
        "POST",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(shopId, actor(), {}, [{ name: goodText, price: 1.001 }], undefined, "POST"),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        [{ name: goodText, categoryId: "bad-id" }],
        undefined,
        "POST",
      ),
    ).rejects.toMatchObject({ errorCode: "CATALOG_CATEGORY_NOT_FOUND" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        [{ name: goodText, categoryId: oid().toString() }],
        undefined,
        "POST",
      ),
    ).resolves.toBeTruthy();
    await expect(
      service.catalog(shopId, actor(), {}, { name: goodText, price: -1 }, undefined, "POST"),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { name: goodText, categoryId: "bad-id" },
        undefined,
        "POST",
      ),
    ).rejects.toMatchObject({ errorCode: "CATALOG_CATEGORY_NOT_FOUND" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { name: goodText, imageUrl: "invalid" },
        undefined,
        "POST",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { name: goodText, tags: Array.from({ length: SHOP_LIMITS.TAGS + 1 }, () => "tag") },
        undefined,
        "POST",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    service.items.findOne.mockReturnValue(query(null));
    await expect(service.catalog(shopId, actor(), {}, {}, "bad", "PATCH")).rejects.toMatchObject({
      errorCode: "CATALOG_ITEM_NOT_FOUND",
    });
    service.items.findOne.mockReturnValue(
      query({
        _id: oid(),
        async save() {
          return this;
        },
        async deleteOne() {},
      }),
    );
    service.cats.exists.mockResolvedValue(false);
    await expect(
      service.catalog(shopId, actor(), {}, { categoryId: "bad-id" }, oid().toString(), "PATCH"),
    ).rejects.toMatchObject({ errorCode: "CATALOG_CATEGORY_NOT_FOUND" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { categoryId: oid().toString() },
        oid().toString(),
        "PATCH",
      ),
    ).rejects.toMatchObject({ errorCode: "CATALOG_CATEGORY_NOT_FOUND" });
    await expect(
      service.catalog(shopId, actor(), {}, { price: 1.001 }, oid().toString(), "PATCH"),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(shopId, actor(), {}, { imageUrl: "invalid" }, oid().toString(), "PATCH"),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    service.cats.exists.mockResolvedValue(true);
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { categoryId: oid().toString(), name: goodText, description: goodText },
        oid().toString(),
        "PATCH",
      ),
    ).resolves.toBeTruthy();
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { name: { en: "x".repeat(SHOP_LIMITS.NAME + 1), ne: "न" } },
        oid().toString(),
        "PATCH",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { description: { en: "missing ne" } },
        oid().toString(),
        "PATCH",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(
        shopId,
        actor(),
        {},
        { tags: Array.from({ length: SHOP_LIMITS.TAGS + 1 }, () => "tag") },
        oid().toString(),
        "PATCH",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    await expect(
      service.catalog(shopId, actor(), {}, undefined, oid().toString(), "DELETE"),
    ).resolves.toEqual({ deleted: true });
  });
});

describe("ShopsService themeColor validation, permissions, and public response", () => {
  it("accepts valid hex, normalizes lowercase to uppercase, and clears on null/empty", () => {
    const service: any = Object.create(ShopsService.prototype);
    const lower: any = { themeColor: "#15803d" };
    service.validateShopData(lower);
    expect(lower.themeColor).toBe("#15803D");

    const upper: any = { themeColor: "#6D28D9" };
    service.validateShopData(upper);
    expect(upper.themeColor).toBe("#6D28D9");

    const clearedNull: any = { themeColor: null };
    service.validateShopData(clearedNull);
    expect(clearedNull.themeColor).toBeUndefined();

    const clearedEmpty: any = { themeColor: "" };
    service.validateShopData(clearedEmpty);
    expect(clearedEmpty.themeColor).toBeUndefined();
  });

  it("rejects missing #, wrong length, and CSS injection payloads", () => {
    const service: any = Object.create(ShopsService.prototype);
    for (const invalid of [
      "15803d",
      "#fff",
      "#1234567",
      "#GGGGGG",
      "#fff;}body{display:none",
      "rgb(0,0,0)",
    ]) {
      expect(() => service.validateShopData({ themeColor: invalid })).toThrow(AppException);
    }
  });

  it("includes normalized themeColor in publicShop and omits invalid stored values", async () => {
    const { service, shop } = serviceWithShop();
    shop.themeColor = "#2563eb";
    const pubValid = await service.publicShop("unit-shop");
    expect(pubValid.themeColor).toBe("#2563EB");

    shop.themeColor = "#fff;}body{display:none";
    const pubInvalid = await service.publicShop("unit-shop");
    expect(pubInvalid.themeColor).toBeUndefined();
  });

  it("enforces tenant isolation on patchProfile", async () => {
    const { service, shop } = serviceWithShop();
    const myShopId = shop._id.toString();
    const otherShopId = oid().toString();

    await expect(
      service.patchProfile(actor(null), { themeColor: "#1D4ED8" }),
    ).rejects.toMatchObject({ errorCode: "SHOP_NOT_FOUND" });

    await expect(
      service.patchProfile(actor(myShopId), { themeColor: "#1d4ed8", shopId: otherShopId }),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });

    await service.patchProfile(actor(myShopId), { themeColor: "#1d4ed8" });
    expect(service.shops.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ _id: myShopId, deletedAt: null }),
    );
    expect(shop.themeColor).toBe("#1D4ED8");
  });

  it("validates additive whatWeDoSection and ourStorySection fields", () => {
    const { service } = serviceWithShop();
    const validCatId = oid().toString();
    expect(() =>
      service.validateShopData({
        whatWeDoSection: {
          visible: true,
          heading: { en: "What we do", ne: "हामी के गर्छौँ" },
          body: { en: "Daily essentials", ne: "दैनिक सामान" },
          examples: [
            {
              visible: true,
              icon: "wheat",
              title: { en: "Staples", ne: "खाद्यान्न" },
              subtitle: { en: "Rice and lentils", ne: "चामल र दाल" },
              categoryId: validCatId,
              sortOrder: 0,
            },
          ],
        },
        ourStorySection: {
          visible: true,
          heading: { en: "Our story", ne: "हाम्रो कथा" },
          body: { en: "Family shop", ne: "पारिवारिक पसल" },
          imageUrl: "https://shop.test/story.jpg",
          buttonLabel: { en: "View items", ne: "सामान हेर्नुहोस्" },
        },
      }),
    ).not.toThrow();

    expect(() =>
      service.validateShopData({
        whatWeDoSection: {
          visible: true,
          examples: Array.from({ length: SHOP_LIMITS.WHAT_WE_DO_EXAMPLES + 1 }, (_, i) => ({
            visible: true,
            title: { en: `Ex ${i}`, ne: `उदा ${i}` },
            subtitle: { en: "Sub", ne: "उप" },
            sortOrder: i,
          })),
        },
      }),
    ).toThrow(AppException);

    expect(() =>
      service.validateShopData({
        ourStorySection: { visible: true, imageUrl: "javascript:alert(1)" },
      }),
    ).toThrow(AppException);
  });

  it("keeps existing shops without new fields working and exposes unit/sections when set", async () => {
    const { service, shop } = serviceWithShop();
    // Existing shop without whatWeDoSection / ourStorySection
    const legacy = await service.publicShop("unit-shop");
    expect(legacy.whatWeDoSection).toBeUndefined();
    expect(legacy.ourStorySection).toBeUndefined();

    // Shop with new fields and item unit
    shop.whatWeDoSection = {
      visible: true,
      heading: { en: "What we do", ne: "हामी के गर्छौँ" },
      examples: [],
    };
    shop.ourStorySection = {
      visible: true,
      heading: { en: "Our story", ne: "हाम्रो कथा" },
    };
    service.items.find = jest.fn(() =>
      query([
        {
          _id: oid(),
          name: { en: "Rice", ne: "चामल" },
          unit: { en: "1 kg", ne: "१ केजी" },
          price: 120,
          featured: true,
          available: true,
          tags: [],
          sortOrder: 0,
        },
      ]),
    );
    const updated = await service.publicShop("unit-shop");
    expect(updated.whatWeDoSection?.visible).toBe(true);
    expect(updated.ourStorySection?.visible).toBe(true);
    expect(updated.featuredItems[0].unit).toEqual({ en: "1 kg", ne: "१ केजी" });

    const cat = await service.publicCatalog("unit-shop");
    expect(cat.items[0].unit).toEqual({ en: "1 kg", ne: "१ केजी" });
  });

  it("validates catalog item unit length", async () => {
    const { service, shop } = serviceWithShop();
    const myShopId = shop._id.toString();
    await expect(
      service.catalog(
        myShopId,
        actor(myShopId),
        {},
        { name: goodText, unit: { en: "1 kg", ne: "१ केजी" } },
        undefined,
        "POST",
      ),
    ).resolves.toBeDefined();

    await expect(
      service.catalog(
        myShopId,
        actor(myShopId),
        {},
        { name: goodText, unit: { en: "x".repeat(SHOP_LIMITS.UNIT + 1), ne: "१ केजी" } },
        undefined,
        "POST",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
  });
});
