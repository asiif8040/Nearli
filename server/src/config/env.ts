import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load server/.env first (for standalone backend deploys), then root .env fallback
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const DEV_FALLBACK_SESSION_SECRET = "nearli-dev-session-secret-change-in-prod";

const INSECURE_SECRET_MARKERS = [
  "nearli-dev-session-secret",
  "nearli-e2e-test-session-secret",
  "nearli-isolated-test-session-secret",
  "change-in-prod",
  "changeme",
  "change_me",
  "placeholder",
  "your-secret",
  "your_secret",
  "your-session-secret",
  "replace-me",
  "default-secret",
  "secret-key-here",
];

export function isInsecureSessionSecret(secret: string): boolean {
  const trimmed = secret.trim();
  if (!trimmed) return true;
  if (/^(.)\1+$/.test(trimmed)) return true;
  const lower = trimmed.toLowerCase();
  return INSECURE_SECRET_MARKERS.some((marker) => lower.includes(marker));
}

export const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().default(4000),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    MONGODB_DB: z.string().default("nearli"),
    SESSION_SECRET: z.string().optional(),
    APP_URL: z.string().default("http://localhost:3001"),
    API_URL: z.string().default("http://localhost:4000"),
    EMAIL_PROVIDER: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.enum(["mailjet", "disabled"]).default("mailjet")
    ),
    MJ_APIKEY_PUBLIC: z.string().optional().default(""),
    MJ_APIKEY_PRIVATE: z.string().optional().default(""),
    EMAIL_FROM: z.string().optional().default(""),
    EMAIL_FROM_NAME: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.string().default("NEARLI")
    ),
    MAILJET_SANDBOX_MODE: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.enum(["true", "false"]).default("true").transform((v) => v === "true")
    ),
    CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
    CLOUDINARY_API_KEY: z.string().optional().default(""),
    CLOUDINARY_API_SECRET: z.string().optional().default(""),
    TURN_KEY_ID: z.string().optional().default(""),
    TURN_KEY_API_TOKEN: z.string().optional().default(""),
    TURN_SERVER_URL: z.string().optional().default(""),
    TURN_USERNAME: z.string().optional().default(""),
    TURN_CREDENTIAL: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    const rawSecret = typeof data.SESSION_SECRET === "string" ? data.SESSION_SECRET : "";
    const trimmed = rawSecret.trim();

    if (data.NODE_ENV === "production") {
      if (!trimmed) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["SESSION_SECRET"],
          message: "SESSION_SECRET is required in production and cannot be empty.",
        });
        return;
      }
      if (trimmed.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["SESSION_SECRET"],
          message: "SESSION_SECRET must be at least 32 characters in production.",
        });
        return;
      }
      if (isInsecureSessionSecret(trimmed)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["SESSION_SECRET"],
          message: "SESSION_SECRET cannot use a development or placeholder value in production.",
        });
      }
    } else if (trimmed.length > 0 && trimmed.length < 16) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SESSION_SECRET"],
        message: "SESSION_SECRET must be at least 16 characters when set.",
      });
    }
  })
  .transform((data) => {
    const trimmed = typeof data.SESSION_SECRET === "string" ? data.SESSION_SECRET.trim() : "";
    return {
      ...data,
      SESSION_SECRET: trimmed || DEV_FALLBACK_SESSION_SECRET,
    };
  });

export type ServerEnv = z.infer<typeof envSchema>;

export function parseServerEnv(rawEnv: Record<string, string | undefined>) {
  return envSchema.safeParse(rawEnv);
}

const parsed = parseServerEnv(process.env);
if (!parsed.success) {
  console.error("Invalid backend environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export function getAllowedOrigins(): string[] {
  const origins = new Set<string>([
    env.APP_URL.replace(/\/+$/, ""),
    "https://nearli-web.vercel.app",
    "http://localhost:3001",
  ]);
  if (env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
  }
  return Array.from(origins).filter(Boolean);
}
