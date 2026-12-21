import { env } from "../config/env.js";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

function parseFrom(raw: string): { name: string; email: string } {
  const match = raw.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim() || "NEARLI", email: match[2].trim() };
  }
  return { name: "NEARLI", email: raw.trim() || "no-reply@nearli.app" };
}

export async function sendTransactionalEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<{ sent: boolean; skipped?: boolean }> {
  if (!env.EMAIL_PROVIDER_API_KEY) {
    if (env.NODE_ENV === "development") {
      console.info(`[Email skipped - no EMAIL_PROVIDER_API_KEY] To: ${to} | Subject: ${subject}`);
    }
    return { sent: false, skipped: true };
  }

  const sender = parseFrom(env.EMAIL_FROM);
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": env.EMAIL_PROVIDER_API_KEY,
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Brevo email error (${res.status}): ${text}`);
  }
  return { sent: true };
}

export async function sendVerificationEmail(to: string, name: string, token: string) {
  const url = `${env.APP_URL}/verify-email?token=${encodeURIComponent(token)}`;
  return sendTransactionalEmail({
    to,
    subject: "Verify your NEARLI email",
    html: `<p>Hi ${name},</p><p>Welcome to NEARLI. Click below to verify your email:</p><p><a href="${url}">Verify Email</a></p><p>This link expires in 24 hours.</p>`,
  });
}

export async function sendWelcomeEmail(to: string, name: string) {
  return sendTransactionalEmail({
    to,
    subject: "Welcome to NEARLI — Two people. One little world.",
    html: `<p>Hi ${name},</p><p>Your NEARLI account is ready. Create a private room and invite your favourite person!</p>`,
  });
}

export async function sendPasswordResetEmail(to: string, name: string, token: string) {
  const url = `${env.APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  return sendTransactionalEmail({
    to,
    subject: "Reset your NEARLI password",
    html: `<p>Hi ${name},</p><p>Reset your password using this link (expires in 1 hour):</p><p><a href="${url}">Reset Password</a></p>`,
  });
}

export async function sendPasswordChangedEmail(to: string, name: string) {
  return sendTransactionalEmail({
    to,
    subject: "Your NEARLI password was changed",
    html: `<p>Hi ${name},</p><p>Your NEARLI password was updated. If this wasn't you, please reset your password immediately.</p>`,
  });
}

export async function sendPartnerInviteEmail(to: string, inviterName: string, inviteUrl: string) {
  return sendTransactionalEmail({
    to,
    subject: `${inviterName} invited you to a private NEARLI room`,
    html: `<p>${inviterName} created a private room for the two of you on NEARLI.</p><p><a href="${inviteUrl}">Join Private Room</a></p>`,
  });
}
