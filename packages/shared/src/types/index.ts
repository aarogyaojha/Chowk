import type { BusinessType, LANGUAGES } from "../constants/index.js";
import type { PermissionScope } from "../constants/permissions.js";
import type { RoleScope, TemplateType, TrackingStatus, UserStatus } from "../enums/index.js";
import type { ErrorCode } from "../errors/index.js";
export type I18nText = Record<(typeof LANGUAGES)[number], string>;
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}
export interface ApiErrorDetail {
  field: string;
  message: string;
}
export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
  details?: ApiErrorDetail[];
  requestId: string;
}
export type ApiResponse<T> = ApiSuccess<T> | { success: false; error: ApiErrorBody };

export interface PermissionDto {
  key: string;
  scope: PermissionScope;
  description: string;
}

export interface RoleDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  scope: `${RoleScope}`;
  permissions: string[];
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserDto {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  status: `${UserStatus}`;
  shopId: string | null;
  roleIds: string[];
  grantedPermissions: string[];
  deniedPermissions: string[];
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthMeDto {
  user: UserDto;
  effectivePermissions: string[];
  phoneVerified: boolean;
}

export interface AuthLoginDto {
  accessToken: string;
  user: UserDto;
  effectivePermissions: string[];
}

export interface AuthRefreshDto {
  accessToken: string;
}

export interface PlatformSettings {
  selfRegistration: { enabled: boolean };
  phone: { enabled: boolean; verificationRequired: boolean };
  sms: { enabled: boolean };
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  selfRegistration: { enabled: false },
  phone: { enabled: true, verificationRequired: false },
  sms: { enabled: false },
};

export interface PublicPlatformSettings {
  selfRegistrationEnabled: boolean;
  phoneEnabled: boolean;
  smsEnabled: boolean;
  phoneVerificationRequired: boolean;
}

export function validatePlatformSettings(
  settings: unknown,
): { valid: true } | { valid: false; reason: string; details?: ApiErrorDetail[] } {
  if (!settings || typeof settings !== "object" || Array.isArray(settings))
    return { valid: false, reason: "INVALID_SHAPE" };
  const value = settings as Record<string, unknown>;
  const registration = value.selfRegistration;
  const phone = value.phone;
  const sms = value.sms;
  if (
    !registration ||
    typeof registration !== "object" ||
    Array.isArray(registration) ||
    typeof (registration as Record<string, unknown>).enabled !== "boolean"
  )
    return {
      valid: false,
      reason: "INVALID_SELF_REGISTRATION",
      details: [{ field: "selfRegistration.enabled", message: "Must be a boolean" }],
    };
  if (
    !phone ||
    typeof phone !== "object" ||
    Array.isArray(phone) ||
    typeof (phone as Record<string, unknown>).enabled !== "boolean" ||
    typeof (phone as Record<string, unknown>).verificationRequired !== "boolean"
  )
    return {
      valid: false,
      reason: "INVALID_PHONE",
      details: [{ field: "phone", message: "enabled and verificationRequired must be booleans" }],
    };
  if (
    !sms ||
    typeof sms !== "object" ||
    Array.isArray(sms) ||
    typeof (sms as Record<string, unknown>).enabled !== "boolean"
  )
    return {
      valid: false,
      reason: "INVALID_SMS",
      details: [{ field: "sms.enabled", message: "Must be a boolean" }],
    };

  const phoneEnabled = (phone as { enabled: boolean }).enabled;
  const verificationRequired = (phone as { verificationRequired: boolean }).verificationRequired;
  const smsEnabled = (sms as { enabled: boolean }).enabled;

  if (smsEnabled && !phoneEnabled) {
    return {
      valid: false,
      reason: "SMS_REQUIRES_PHONE",
      details: [
        { field: "sms.enabled", message: "SMS requires phone.enabled to be true" },
        { field: "phone.enabled", message: "Turn sms.enabled off before disabling phone.enabled" },
      ],
    };
  }
  if (verificationRequired && (!phoneEnabled || !smsEnabled)) {
    const details: ApiErrorDetail[] = [
      {
        field: "phone.verificationRequired",
        message: "Phone verification requires both phone.enabled and sms.enabled to be true",
      },
    ];
    if (!phoneEnabled) {
      details.push({
        field: "phone.enabled",
        message: "Turn phone.verificationRequired off before disabling phone.enabled",
      });
    }
    if (!smsEnabled) {
      details.push({
        field: "sms.enabled",
        message: "Turn phone.verificationRequired off before disabling sms.enabled",
      });
    }
    return {
      valid: false,
      reason: "VERIFICATION_REQUIRES_PHONE_AND_SMS",
      details,
    };
  }
  return { valid: true };
}

export interface PublicShopContact {
  phone?: string;
  whatsapp?: string;
  email?: string;
}

export interface PublicShopLocation {
  address?: Record<string, string>;
  mapUrl?: string;
  lat?: number;
  lng?: number;
}

export interface PublicShopHours {
  day: number;
  open: string;
  close: string;
  closed?: boolean;
}

export interface PublicShopSocial {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  website?: string;
}

export interface WhatWeDoExample {
  visible: boolean;
  icon?: string;
  imageUrl?: string;
  title: Record<string, string>;
  subtitle: Record<string, string>;
  categoryId?: string | null;
  sortOrder: number;
}

export interface WhatWeDoSection {
  visible: boolean;
  heading?: Record<string, string>;
  body?: Record<string, string>;
  examples: WhatWeDoExample[];
}

export interface OurStorySection {
  visible: boolean;
  heading?: Record<string, string>;
  body?: Record<string, string>;
  imageUrl?: string;
  buttonLabel?: Record<string, string>;
}

export interface HowTrackingStep {
  visible: boolean;
  title: Record<string, string>;
  subtitle: Record<string, string>;
  sortOrder: number;
}

export interface HowTrackingWorksSection {
  visible: boolean;
  heading?: Record<string, string>;
  steps: HowTrackingStep[];
}

export interface PublicFeaturedItem {
  name: Record<string, string>;
  description?: Record<string, string>;
  unit?: Record<string, string>;
  price?: number;
  imageUrl?: string;
  featured: boolean;
  tags: string[];
  sortOrder: number;
}

export interface PublicShop {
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
  contact?: PublicShopContact;
  location?: PublicShopLocation;
  openingHours?: PublicShopHours[];
  social?: PublicShopSocial;
  googleReviewUrl?: string;
  defaultLanguage: string;
  enabledLanguages: string[];
  featuredItems: PublicFeaturedItem[];
}

export interface PublicCatalogCategory {
  id: string;
  name: Record<string, string>;
  sortOrder: number;
}

export interface PublicCatalogItem {
  id: string;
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
}

export interface PublicCatalog {
  categories: PublicCatalogCategory[];
  items: PublicCatalogItem[];
}

export interface PublicAd {
  title: Record<string, string>;
  imageUrl: string;
  linkUrl: string;
}

export interface AdDto {
  _id: string;
  title: Record<string, string>;
  imageUrl: string;
  linkUrl: string;
  advertiserBusinessType: BusinessType;
  active: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingStep {
  key: string;
  name: Record<string, string>;
}

export interface TrackingWorkflowDto {
  _id: string;
  shopId: string;
  steps: TrackingStep[];
  createdAt: string;
  updatedAt: string;
}

export interface TrackingHistoryEntry {
  step: string;
  at: string;
  note?: string;
}

export interface TrackingJobDto {
  _id: string;
  shopId: string;
  trackingNo: string;
  customerName?: string;
  customerPhone: string;
  title: string;
  currentStep: string;
  history: TrackingHistoryEntry[];
  status: `${TrackingStatus}`;
  price?: number;
  billNote?: string;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicTrackingStep {
  key: string;
  name: Record<string, string>;
  done: boolean;
  completedAt?: string | null;
}

export interface PublicTrackingResult {
  trackingNo: string;
  title: string;
  status: `${TrackingStatus}`;
  currentStep: string;
  steps: PublicTrackingStep[];
  price?: number;
  billNote?: string;
  updatedAt: string;
}
