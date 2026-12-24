import { env } from "../../config/env.js";
import {
  buildPartnerInviteEmail,
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
  buildVerificationEmail,
  buildWelcomeEmail,
} from "./emailTemplates.js";
import { sendViaMailjet, type EmailDeliveryResult } from "./mailjetProvider.js";

export type { EmailDeliveryResult };
export { isEmailConfigured, getEmailConfig } from "./emailConfig.js";

export async function sendTransactionalEmail(params: {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailDeliveryResult> {
  return sendViaMailjet(params);
}

export async function sendVerificationEmail(to: string, name: string, token: string) {
  const appUrl = env.APP_URL.replace(/\/+$/, "");
  const url = `${appUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const tpl = buildVerificationEmail(name, url);
  return sendTransactionalEmail({ to, toName: name, ...tpl });
}

export async function sendWelcomeEmail(to: string, name: string) {
  const tpl = buildWelcomeEmail(name);
  return sendTransactionalEmail({ to, toName: name, ...tpl });
}

export async function sendPasswordResetEmail(to: string, name: string, token: string) {
  const appUrl = env.APP_URL.replace(/\/+$/, "");
  const url = `${appUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const tpl = buildPasswordResetEmail(name, url);
  return sendTransactionalEmail({ to, toName: name, ...tpl });
}

export async function sendPasswordChangedEmail(to: string, name: string) {
  const tpl = buildPasswordChangedEmail(name);
  return sendTransactionalEmail({ to, toName: name, ...tpl });
}

export async function sendPartnerInviteEmail(
  to: string,
  inviterName: string,
  inviteUrl: string,
  mode: "couple" | "friends" = "couple"
) {
  const tpl = buildPartnerInviteEmail(inviterName, inviteUrl, mode);
  return sendTransactionalEmail({ to, ...tpl });
}
