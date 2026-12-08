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
    let code: keyof typeof ERROR_CODES = "COMMON_INTERNAL_ERROR";
    let details: Array<{ field: string; message: string }> | undefined;

    if (exception instanceof AppException) {
      code = exception.errorCode;
      details = exception.details;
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
      this.logger.error({
        requestId,
        stack: exception instanceof Error ? exception.stack : undefined,
      });
    } else {
      this.logger.warn({ requestId, code });
    }
    response.status(status).json({
      success: false,
      error: {
        code,
        message: ERROR_CODES[code].message,
        ...(details?.length ? { details } : {}),
        requestId,
      },
    });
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
