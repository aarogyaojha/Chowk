import { AppException } from "../../common/app-exception";
import type { SmsMessage, SmsProvider, SmsSendResult } from "../sms-provider.interface";

export class DisabledSmsProvider implements SmsProvider {
  async send(_input: SmsMessage): Promise<SmsSendResult> {
    throw new AppException("SMS_PROVIDER_UNAVAILABLE");
  }
}
