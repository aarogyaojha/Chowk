import type { NestExpressApplication } from "@nestjs/platform-express";
import { getModelToken } from "@nestjs/mongoose";
import { type Model, Types } from "mongoose";
import { hashRefreshToken, RefreshTokenService } from "../../src/auth/refresh-token.service";
import { RefreshToken, type RefreshTokenDocument } from "../../src/auth/refresh-token.schema";
import { AppException } from "../../src/common/app-exception";
import { createTestApp } from "../helpers/create-test-app";

jest.setTimeout(30_000);

describe("RefreshTokenService (integration)", () => {
  let app: NestExpressApplication;
  let refreshTokenService: RefreshTokenService;
  let refreshTokenModel: Model<RefreshTokenDocument>;

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    refreshTokenService = app.get(RefreshTokenService);
    refreshTokenModel = app.get<Model<RefreshTokenDocument>>(getModelToken(RefreshToken.name));
  });

  afterAll(async () => {
    await app.close();
  });

  it("rotates a refresh token, revoking the old one and preserving the family", async () => {
    const userId = new Types.ObjectId();
    const { rawToken: firstToken, doc: firstDoc } = await refreshTokenService.issueToken(userId);

    const { rawToken: secondToken, userId: rotatedUserId } =
      await refreshTokenService.rotateToken(firstToken);

    expect(rotatedUserId.toString()).toBe(userId.toString());
    expect(secondToken).not.toBe(firstToken);

    const updatedFirst = await refreshTokenModel.findById(firstDoc._id).lean().exec();
    const secondDoc = await refreshTokenModel
      .findOne({ tokenHash: hashRefreshToken(secondToken) })
      .lean()
      .exec();

    expect(updatedFirst?.revokedAt).not.toBeNull();
    expect(updatedFirst?.replacedBy?.toString()).toBe(secondDoc?._id.toString());
    expect(secondDoc?.familyId).toBe(firstDoc.familyId);
    expect(secondDoc?.revokedAt).toBeNull();
  });

  it("detects reuse of a rotated token and revokes the entire token family", async () => {
    const userId = new Types.ObjectId();
    const { rawToken: firstToken, doc: firstDoc } = await refreshTokenService.issueToken(userId);
    const { rawToken: secondToken } = await refreshTokenService.rotateToken(firstToken);

    await expect(refreshTokenService.rotateToken(firstToken)).rejects.toThrow(AppException);
    try {
      await refreshTokenService.rotateToken(firstToken);
    } catch (err) {
      expect(err).toBeInstanceOf(AppException);
      expect((err as AppException).errorCode).toBe("AUTH_REFRESH_INVALID");
    }

    const familyTokens = await refreshTokenModel
      .find({ familyId: firstDoc.familyId })
      .lean()
      .exec();
    expect(familyTokens.length).toBeGreaterThanOrEqual(2);
    for (const token of familyTokens) {
      expect(token.revokedAt).not.toBeNull();
    }

    await expect(refreshTokenService.rotateToken(secondToken)).rejects.toThrow(AppException);
  });

  it("revokes the entire family when two concurrent refreshes use the same token", async () => {
    const userId = new Types.ObjectId();
    const { rawToken, doc } = await refreshTokenService.issueToken(userId);

    const results = await Promise.allSettled([
      refreshTokenService.rotateToken(rawToken),
      refreshTokenService.rotateToken(rawToken),
    ]);

    const rejected = results.filter((r) => r.status === "rejected");
    expect(rejected.length).toBeGreaterThanOrEqual(1);
    for (const failure of rejected) {
      expect(failure.reason).toBeInstanceOf(AppException);
      expect((failure.reason as AppException).errorCode).toBe("AUTH_REFRESH_INVALID");
    }

    const familyTokens = await refreshTokenModel.find({ familyId: doc.familyId }).lean().exec();
    expect(familyTokens.length).toBeGreaterThanOrEqual(2);
    for (const token of familyTokens) {
      expect(token.revokedAt).not.toBeNull();
    }
  });
});
