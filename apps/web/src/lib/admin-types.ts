import type {
  BusinessType,
  HowTrackingWorksSection,
  OurStorySection,
  ShopStatus,
  TemplateType,
  WhatWeDoSection,
} from "@chowk/shared";

export interface ShopHoursItem {
  day: number;
  open: string;
  close: string;
  closed?: boolean;
}

export interface ShopContact {
  phone?: string;
  whatsapp?: string;
  email?: string;
}

export interface ShopLocation {
  address?: Record<string, string>;
  mapUrl?: string;
  lat?: number;
  lng?: number;
}

export interface ShopSocial {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  website?: string;
}

export interface ShopRecord {
  _id: string;
  slug: string;
  name: Record<string, string>;
  shortDescription?: Record<string, string>;
  welcome?: Record<string, string>;
  about?: Record<string, string>;
  whatWeDo?: Record<string, string>;
  whatWeDoSection?: WhatWeDoSection;
  story?: Record<string, string>;
  ourStorySection?: OurStorySection;
  howTrackingWorksSection?: HowTrackingWorksSection;
  logoUrl?: string;
  heroImageUrl?: string;
  themeColor?: string;
  templateType: `${TemplateType}`;
  businessType: BusinessType;
  businessTypes?: BusinessType[];
  status: `${ShopStatus}`;
  contact?: ShopContact;
  location?: ShopLocation;
  openingHours?: ShopHoursItem[];
  social?: ShopSocial;
  googleReviewUrl?: string;
  defaultLanguage: string;
  enabledLanguages: string[];
  trackitOrgSlug?: string | null;
  trackitApiKeyPrefix?: string | null;
  trackitConfigured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogCategoryRecord {
  _id: string;
  shopId: string;
  name: Record<string, string>;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogItemRecord {
  _id: string;
  shopId: string;
  categoryId?: string | null;
  name: Record<string, string>;
  description?: Record<string, string>;
  unit?: Record<string, string>;
  price?: number;
  imageUrl?: string;
  available: boolean;
  featured: boolean;
  sortOrder: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateShopInput {
  slug: string;
  name: Record<string, string>;
  templateType: `${TemplateType}`;
  businessType?: BusinessType;
  businessTypes?: BusinessType[];
  status?: `${ShopStatus}`;
  admin?: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  };
}

export interface UpdateShopInput {
  slug?: string;
  name?: Record<string, string>;
  shortDescription?: Record<string, string>;
  welcome?: Record<string, string>;
  about?: Record<string, string>;
  whatWeDo?: Record<string, string>;
  whatWeDoSection?: WhatWeDoSection;
  story?: Record<string, string>;
  ourStorySection?: OurStorySection;
  howTrackingWorksSection?: HowTrackingWorksSection;
  logoUrl?: string;
  heroImageUrl?: string;
  themeColor?: string | null;
  businessType?: BusinessType;
  businessTypes?: BusinessType[];
  status?: `${ShopStatus}`;
  contact?: ShopContact;
  location?: ShopLocation;
  openingHours?: ShopHoursItem[];
  social?: ShopSocial;
  googleReviewUrl?: string;
  defaultLanguage?: string;
  enabledLanguages?: string[];
  trackitOrgSlug?: string | null;
  trackitApiKey?: string | null;
}

export interface CatalogCategoryInput {
  name: Record<string, string>;
  sortOrder?: number;
}

export interface CatalogItemInput {
  categoryId?: string | null;
  name: Record<string, string>;
  description?: Record<string, string>;
  unit?: Record<string, string>;
  price?: number;
  imageUrl?: string;
  available?: boolean;
  featured?: boolean;
  sortOrder?: number;
  tags?: string[];
}
