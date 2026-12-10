import { randomUUID } from "node:crypto";
import type { SmsMessage, SmsProvider, SmsSendResult } from "../sms-provider.interface";

export interface RecordedSmsMessage extends SmsMessage {
  providerMessageId: string;
}

export class MemorySmsProvider implements SmsProvider {
  readonly sent: RecordedSmsMessage[] = [];

  async send(input: SmsMessage): Promise<SmsSendResult> {
    const providerMessageId = `memory-${randomUUID()}`;
    this.sent.push({ ...input, providerMessageId });
    return { providerMessageId };
  }

  clear(): void {
    this.sent.length = 0;
  }
}
