import "reflect-metadata";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import * as argon2 from "argon2";
import {
  RoleScope,
  ShopStatus,
  TemplateType,
  TrackingStatus,
  UserStatus,
  SYSTEM_ROLE_SLUGS,
  normalizePhone,
} from "@chowk/shared";
import { Shop, ShopSchema } from "../shops/shop.schema";
import { Ad, AdSchema } from "../ads/ad.schema";
import {
  DEFAULT_TRACKING_STEPS,
  TrackingJob,
  TrackingJobSchema,
  TrackingWorkflow,
  TrackingWorkflowSchema,
} from "../tracking/tracking.schema";
import { CatalogCategory, CategorySchema, CatalogItem, ItemSchema } from "../shops/catalog.schema";
import { User, UserSchema } from "../users/user.schema";
import { Role, RoleSchema } from "../roles/role.schema";

const devPassword = "ChowkDemoOnly-2026!";
const nepaliNames: Record<string, string> = {
  "Basmati Rice": "बासमती चामल",
  Lentils: "दाल",
  "Mustard Oil": "तोरीको तेल",
  Tea: "चिया",
  Sugar: "चिनी",
  Salt: "नुन",
  Noodles: "चाउचाउ",
  Biscuits: "बिस्कुट",
  Chips: "चिप्स",
  Soap: "साबुन",
  Detergent: "लुगा धुने साबुन",
  Toothpaste: "दन्तमञ्जन",
  Eggs: "अण्डा",
  Milk: "दूध",
  Spices: "मसला",
  "Chicken Momo": "कुखुराको मोमो",
  "Buff Momo": "बफ मोमो",
  "Veg Momo": "तरकारी मोमो",
  "Jhol Momo": "झोल मोमो",
  "Chicken Thali": "कुखुराको थाली",
  "Veg Thali": "शाकाहारी थाली",
  "Dal Bhat": "दालभात",
  Thukpa: "थुक्पा",
  "Chow Mein": "चाउमिन",
  "Fried Rice": "फ्राइड राइस",
  "Lemon Soda": "कागती सोडा",
  "Masala Tea": "मसला चिया",
  Lassi: "लस्सी",
  "Black Tea": "कालो चिया",
  "Sel Roti": "सेल रोटी",
  "Aloo Nimki": "आलु निम्की",
  "Engine Tune-up": "इन्जिन ट्युनअप",
  "Oil Change": "तेल परिवर्तन",
  "Brake Service": "ब्रेक मर्मत सेवा",
  "Tire Replacement": "टायर फेर्ने सेवा",
};
const trilingual = (en: string, ne: string) => ({ en, ne });
const toItemSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const kiranaHours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
  day,
  open: "07:00",
  close: "20:00",
  closed: day === 6,
}));
const restaurantHours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
  day,
  open: "10:00",
  close: "22:00",
  closed: false,
}));
const garageHours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
  day,
  open: day === 6 ? "10:00" : "09:00",
  close: day === 6 ? "16:00" : "18:30",
  closed: false,
}));

