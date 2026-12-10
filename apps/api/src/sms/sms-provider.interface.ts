export interface SmsMessage {
  to: string;
  message: string;
}

export interface SmsSendResult {
  providerMessageId: string;
}

export interface SmsProvider {
  send(input: SmsMessage): Promise<SmsSendResult>;
}

export const SMS_PROVIDER = Symbol("SMS_PROVIDER");
