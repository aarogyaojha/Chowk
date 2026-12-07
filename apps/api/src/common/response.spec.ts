import { ArgumentsHost, HttpException } from "@nestjs/common";
import { of } from "rxjs";
import { AppException } from "./app-exception";
import { AllExceptionsFilter } from "./filters/all-exceptions.filter";
import { ResponseInterceptor } from "./interceptors/response.interceptor";
import { RequestIdMiddleware } from "./middleware/request-id.middleware";
describe("common responses", () => {
  it.each([
    {
      exception: new HttpException({ message: ["name should not be empty"] }, 400),
      code: "COMMON_VALIDATION_FAILED",
      status: 422,
    },
    { exception: new AppException("SHOP_NOT_FOUND"), code: "SHOP_NOT_FOUND", status: 404 },
    { exception: new HttpException("missing", 404), code: "COMMON_NOT_FOUND", status: 404 },
    { exception: new HttpException("limited", 429), code: "COMMON_RATE_LIMITED", status: 429 },
    {
      exception: Object.assign(new Error("duplicate"), { code: 11000 }),
      code: "SHOP_SLUG_TAKEN",
      status: 409,
    },
    { exception: new Error("secret"), code: "COMMON_INTERNAL_ERROR", status: 500 },
  ])("maps exception", ({ exception, code, status }) => {
    const json = jest.fn();
    const statusFn = jest.fn(() => ({ json }));
    const host = {
      switchToHttp: () => ({
        getRequest: () => ({ id: "id" }),
        getResponse: () => ({ status: statusFn }),
      }),
    } as unknown as ArgumentsHost;
    new AllExceptionsFilter().catch(exception, host);
    expect(statusFn).toHaveBeenCalledWith(status);
    expect(json.mock.calls[0]?.[0].error.code).toBe(code);
    if (code === "COMMON_INTERNAL_ERROR")
      expect(json.mock.calls[0]?.[0].error.message).not.toContain("secret");
  });
  it("wraps data in the standard envelope", (done) => {
    const interceptor = new ResponseInterceptor();
    interceptor
      .intercept({} as never, { handle: () => of({ value: 1 }) } as never)
      .subscribe((value) => {
        expect(value).toEqual({ success: true, data: { value: 1 } });
        done();
      });
  });
  it("generates a UUID when no request id is supplied", () => {
    const req = { get: () => undefined } as never;
    const res = { setHeader: jest.fn() } as never;
    new RequestIdMiddleware().use(req, res, () => undefined);
    expect((req as { id: string }).id).toMatch(/^[0-9a-f-]{36}$/i);
  });
  it("preserves incoming request id", () => {
    const middleware = new RequestIdMiddleware();
    let nextCalled = false;
    const req = { get: () => "client-id" } as never;
    const res = { setHeader: jest.fn() } as never;
    middleware.use(req, res, () => {
      nextCalled = true;
    });
    expect((req as { id: string }).id).toBe("client-id");
    expect(nextCalled).toBe(true);
  });
});