const examples = [
  {
    slug: "ram-kirana",
    templateType: TemplateType.GENERAL,
    businessType: "KIRANA",
    name: trilingual("Ram's Kirana", "रामको किराना"),
    shortDescription: trilingual(
      "Everyday essentials, close to home.",
      "घरनजिकै दैनिक आवश्यकताका सामान।",
    ),
    welcome: trilingual("Welcome to Ram’s Kirana.", "रामको किरानामा स्वागत छ।"),
    about: trilingual(
      "Your neighborhood grocery for everyday essentials.",
      "दैनिक आवश्यकताका लागि तपाईंको छिमेकको किराना पसल।",
    ),
    whatWeDo: trilingual(
      "We stock fresh groceries and household essentials at fair prices.",
      "हामी उचित मूल्यमा ताजा खाद्यान्न र घरायसी सामान उपलब्ध गराउँछौँ।",
    ),
    story: trilingual(
      "A family-run neighborhood shop serving the community with care.",
      "समुदायलाई माया र सेवाका साथ सहयोग गर्दै आएको पारिवारिक पसल।",
    ),
    contact: {
      phone: "+977 9801000001",
      whatsapp: "+977 9801000001",
      email: "hello@ram-kirana.chowk.test",
    },
    location: {
      address: trilingual("Patan Dhoka, Lalitpur", "पाटन ढोका, ललितपुर"),
      lat: 27.6766,
      lng: 85.3204,
      mapUrl: "https://www.google.com/maps/search/?api=1&query=27.6766,85.3204",
    },
    openingHours: kiranaHours,
    social: {
      facebook: "https://facebook.com/ram-kirana",
      instagram: "https://instagram.com/ram-kirana",
      website: "https://ram-kirana.chowk.test",
    },
    googleReviewUrl: "https://g.page/r/ram-kirana/review",
    categoryNames: [
      trilingual("Staples", "दैनिक खाद्य सामग्री"),
      trilingual("Snacks", "खाजा"),
      trilingual("Household", "घरायसी सामान"),
    ],
    items: [
      "Basmati Rice",
      "Lentils",
      "Mustard Oil",
      "Sugar",
      "Salt",
      "Eggs",
      "Milk",
      "Spices",
      "Tea",
      "Noodles",
      "Biscuits",
      "Chips",
      "Soap",
      "Detergent",
      "Toothpaste",
    ],
  },
  {
    slug: "himal-kitchen",
    templateType: TemplateType.MENU_QR,
    businessType: "RESTAURANT",
    name: trilingual("Himal Kitchen", "हिमाल भान्सा"),
    shortDescription: trilingual(
      "Fresh Nepali favorites, made to order.",
      "अर्डरअनुसार बनाइने ताजा नेपाली परिकार।",
    ),
    welcome: trilingual("Namaste, welcome to Himal Kitchen.", "नमस्ते, हिमाल भान्सामा स्वागत छ।"),
    about: trilingual(
      "Nepali comfort food made fresh every day.",
      "हरेक दिन ताजा बनाइने नेपाली स्वादिलो खाना।",
    ),
    whatWeDo: trilingual(
      "We prepare momo, thali, noodles, and drinks with fresh ingredients.",
      "हामी ताजा सामग्रीबाट मोमो, थाली, चाउचाउ र पेय पदार्थ तयार गर्छौँ।",
    ),
    story: trilingual(
      "Inspired by Himalayan hospitality and the recipes we grew up with.",
      "हिमाली आतिथ्य र हामी हुर्कँदै गर्दा सिकेका परिकारबाट प्रेरित।",
    ),
    contact: {
      phone: "+977 9801000002",
      whatsapp: "+977 9801000002",
      email: "hello@himal-kitchen.chowk.test",
    },
    location: {
      address: trilingual("Thamel Marg, Kathmandu", "ठमेल मार्ग, काठमाडौँ"),
      lat: 27.7154,
      lng: 85.3123,
      mapUrl: "https://www.google.com/maps/search/?api=1&query=27.7154,85.3123",
    },
    openingHours: restaurantHours,
    social: {
      facebook: "https://facebook.com/himal-kitchen",
      instagram: "https://instagram.com/himal-kitchen",
      tiktok: "https://tiktok.com/@himal-kitchen",
      website: "https://himal-kitchen.chowk.test",
    },
    googleReviewUrl: "https://g.page/r/himal-kitchen/review",
    logoUrl: "https://picsum.photos/seed/himal-kitchen-logo/200/200",
    heroImageUrl: "https://picsum.photos/seed/himal-kitchen-hero/1200/700",
    categoryNames: [
      trilingual("Momo", "मोमो"),
      trilingual("Thali", "थाली"),
      trilingual("Noodles", "चाउचाउ"),
      trilingual("Drinks", "पेय पदार्थ"),
    ],
    items: [
      "Chicken Momo",
      "Buff Momo",
      "Veg Momo",
      "Jhol Momo",
      "Chicken Thali",
      "Veg Thali",
      "Dal Bhat",
      "Thukpa",
      "Chow Mein",
      "Fried Rice",
      "Lemon Soda",
      "Masala Tea",
      "Lassi",
      "Black Tea",
      "Sel Roti",
      "Aloo Nimki",
    ],
  },
  {
    slug: "speedy-garage",
    templateType: TemplateType.TRACKING,
    businessType: "GARAGE",
    name: trilingual("Speedy Garage", "स्पिडी ग्यारेज"),
    shortDescription: trilingual(
      "Dependable care for your vehicle.",
      "तपाईंको सवारीको भरपर्दो हेरचाह।",
    ),
    welcome: trilingual("Welcome to Speedy Garage.", "स्पिडी ग्यारेजमा स्वागत छ।"),
    about: trilingual("Reliable vehicle servicing and repairs.", "भरपर्दो सवारी मर्मत तथा सर्भिसिङ।"),
    whatWeDo: trilingual(
      "Our technicians handle maintenance, diagnostics, brakes, and tires.",
      "हाम्रा प्राविधिकले मर्मत, जाँच, ब्रेक र टायरसम्बन्धी काम गर्छन्।",
    ),
    story: trilingual(
      "A local workshop built around honest advice and careful workmanship.",
      "इमानदार सल्लाह र सावधानीपूर्वक काममा आधारित स्थानीय वर्कशप।",
    ),
    contact: {
      phone: "+977 9801000003",
      whatsapp: "+977 9801000003",
      email: "hello@speedy-garage.chowk.test",
    },
    location: {
      address: trilingual("Chabahil Ring Road, Kathmandu", "चाबहिल रिङरोड, काठमाडौँ"),
      lat: 27.7176,
      lng: 85.3468,
      mapUrl: "https://www.google.com/maps/search/?api=1&query=27.7176,85.3468",
    },
    openingHours: garageHours,
    social: {
      facebook: "https://facebook.com/speedy-garage",
      instagram: "https://instagram.com/speedy-garage",
      website: "https://speedy-garage.chowk.test",
    },
    googleReviewUrl: "https://g.page/r/speedy-garage/review",
    // TODO: replace placeholder picsum.photos URLs with real speedy-garage photos
    logoUrl: "https://picsum.photos/seed/speedy-garage-logo/200/200",
    heroImageUrl: "https://picsum.photos/seed/speedy-garage-hero/1200/700",
    categoryNames: [trilingual("Services", "सेवाहरू")],
    items: ["Engine Tune-up", "Oil Change", "Brake Service", "Tire Replacement"],
  },
];

