import { ConsoleSmsProvider } from "./drivers/console-sms.provider";
import { DisabledSmsProvider } from "./drivers/disabled-sms.provider";
import { MemorySmsProvider } from "./drivers/memory-sms.provider";
import type { SmsProvider } from "./sms-provider.interface";

export type SmsProviderName = "disabled" | "console" | "memory";

export const SMS_PROVIDER_REGISTRY: Record<SmsProviderName, () => SmsProvider> = {
  disabled: () => new DisabledSmsProvider(),
  console: () => new ConsoleSmsProvider(),
  memory: () => new MemorySmsProvider(),
};

export function createSmsProvider(name: SmsProviderName, nodeEnv: string): SmsProvider {
  if (nodeEnv === "production" && name !== "disabled") {
    throw new Error(`SMS_PROVIDER=${name} is not allowed in production`);
  }
  if (name === "console" && nodeEnv !== "development") {
    throw new Error("console SMS_PROVIDER is only allowed in development");
  }
  if (name === "memory" && nodeEnv !== "test") {
    throw new Error("memory SMS_PROVIDER is only allowed in test");
  }
  const factory = SMS_PROVIDER_REGISTRY[name];
  if (!factory) {
    throw new Error(`Unknown SMS provider: ${String(name)}`);
  }
  return factory();
}
