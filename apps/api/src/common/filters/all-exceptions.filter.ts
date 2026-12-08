import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from "@nestjs/common";
import type { Request, Response } from "express";
import { ERROR_CODES } from "@chowk/shared";
import { AppException } from "../app-exception";
import type { RequestWithId } from "../middleware/request-id.middleware";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<RequestWithId & Request>();
    const response = ctx.getResponse<Response>();
    const requestId = request.id ?? "unknown";
    const method = request.method;
    const path = request.path;
    let code: keyof typeof ERROR_CODES = "COMMON_INTERNAL_ERROR";
    let details: Array<{ field: string; message: string }> | undefined;
    let message: string | undefined;

    if (exception instanceof AppException) {
      code = exception.errorCode;
      details = exception.details;
      message = exception.message;
    } else if (isMongoDuplicate(exception)) {
      code = "COMMON_CONFLICT";
    } else if (exception instanceof HttpException) {
      const status = exception.getStatus();
      if (exception.name === "ThrottlerException" || status === 429) code = "COMMON_RATE_LIMITED";
      else if (status === 400) code = "COMMON_BAD_REQUEST";
      else if (status === 401) code = "AUTH_UNAUTHENTICATED";
      else if (status === 403) code = "AUTH_FORBIDDEN";
      else if (status === 404) code = "COMMON_NOT_FOUND";
      else if (status === 409) code = "COMMON_CONFLICT";
      else if (status >= 500) code = "COMMON_INTERNAL_ERROR";
      else if (status >= 400) code = "COMMON_BAD_REQUEST";
    }

    const status = ERROR_CODES[code].status;
    if (status >= 500) {
      if (exception instanceof Error)
        this.logger.error({
          method,
          path,
          requestId,
          message: exception.message,
          stack: exception.stack,
        });
      else this.logger.error({ method, path, requestId, exception: toJsonSafe(exception) });
    } else {
      this.logger.warn({ method, path, code, requestId });
    }
    response.status(status).json({
      success: false,
      error: {
        code,
        message: message ?? ERROR_CODES[code].message,
        ...(details?.length ? { details } : {}),
        requestId,
      },
    });
  }
}

function toJsonSafe(value: unknown): unknown {
  const seen = new WeakSet<object>();
  try {
    const serialized = JSON.stringify(value, (_key, item: unknown) => {
      if (typeof item === "bigint") return item.toString();
      if (typeof item === "object" && item !== null) {
        if (seen.has(item)) return "[Circular]";
        seen.add(item);
      }
      return item;
    });
    return serialized === undefined ? String(value) : JSON.parse(serialized);
  } catch {
    return String(value);
  }
}

function isMongoDuplicate(exception: unknown): exception is { code: 11000 } {
  return (
    typeof exception === "object" &&
    exception !== null &&
    "code" in exception &&
    exception.code === 11000
  );
}