const kiranaItemDetails: Record<
  string,
  { categoryIdx: number; unit: { en: string; ne: string }; price: number }
> = {
  "Basmati Rice": { categoryIdx: 0, unit: trilingual("5 kg", "५ केजी"), price: 650 },
  Lentils: { categoryIdx: 0, unit: trilingual("1 kg", "१ केजी"), price: 190 },
  "Mustard Oil": { categoryIdx: 0, unit: trilingual("1 L", "१ लिटर"), price: 290 },
  Sugar: { categoryIdx: 0, unit: trilingual("1 kg", "१ केजी"), price: 110 },
  Salt: { categoryIdx: 0, unit: trilingual("1 kg", "१ केजी"), price: 35 },
  Eggs: { categoryIdx: 0, unit: trilingual("12 pcs", "१२ वटा"), price: 220 },
  Milk: { categoryIdx: 0, unit: trilingual("1 L", "१ लिटर"), price: 100 },
  Spices: { categoryIdx: 0, unit: trilingual("200 g", "२०० ग्राम"), price: 140 },
  Tea: { categoryIdx: 1, unit: trilingual("250 g", "२५० ग्राम"), price: 180 },
  Noodles: { categoryIdx: 1, unit: trilingual("1 pack", "१ प्याक"), price: 25 },
  Biscuits: { categoryIdx: 1, unit: trilingual("1 pack", "१ प्याक"), price: 30 },
  Chips: { categoryIdx: 1, unit: trilingual("1 pack", "१ प्याक"), price: 50 },
  Soap: { categoryIdx: 2, unit: trilingual("1 bar", "१ वटा"), price: 45 },
  Detergent: { categoryIdx: 2, unit: trilingual("1 kg", "१ केजी"), price: 160 },
  Toothpaste: { categoryIdx: 2, unit: trilingual("100 g", "१०० ग्राम"), price: 110 },
};

