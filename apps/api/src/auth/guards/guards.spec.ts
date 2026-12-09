import type { ExecutionContext } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import type { Reflector } from "@nestjs/core";
import * as jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { JWT_ALGORITHM, JWT_AUDIENCE, JWT_ISSUER, UserStatus } from "@chowk/shared";
import { AppException } from "../../common/app-exception";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { PermissionsGuard } from "./permissions.guard";

const ACCESS_SECRET = "unit-test-access-secret-at-least-32-chars";

function makeExecutionContext(
  headers: Record<string, string | undefined> = {},
  user?: unknown,
): ExecutionContext {
  const req = { headers, user };
  return {
    getHandler: () => jest.fn(),
    getClass: () => jest.fn(),
    switchToHttp: () => ({
      getRequest: () => req,
    }),
  } as unknown as ExecutionContext;
}

describe("Auth guards (unit)", () => {
  describe("JwtAuthGuard", () => {
    const mockConfig = {
      getOrThrow: jest.fn().mockReturnValue(ACCESS_SECRET),
    } as unknown as ConfigService;

    function makeGuard(userDoc: unknown = null, roleDocs: unknown[] = [], isPublic = false) {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(isPublic),
      } as unknown as Reflector;
      const userModel = {
        findOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(userDoc) }),
      };
      const roleModel = {
        find: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(roleDocs) }),
      };
      return new JwtAuthGuard(reflector, mockConfig, userModel as never, roleModel as never);
    }

    it("rejects empty Bearer token with AUTH_UNAUTHENTICATED", async () => {
      const guard = makeGuard();
      await expect(
        guard.canActivate(makeExecutionContext({ authorization: "Bearer   " })),
      ).rejects.toMatchObject({ errorCode: "AUTH_UNAUTHENTICATED" });
    });

    it("rejects expired token with AUTH_TOKEN_EXPIRED", async () => {
      const token = jwt.sign(
        { sub: new Types.ObjectId().toString(), shopId: null, jti: "j1" },
        ACCESS_SECRET,
        { algorithm: JWT_ALGORITHM, issuer: JWT_ISSUER, audience: JWT_AUDIENCE, expiresIn: -10 },
      );
      const guard = makeGuard();
      await expect(
        guard.canActivate(makeExecutionContext({ authorization: `Bearer ${token}` })),
      ).rejects.toMatchObject({ errorCode: "AUTH_TOKEN_EXPIRED" });
    });

    it("rejects invalid subject in token with AUTH_UNAUTHENTICATED", async () => {
      const token = jwt.sign({ sub: "not-an-objectid", shopId: null, jti: "j2" }, ACCESS_SECRET, {
        algorithm: JWT_ALGORITHM,
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
        expiresIn: "5m",
      });
      const guard = makeGuard();
      await expect(
        guard.canActivate(makeExecutionContext({ authorization: `Bearer ${token}` })),
      ).rejects.toMatchObject({ errorCode: "AUTH_UNAUTHENTICATED" });
    });

    it("rejects missing, disabled, and pending users", async () => {
      const validToken = jwt.sign(
        { sub: new Types.ObjectId().toString(), shopId: null, jti: "j3" },
        ACCESS_SECRET,
        { algorithm: JWT_ALGORITHM, issuer: JWT_ISSUER, audience: JWT_AUDIENCE, expiresIn: "5m" },
      );

      await expect(
        makeGuard(null).canActivate(
          makeExecutionContext({ authorization: `Bearer ${validToken}` }),
        ),
      ).rejects.toMatchObject({ errorCode: "AUTH_UNAUTHENTICATED" });

      await expect(
        makeGuard({ status: UserStatus.DISABLED }).canActivate(
          makeExecutionContext({ authorization: `Bearer ${validToken}` }),
        ),
      ).rejects.toMatchObject({ errorCode: "AUTH_ACCOUNT_DISABLED" });

      await expect(
        makeGuard({ status: UserStatus.PENDING }).canActivate(
          makeExecutionContext({ authorization: `Bearer ${validToken}` }),
        ),
      ).rejects.toMatchObject({ errorCode: "AUTH_ACCOUNT_PENDING" });
    });
  });

  describe("PermissionsGuard", () => {
    it("throws AUTH_UNAUTHENTICATED when request.user is missing", () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(["users:read"]),
      } as unknown as Reflector;
      const guard = new PermissionsGuard(reflector);
      expect(() => guard.canActivate(makeExecutionContext())).toThrow(AppException);
      try {
        guard.canActivate(makeExecutionContext());
      } catch (err) {
        expect((err as AppException).errorCode).toBe("AUTH_UNAUTHENTICATED");
      }
    });

    it("throws AUTH_FORBIDDEN when user lacks required permissions", () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(["users:delete"]),
      } as unknown as Reflector;
      const guard = new PermissionsGuard(reflector);
      const ctx = makeExecutionContext({}, { effectivePermissions: ["users:read"] });
      try {
        guard.canActivate(ctx);
        throw new Error("Expected AUTH_FORBIDDEN");
      } catch (err) {
        expect((err as AppException).errorCode).toBe("AUTH_FORBIDDEN");
      }
    });
  });
});
