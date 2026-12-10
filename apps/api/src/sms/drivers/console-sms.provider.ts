import { randomUUID } from "node:crypto";
import { Logger } from "@nestjs/common";
import type { SmsMessage, SmsProvider, SmsSendResult } from "../sms-provider.interface";

export class ConsoleSmsProvider implements SmsProvider {
  private readonly logger = new Logger(ConsoleSmsProvider.name);

  async send(input: SmsMessage): Promise<SmsSendResult> {
    const providerMessageId = `console-${randomUUID()}`;
    this.logger.log(`[DEV ONLY] SMS to ${input.to}: ${input.message}`);
    return { providerMessageId };
  }
}
