import { z } from "zod";
import { getEmailConfig } from "./emailConfig.js";

const recipientSchema = z.string().trim().email().max(160);

export interface MailjetSendInput {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailDeliveryResult {
  sent: boolean;
  delivered: boolean;
  sandboxed: boolean;
  skipped?: boolean;
  mode: "live" | "sandbox" | "unconfigured";
  messageId?: string;
  error?: string;
}

export async function sendViaMailjet(input: MailjetSendInput): Promise<EmailDeliveryResult> {
  const parsedRecipient = recipientSchema.safeParse(input.to);
  if (!parsedRecipient.success) {
    throw new Error("Invalid recipient email address.");
  }

  const cfg = getEmailConfig();
  if (!cfg.configured) {
    return {
      sent: false,
      delivered: false,
      sandboxed: false,
      skipped: true,
      mode: "unconfigured",
      error: "Mailjet email service is not configured.",
    };
  }

  const authHeader = Buffer.from(`${cfg.apiKeyPublic}:${cfg.apiKeyPrivate}`).toString("base64");
  const payload = {
    SandboxMode: cfg.sandboxMode,
    Messages: [
      {
        From: {
          Email: cfg.fromEmail,
          Name: cfg.fromName,
        },
        To: [
          {
            Email: parsedRecipient.data,
            ...(input.toName ? { Name: input.toName.slice(0, 80) } : {}),
          },
        ],
        Subject: input.subject,
        TextPart: input.text,
        HTMLPart: input.html,
      },
    ],
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  let res: Response;
  try {
    res = await fetch("https://api.mailjet.com/v3.1/send", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as {
      ErrorMessage?: string;
      Messages?: Array<{ Errors?: Array<{ ErrorMessage?: string }> }>;
    };
    const detail =
      errBody?.Messages?.[0]?.Errors?.[0]?.ErrorMessage ||
      errBody?.ErrorMessage ||
      `HTTP ${res.status}`;
    throw new Error(`Mailjet delivery failed (${res.status}): ${detail}`);
  }

  const data = (await res.json().catch(() => ({}))) as {
    Messages?: Array<{
      Status?: string;
      To?: Array<{ MessageUUID?: string; MessageID?: number }>;
      Errors?: Array<{ ErrorMessage?: string }>;
    }>;
  };

  const msg = data.Messages?.[0];
  if (msg?.Status && msg.Status !== "success") {
    const errText = msg.Errors?.[0]?.ErrorMessage || msg.Status;
    throw new Error(`Mailjet rejected message: ${errText}`);
  }

  const messageId =
    msg?.To?.[0]?.MessageUUID ||
    (msg?.To?.[0]?.MessageID ? String(msg.To[0].MessageID) : undefined);

  if (cfg.sandboxMode) {
    return {
      sent: false,
      delivered: false,
      sandboxed: true,
      mode: "sandbox",
      messageId,
    };
  }

  return {
    sent: true,
    delivered: true,
    sandboxed: false,
    mode: "live",
    messageId,
  };
}
