import { z } from "zod";
import { env } from "../../config/env.js";

const emailSchema = z.string().trim().email();

export interface EmailConfig {
  provider: "mailjet" | "disabled";
  apiKeyPublic: string;
  apiKeyPrivate: string;
  fromEmail: string;
  fromName: string;
  sandboxMode: boolean;
  configured: boolean;
}

export function getEmailConfig(): EmailConfig {
  const rawFrom = env.EMAIL_FROM.trim();
  const parsedFrom = emailSchema.safeParse(rawFrom);
  const fromEmail = parsedFrom.success ? parsedFrom.data : "";
  const apiKeyPublic = env.MJ_APIKEY_PUBLIC.trim();
  const apiKeyPrivate = env.MJ_APIKEY_PRIVATE.trim();

  const configured =
    env.EMAIL_PROVIDER === "mailjet" &&
    Boolean(apiKeyPublic) &&
    Boolean(apiKeyPrivate) &&
    Boolean(fromEmail);

  return {
    provider: env.EMAIL_PROVIDER,
    apiKeyPublic,
    apiKeyPrivate,
    fromEmail,
    fromName: env.EMAIL_FROM_NAME.trim() || "NEARLI",
    sandboxMode: env.MAILJET_SANDBOX_MODE,
    configured,
  };
}

export function isEmailConfigured(): boolean {
  return getEmailConfig().configured;
}
