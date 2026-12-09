import { ConfigService } from "@nestjs/config";
import { Types } from "mongoose";
import { AppException } from "../common/app-exception";
import { hashRefreshToken, RefreshTokenService } from "./refresh-token.service";

describe("RefreshTokenService", () => {
  it("rotates a valid token and revokes the previous one", async () => {
    const userId = new Types.ObjectId();
    const existingId = new Types.ObjectId();
    const nextId = new Types.ObjectId();
    const rawOld = "old-raw-token";

    const mockModel = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: existingId,
          userId,
          tokenHash: hashRefreshToken(rawOld),
          familyId: "fam-1",
          expiresAt: new Date(Date.now() + 60_000),
          revokedAt: null,
        }),
      }),
      create: jest.fn().mockResolvedValue({ _id: nextId }),
      updateOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
      }),
      updateMany: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
      }),
    };

    const service = new RefreshTokenService(
      mockModel as never,
      { get: jest.fn().mockReturnValue("7d") } as unknown as ConfigService,
    );

    const rotated = await service.rotateToken(rawOld);
    expect(rotated.userId).toEqual(userId);
    expect(rotated.rawToken).toBeTruthy();
    expect(rotated.rawToken).not.toBe(rawOld);
    expect(mockModel.updateOne).toHaveBeenCalledWith(
      { _id: existingId, revokedAt: null },
      expect.objectContaining({
        $set: expect.objectContaining({ replacedBy: nextId }),
      }),
    );
  });

  it("revokes the entire token family when a revoked token is reused", async () => {
    const mockModel = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: new Types.ObjectId(),
          userId: new Types.ObjectId(),
          tokenHash: "hash",
          familyId: "fam-compromised",
          expiresAt: new Date(Date.now() + 60_000),
          revokedAt: new Date(Date.now() - 1000),
        }),
      }),
      updateMany: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({ modifiedCount: 2 }),
      }),
    };

    const service = new RefreshTokenService(
      mockModel as never,
      { get: jest.fn().mockReturnValue("7d") } as unknown as ConfigService,
    );

    await expect(service.rotateToken("reused-token")).rejects.toThrow(AppException);
    expect(mockModel.updateMany).toHaveBeenCalledWith(
      { familyId: "fam-compromised", revokedAt: null },
      expect.objectContaining({ $set: expect.objectContaining({ revokedAt: expect.any(Date) }) }),
    );
  });
});