const demoAds = [
  {
    title: trilingual("Fresh Coffee & Bakery", "ताजा कफी र बेकरी"),
    imageUrl: "https://picsum.photos/seed/ad-bakery/400/250",
    linkUrl: "https://example.com/bakery",
    advertiserBusinessType: "OTHER",
    active: true,
  },
  {
    title: trilingual("Hardware & Tools Mart", "हार्डवेयर तथा औजार मार्ट"),
    imageUrl: "https://picsum.photos/seed/ad-hardware/400/250",
    linkUrl: "https://example.com/hardware",
    advertiserBusinessType: "HARDWARE",
    active: true,
  },
  {
    title: trilingual("City Care Pharmacy", "सिटी केयर फार्मेसी"),
    imageUrl: "https://picsum.photos/seed/ad-pharmacy/400/250",
    linkUrl: "https://example.com/pharmacy",
    advertiserBusinessType: "PHARMACY",
    active: true,
  },
  {
    title: trilingual("Tailor & Studio", "टेलर र स्टुडियो"),
    imageUrl: "https://picsum.photos/seed/ad-tailor/400/250",
    linkUrl: "https://example.com/tailor",
    advertiserBusinessType: "TAILOR",
    active: true,
  },
] as const;

async function main(): Promise<void> {
  const envPath = resolve(__dirname, "..", "..", ".env");
  if (existsSync(envPath) && typeof process.loadEnvFile === "function")
    process.loadEnvFile(envPath);
  if (process.env.NODE_ENV === "production")
    throw new Error("seed:demo refuses to run in production");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  const connection = await mongoose.createConnection(process.env.MONGODB_URI).asPromise();
  try {
    const shops = connection.model(Shop.name, ShopSchema),
      categories = connection.model(CatalogCategory.name, CategorySchema),
      items = connection.model(CatalogItem.name, ItemSchema),
      users = connection.model(User.name, UserSchema),
      roles = connection.model(Role.name, RoleSchema),
      ads = connection.model(Ad.name, AdSchema),
      workflows = connection.model(TrackingWorkflow.name, TrackingWorkflowSchema),
      trackingJobs = connection.model(TrackingJob.name, TrackingJobSchema);
    const role = await roles
      .findOne({ slug: SYSTEM_ROLE_SLUGS.SHOP_ADMIN, scope: RoleScope.SHOP })
      .exec();
    if (!role) throw new Error("Seed system roles first (pnpm --filter @chowk/api seed)");
    const passwords = await argon2.hash(devPassword, { type: argon2.argon2id });
    const seedTargets = process.env.SEED_ONLY
      ? examples.filter((e) => e.slug === process.env.SEED_ONLY)
      : examples;
    for (const data of seedTargets) {
      const { slug, templateType, categoryNames, items: itemTitles, ...mutableShopData } = data;
      const shop = await shops
        .findOneAndUpdate(
          { slug },
          {
            $set: {
              ...mutableShopData,
              status: ShopStatus.ACTIVE,
              defaultLanguage: "en",
              enabledLanguages: ["en", "ne"],
              deletedAt: null,
            },
            ...(slug === "ram-kirana" ? { $unset: { logoUrl: "", heroImageUrl: "" } } : {}),
            $setOnInsert: {
              slug,
              templateType,
            },
          },
          { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
        )
        .exec();
      const categoryIds = [];
      for (const [order, name] of categoryNames.entries()) {
        const category = await categories
          .findOneAndUpdate(
            { shopId: shop._id, "name.en": name.en },
            { $set: { name, sortOrder: order }, $setOnInsert: { shopId: shop._id } },
            { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
          )
          .exec();
        categoryIds.push(category._id);
      }
      if (slug === "ram-kirana") {
        await shops
          .updateOne(
            { _id: shop._id },
            {
              $set: {
                whatWeDoSection: {
                  visible: true,
                  heading: trilingual("What we do", "हामी के गर्छौँ"),
                  body: trilingual(
                    "We stock fresh groceries and household essentials at fair prices.",
                    "हामी उचित मूल्यमा ताजा खाद्यान्न र घरायसी सामान उपलब्ध गराउँछौँ।",
                  ),
                  examples: [
                    {
                      visible: true,
                      icon: "wheat",
                      title: trilingual("Daily staples", "दैनिक खाद्य सामग्री"),
                      subtitle: trilingual("Rice, lentils, oil", "चामल, दाल, तेल"),
                      categoryId: categoryIds[0] ? String(categoryIds[0]) : null,
                      sortOrder: 0,
                    },
                    {
                      visible: true,
                      icon: "coffee",
                      title: trilingual("Snacks and drinks", "खाजा र पेय"),
                      subtitle: trilingual("Noodles, biscuits, tea", "चाउचाउ, बिस्कुट, चिया"),
                      categoryId: categoryIds[1] ? String(categoryIds[1]) : null,
                      sortOrder: 1,
                    },
                    {
                      visible: true,
                      icon: "spray-can",
                      title: trilingual("Household needs", "घरायसी सामान"),
                      subtitle: trilingual(
                        "Soap, detergent, cleaning items",
                        "साबुन, सर्फ, सरसफाइका सामान",
                      ),
                      categoryId: categoryIds[2] ? String(categoryIds[2]) : null,
                      sortOrder: 2,
                    },
                  ],
                },
                ourStorySection: {
                  visible: true,
                  heading: trilingual("Our story", "हाम्रो कथा"),
                  body: trilingual(
                    "A family-run neighborhood shop serving the community with care.",
                    "समुदायलाई माया र सेवाका साथ सहयोग गर्दै आएको पारिवारिक पसल।",
                  ),
                  buttonLabel: trilingual("View items", "सामान हेर्नुहोस्"),
                },
              },
            },
          )
          .exec();
      }
      if (slug === "himal-kitchen") {
        await shops
          .updateOne(
            { _id: shop._id },
            {
              $set: {
                whatWeDoSection: {
                  visible: true,
                  heading: trilingual("What we do", "हामी के गर्छौँ"),
                  body: trilingual(
                    "We prepare momo, thali, noodles, and drinks fresh to order.",
                    "हामी ताजा सामग्रीबाट मोमो, थाली, चाउचाउ र पेय पदार्थ तयार गर्छौँ।",
                  ),
                  examples: [
                    {
                      visible: true,
                      icon: "utensils",
                      title: trilingual("Momo", "मोमो"),
                      subtitle: trilingual(
                        "Steamed, fried, and jhol momo",
                        "स्टिम, फ्राइड र झोल मोमो",
                      ),
                      categoryId: categoryIds[0] ? String(categoryIds[0]) : null,
                      sortOrder: 0,
                    },
                    {
                      visible: true,
                      icon: "utensils",
                      title: trilingual("Thali & Noodles", "थाली र चाउमिन"),
                      subtitle: trilingual(
                        "Dal bhat, thukpa, and chow mein",
                        "दालभात, थुक्पा र चाउमिन",
                      ),
                      categoryId: categoryIds[1] ? String(categoryIds[1]) : null,
                      sortOrder: 1,
                    },
                    {
                      visible: true,
                      icon: "coffee",
                      title: trilingual("Drinks", "पेय पदार्थ"),
                      subtitle: trilingual(
                        "Masala tea, lassi, and fresh soda",
                        "मसला चिया, लस्सी र सोडा",
                      ),
                      categoryId: categoryIds[3] ? String(categoryIds[3]) : null,
                      sortOrder: 2,
                    },
                  ],
                },
                ourStorySection: {
                  visible: true,
                  heading: trilingual("Our story", "हाम्रो कथा"),
                  body: trilingual(
                    "Inspired by Himalayan hospitality and the recipes we grew up with.",
                    "हिमाली आतिथ्य र हामी हुर्कँदै गर्दा सिकेका परिकारबाट प्रेरित।",
                  ),
                  buttonLabel: trilingual("View menu", "मेनु हेर्नुहोस्"),
                },
              },
            },
          )
          .exec();
      }
      if (slug === "speedy-garage") {
        await shops
          .updateOne(
            { _id: shop._id },
            {
              $set: {
                howTrackingWorksSection: {
                  visible: true,
                  heading: trilingual("How tracking works", "ट्र्याकिङ कसरी काम गर्छ"),
                  steps: [
                    {
                      visible: true,
                      title: trilingual(
                        "1. Drop off & get a code",
                        "१. सवारी बुझाउनुहोस् र कोड लिनुहोस्",
                      ),
                      subtitle: trilingual(
                        "Share your phone number to receive a tracking code like SPE-100001.",
                        "SPE-100001 जस्तो ट्र्याकिङ कोड पाउन आफ्नो फोन नम्बर दिनुहोस्।",
                      ),
                      sortOrder: 0,
                    },
                    {
                      visible: true,
                      title: trilingual("2. Live workshop updates", "२. कार्यशालाबाट प्रत्यक्ष अपडेट"),
                      subtitle: trilingual(
                        "Our mechanics update your job as inspection, repair, and testing finish.",
                        "जाँच, मर्मत र परीक्षण पूरा हुँदै जाँदा हाम्रा प्राविधिकले स्थिति अपडेट गर्छन्।",
                      ),
                      sortOrder: 1,
                    },
                    {
                      visible: true,
                      title: trilingual("3. Pick up when ready", "३. तयार भएपछि सवारी लिनुहोस्"),
                      subtitle: trilingual(
                        "Check your status anytime by code or phone, then call or visit us.",
                        "कोड वा फोनबाट जुनसुकै बेला स्थिति हेर्नुहोस् र तयार भएपछि आउनुहोस्।",
                      ),
                      sortOrder: 2,
                    },
                  ],
                },
                whatWeDoSection: {
                  visible: true,
                  heading: trilingual("What we do", "हामी के गर्छौँ"),
                  body: trilingual(
                    "Our technicians handle regular servicing, engine diagnostics, brakes, and tire care.",
                    "हाम्रा प्राविधिकले नियमित सर्भिसिङ, इन्जिन जाँच, ब्रेक र टायरसम्बन्धी सेवा दिन्छन्।",
                  ),
                  examples: [
                    {
                      visible: true,
                      icon: "wrench",
                      title: trilingual("Engine tune-up", "इन्जिन ट्युनअप"),
                      subtitle: trilingual(
                        "Full inspection, spark plug & air filter check",
                        "पूर्ण जाँच, स्पार्क प्लग र एयर फिल्टर परीक्षण",
                      ),
                      categoryId: categoryIds[0] ? String(categoryIds[0]) : null,
                      sortOrder: 0,
                    },
                    {
                      visible: true,
                      icon: "gauge",
                      title: trilingual("Oil & filter change", "तेल र फिल्टर परिवर्तन"),
                      subtitle: trilingual(
                        "Engine oil, oil filter, and fluid top-up",
                        "इन्जिन तेल, फिल्टर र अन्य तरल पदार्थ जाँच",
                      ),
                      categoryId: categoryIds[0] ? String(categoryIds[0]) : null,
                      sortOrder: 1,
                    },
                    {
                      visible: true,
                      icon: "shield-check",
                      title: trilingual("Brake & tire care", "ब्रेक र टायर मर्मत"),
                      subtitle: trilingual(
                        "Brake pads, alignment, and tire replacement",
                        "ब्रेक प्याड, अलाइनमेन्ट र टायर फेर्ने सेवा",
                      ),
                      categoryId: categoryIds[0] ? String(categoryIds[0]) : null,
                      sortOrder: 2,
                    },
                  ],
                },
                ourStorySection: {
                  visible: true,
                  heading: trilingual("Our story", "हाम्रो कथा"),
                  body: trilingual(
                    "A local workshop built around honest advice and careful workmanship.",
                    "इमानदार सल्लाह र सावधानीपूर्वक काममा आधारित स्थानीय वर्कशप।",
                  ),
                  // TODO: replace placeholder picsum.photos URL with real speedy-garage story photo
                  imageUrl: "https://picsum.photos/seed/speedy-garage-story/800/500",
                  buttonLabel: trilingual("Track my order", "मेरो अर्डर ट्र्याक गर्नुहोस्"),
                },
              },
            },
          )
          .exec();
      }
      for (const [order, title] of itemTitles.entries()) {
        const kiranaDetail = slug === "ram-kirana" ? kiranaItemDetails[title] : undefined;
        const categoryId = kiranaDetail
          ? (categoryIds[kiranaDetail.categoryIdx] ?? null)
          : (categoryIds[
              Math.min(
                categoryIds.length - 1,
                Math.floor((order * categoryIds.length) / itemTitles.length),
              )
            ] ?? null);
        const itemName = trilingual(title, nepaliNames[title] ?? title);
        const englishDescription =
          slug === "himal-kitchen"
            ? "A Nepali favorite prepared fresh with care and local flavors."
            : "Reliable vehicle service completed carefully by experienced technicians.";
        const nepaliDescription =
          slug === "himal-kitchen"
            ? "स्थानीय स्वाद र ताजा सामग्रीबाट माया गरेर तयार गरिएको नेपाली परिकार।"
            : "अनुभवी प्राविधिकबाट सावधानीपूर्वक सम्पन्न गरिने भरपर्दो सवारी सेवा।";
        const description =
          slug === "ram-kirana" || slug === "himal-kitchen"
            ? undefined
            : trilingual(englishDescription, nepaliDescription);
        const price = kiranaDetail
          ? kiranaDetail.price
          : slug === "himal-kitchen"
            ? order < 4
              ? 350
              : 200
            : 1500 + order * 500;
        const tags = order < 2 ? ["Popular"] : order === 2 ? ["Best Value"] : [];
        const updateDoc: Record<string, unknown> = {
          $set: {
            categoryId,
            name: itemName,
            ...(description ? { description } : {}),
            ...(kiranaDetail ? { unit: kiranaDetail.unit } : {}),
            // TODO: replace placeholder picsum.photos URLs with real ram-kirana / himal-kitchen photos
            imageUrl:
              slug === "ram-kirana" || slug === "himal-kitchen"
                ? `https://picsum.photos/seed/${toItemSlug(title)}/600/600`
                : `https://picsum.photos/seed/${toItemSlug(title)}/400/300`,
            available: true,
            featured:
              slug === "speedy-garage" ||
              (slug === "himal-kitchen" && order < 4) ||
              (slug === "ram-kirana" && order < 4),
            sortOrder: order,
            tags,
            price,
          },
          ...(slug === "ram-kirana" || slug === "himal-kitchen"
            ? { $unset: { description: "" } }
            : {}),
          $setOnInsert: {
            shopId: shop._id,
          },
        };
        await items
          .updateOne({ shopId: shop._id, "name.en": title }, updateDoc, { upsert: true })
          .exec();
      }
      const email = `admin@${slug}.chowk.test`;
      await users
        .updateOne(
          { email },
          {
            $setOnInsert: {
              email,
              name: `${data.name.en} Admin`,
              passwordHash: passwords,
              status: UserStatus.ACTIVE,
              shopId: shop._id,
              roleIds: [role._id],
              grantedPermissions: [],
              deniedPermissions: [],
              deletedAt: null,
            },
          },
          { upsert: true },
        )
        .exec();
      console.log(`${slug}\t${process.env.PUBLIC_BASE_URL ?? "http://localhost:3000"}/${slug}`);
      if (slug === "speedy-garage") {
        await workflows
          .findOneAndUpdate(
            { shopId: shop._id },
            { $setOnInsert: { shopId: shop._id, steps: DEFAULT_TRACKING_STEPS } },
            { upsert: true },
          )
          .exec();
        const demoJobs = [
          {
            trackingNo: "SPE-100001",
            customerPhone: normalizePhone("9841000001")!,
            customerName: "Aarav Shrestha",
            title: "Bajaj Pulsar service",
            currentStep: "received",
            status: TrackingStatus.OPEN,
            history: [{ step: "received", at: new Date() }],
          },
          {
            trackingNo: "SPE-100002",
            customerPhone: normalizePhone("9841000002")!,
            customerName: "Sita Gurung",
            title: "Honda Dio brake pad replacement",
            currentStep: "in_progress",
            status: TrackingStatus.OPEN,
            history: [
              { step: "received", at: new Date(Date.now() - 3600_000) },
              { step: "in_progress", at: new Date() },
            ],
          },
          {
            trackingNo: "SPE-100003",
            customerPhone: normalizePhone("9841000003")!,
            customerName: "Bikash Tamang",
            title: "Yamaha FZ engine tune-up",
            currentStep: "ready",
            status: TrackingStatus.OPEN,
            history: [
              { step: "received", at: new Date(Date.now() - 7200_000) },
              { step: "in_progress", at: new Date(Date.now() - 3600_000) },
              { step: "ready", at: new Date() },
            ],
          },
          {
            trackingNo: "SPE-100004",
            customerPhone: normalizePhone("9841000004")!,
            customerName: "Nisha Karki",
            title: "Suzuki Swift full oil & filter change",
            currentStep: "delivered",
            status: TrackingStatus.COMPLETED,
            price: 3500,
            billNote: "Synthetic 5W-30 oil + OEM filter",
            completedAt: new Date(),
            history: [
              { step: "received", at: new Date(Date.now() - 10800_000) },
              { step: "in_progress", at: new Date(Date.now() - 7200_000) },
              { step: "ready", at: new Date(Date.now() - 3600_000) },
              { step: "delivered", at: new Date() },
            ],
          },
        ];
        for (const job of demoJobs) {
          await trackingJobs
            .updateOne(
              { shopId: shop._id, trackingNo: job.trackingNo },
              { $set: { ...job, shopId: shop._id } },
              { upsert: true },
            )
            .exec();
        }
        console.log(
          "Speedy Garage demo tracking numbers:",
          demoJobs.map((j) => `${j.trackingNo} (${j.customerPhone})`).join(", "),
        );
      }
    }
    for (const ad of demoAds) {
      await ads
        .updateOne(
          { "title.en": ad.title.en },
          { $set: { ...ad, startsAt: null, endsAt: null } },
          { upsert: true },
        )
        .exec();
    }
    console.log("Demo admin password (development only):", devPassword);
    console.log("Admins: admin@himal-kitchen.chowk.test, admin@speedy-garage.chowk.test");
  } finally {
    await connection.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
