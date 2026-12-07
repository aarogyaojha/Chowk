import { HttpException } from "@nestjs/common";
import { ERROR_CODES, type ApiErrorDetail, type ErrorCode } from "@chowk/shared";
export class AppException extends HttpException {
  constructor(
    readonly errorCode: ErrorCode,
    readonly details?: ApiErrorDetail[],
    message?: string,
  ) {
    super(message ?? ERROR_CODES[errorCode].message, ERROR_CODES[errorCode].status);
  }
}
