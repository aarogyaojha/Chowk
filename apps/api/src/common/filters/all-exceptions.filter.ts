import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from "@nestjs/common";
import type { Request, Response } from "express";
import { ERROR_CODES } from "@chowk/shared";
import { AppException } from "../app-exception";
import type { RequestWithId } from "../middleware/request-id.middleware";
interface ExceptionResponse {
  message?: string | string[];
  statusCode?: number;
  error?: string;
}
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<RequestWithId & Request>();
    const response = ctx.getResponse<Response>();
    const requestId = request.id ?? "unknown";
    const record =
      exception instanceof Error
        ? { name: exception.name, message: exception.message, stack: exception.stack }
        : exception;
    this.logger.error({ requestId, exception: record });
    let status: number = ERROR_CODES.COMMON_INTERNAL_ERROR.status;
    let code: keyof typeof ERROR_CODES = "COMMON_INTERNAL_ERROR";
    let message: string = ERROR_CODES.COMMON_INTERNAL_ERROR.message;
    let details: Array<{ field: string; message: string }> | undefined;
    if (exception instanceof AppException) {
      code = exception.errorCode;
      status = ERROR_CODES[code].status;
      message = exception.message;
      details = exception.details;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse() as ExceptionResponse | string;
      const raw = typeof payload === "string" ? payload : payload.message;
      if (status === 429 || exception.name === "ThrottlerException") {
        code = "COMMON_RATE_LIMITED";
        message = ERROR_CODES[code].message;
        status = 429;
      } else if (status === 400 && Array.isArray(raw)) {
        code = "COMMON_VALIDATION_FAILED";
        status = ERROR_CODES[code].status;
        details = raw.map((item) => {
          const [field, ...rest] = item.split(" ");
          return { field: field ?? "request", message: rest.join(" ") || item };
        });
        message = ERROR_CODES[code].message;
      } else if (status === 404) {
        code = "COMMON_NOT_FOUND";
        message = ERROR_CODES[code].message;
      } else {
        code = "COMMON_VALIDATION_FAILED";
        message = typeof raw === "string" ? raw : ERROR_CODES[code].message;
      }
    } else if (
      typeof exception === "object" &&
      exception !== null &&
      "code" in exception &&
      exception.code === 11000
    ) {
      code = "SHOP_SLUG_TAKEN";
      status = ERROR_CODES[code].status;
      message = ERROR_CODES[code].message;
    }
    response.status(status).json({
      success: false,
      error: { code, message, ...(details ? { details } : {}), requestId },
    });
  }
}
