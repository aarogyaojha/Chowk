import type { LANGUAGES } from "../constants/index.js";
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
