import { Logger } from "@nestjs/common";
import { ConsoleSmsProvider } from "./drivers/console-sms.provider";
import { DisabledSmsProvider } from "./drivers/disabled-sms.provider";
import { MemorySmsProvider } from "./drivers/memory-sms.provider";
import { createSmsProvider } from "./sms-provider.registry";

describe("SMS providers", () => {
  it("DisabledSmsProvider throws SMS_PROVIDER_UNAVAILABLE", async () => {
    const provider = new DisabledSmsProvider();
    await expect(provider.send({ to: "+9779800000001", message: "123456" })).rejects.toMatchObject({
      errorCode: "SMS_PROVIDER_UNAVAILABLE",
    });
  });

  it("ConsoleSmsProvider logs with DEV ONLY marker and returns a providerMessageId", async () => {
    const logSpy = jest.spyOn(Logger.prototype, "log").mockImplementation(() => undefined);
    const provider = new ConsoleSmsProvider();
    const res = await provider.send({ to: "+9779800000001", message: "Code 123456" });
    expect(res.providerMessageId).toMatch(/^console-/);
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[DEV ONLY]"));
    logSpy.mockRestore();
  });

  it("MemorySmsProvider records sent messages and clears them", async () => {
    const provider = new MemorySmsProvider();
    const res = await provider.send({ to: "+9779800000001", message: "Code 654321" });
    expect(res.providerMessageId).toMatch(/^memory-/);
    expect(provider.sent).toEqual([
      { to: "+9779800000001", message: "Code 654321", providerMessageId: res.providerMessageId },
    ]);
    provider.clear();
    expect(provider.sent).toEqual([]);
  });

  it("createSmsProvider enforces NODE_ENV restrictions", () => {
    expect(createSmsProvider("disabled", "production")).toBeInstanceOf(DisabledSmsProvider);
    expect(createSmsProvider("console", "development")).toBeInstanceOf(ConsoleSmsProvider);
    expect(createSmsProvider("memory", "test")).toBeInstanceOf(MemorySmsProvider);
    expect(() => createSmsProvider("console", "test")).toThrow();
    expect(() => createSmsProvider("console", "production")).toThrow();
    expect(() => createSmsProvider("memory", "development")).toThrow();
    expect(() => createSmsProvider("memory", "production")).toThrow();
  });
});
