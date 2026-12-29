import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import {
  envSchema,
  isInsecureSessionSecret,
  parseServerEnv,
  type ServerEnv,
} from "./envSchema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load server/.env first (for standalone backend deploys), then root .env fallback
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

export { envSchema, isInsecureSessionSecret, parseServerEnv, type ServerEnv };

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
