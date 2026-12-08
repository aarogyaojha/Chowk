import { ArgumentsHost, HttpException, Logger } from "@nestjs/common";
import { of } from "rxjs";
import { AppException } from "./app-exception";
import { AllExceptionsFilter } from "./filters/all-exceptions.filter";
import { PaginatedResult, ResponseInterceptor } from "./interceptors/response.interceptor";
import { RequestIdMiddleware } from "./middleware/request-id.middleware";

function invokeFilter(exception: unknown) {
  const json = jest.fn();
  const status = jest.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({ getRequest: () => ({ id: "req-id" }), getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  new AllExceptionsFilter().catch(exception, host);
  return { status, body: json.mock.calls[0]?.[0] };
}

describe("AllExceptionsFilter", () => {
  it("preserves AppException code and canonical status", () => {
    const result = invokeFilter(new AppException("SHOP_NOT_FOUND"));
    expect(result.status).toHaveBeenCalledWith(404);
    expect(result.body.error.code).toBe("SHOP_NOT_FOUND");
  });
  it.each([
    [400, "COMMON_BAD_REQUEST"],
    [401, "AUTH_UNAUTHENTICATED"],
    [403, "AUTH_FORBIDDEN"],
    [404, "COMMON_NOT_FOUND"],
    [409, "COMMON_CONFLICT"],
    [429, "COMMON_RATE_LIMITED"],
    [418, "COMMON_BAD_REQUEST"],
    [503, "COMMON_INTERNAL_ERROR"],
  ])("maps HTTP %i to %s and uses mapped status", (rawStatus, code) => {
    const result = invokeFilter(new HttpException("private detail", rawStatus));
    expect(result.body.error.code).toBe(code);
    expect(result.status).toHaveBeenCalledWith(
      code === "COMMON_BAD_REQUEST"
        ? 400
        : code === "AUTH_UNAUTHENTICATED"
          ? 401
          : code === "AUTH_FORBIDDEN"
            ? 403
            : code === "COMMON_NOT_FOUND"
              ? 404
              : code === "COMMON_CONFLICT"
                ? 409
                : code === "COMMON_RATE_LIMITED"
                  ? 429
                  : 500,
    );
    expect(JSON.stringify(result.body)).not.toContain("private detail");
  });
  it("preserves nested validation AppException details", () => {
    const result = invokeFilter(
      new AppException("COMMON_VALIDATION_FAILED", [
        { field: "account.email", message: "invalid" },
      ]),
    );
    expect(result.body.error.details).toEqual([{ field: "account.email", message: "invalid" }]);
  });
  it("maps Mongo duplicate key to generic conflict", () => {
    const result = invokeFilter(Object.assign(new Error("duplicate internals"), { code: 11000 }));
    expect(result.body.error.code).toBe("COMMON_CONFLICT");
    expect(result.status).toHaveBeenCalledWith(409);
  });
  it("maps throttler exceptions to rate limited", () => {
    const exception = new HttpException("limited", 429);
    exception.name = "ThrottlerException";
    expect(invokeFilter(exception).body.error.code).toBe("COMMON_RATE_LIMITED");
  });
  it("hides unknown error internals and stack from response", () => {
    const result = invokeFilter(new Error("secret details"));
    expect(result.body.error.code).toBe("COMMON_INTERNAL_ERROR");
    expect(JSON.stringify(result.body)).not.toMatch(/stack|secret details/);
  });
  it("logs 4xx as warning without stack and 5xx as error with stack", () => {
    const warn = jest.spyOn(Logger.prototype, "warn").mockImplementation();
    const error = jest.spyOn(Logger.prototype, "error").mockImplementation();
    invokeFilter(new HttpException("bad", 400));
    invokeFilter(new Error("server"));
    expect(warn).toHaveBeenCalledWith({ requestId: "req-id", code: "COMMON_BAD_REQUEST" });
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ requestId: "req-id", stack: expect.any(String) }),
    );
    warn.mockRestore();
    error.mockRestore();
  });
});

function intercept(value: unknown): Promise<unknown> {
  return new Promise((resolve, reject) =>
    new ResponseInterceptor()
      .intercept({} as never, { handle: () => of(value) } as never)
      .subscribe({ next: resolve, error: reject }),
  );
}
describe("ResponseInterceptor", () => {
  it("wraps a plain value", async () =>
    expect(await intercept({ value: 1 })).toEqual({ success: true, data: { value: 1 } }));
  it("does not treat ordinary data and meta keys as pagination", async () => {
    const value = { data: [1], meta: "ordinary" };
    expect(await intercept(value)).toEqual({ success: true, data: value });
  });
  it("wraps PaginatedResult with pagination metadata", async () => {
    const result = new PaginatedResult([1], { page: 1, limit: 20, total: 1, totalPages: 1 });
    expect(await intercept(result)).toEqual({ success: true, data: [1], meta: result.meta });
  });
});

describe("RequestIdMiddleware", () => {
  function run(incoming?: string) {
    const req = { get: () => incoming } as never;
    const res = { setHeader: jest.fn() } as never;
    new RequestIdMiddleware().use(req, res, () => undefined);
    return { req: req as { id: string }, res: res as { setHeader: jest.Mock } };
  }
  it("keeps a valid UUID request id", () =>
    expect(run("123e4567-e89b-42d3-a456-426614174000").req.id).toBe(
      "123e4567-e89b-42d3-a456-426614174000",
    ));
  it("replaces an invalid request id", () =>
    expect(run("not-a-uuid").req.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    ));
  it("generates a request id when missing", () => expect(run().req.id).toMatch(/^[0-9a-f-]{36}$/i));
});
