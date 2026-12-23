"use client";

const PRODUCTION_API_URL = "https://nearli-backend.onrender.com";
const LOCAL_API_URL = "http://localhost:4000";

function resolveApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const isLocalConfigured =
    Boolean(configured) && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(configured!);

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const isLocalBrowser = host === "localhost" || host === "127.0.0.1";
    if (!isLocalBrowser) {
      if (configured && !isLocalConfigured) {
        return configured.replace(/\/+$/, "");
      }
      return PRODUCTION_API_URL;
    }
    return configured ? configured.replace(/\/+$/, "") : LOCAL_API_URL;
  }

  if (configured && !(process.env.NODE_ENV === "production" && isLocalConfigured)) {
    return configured.replace(/\/+$/, "");
  }
  return process.env.NODE_ENV === "production" ? PRODUCTION_API_URL : LOCAL_API_URL;
}

export const API_BASE_URL = resolveApiBaseUrl();

const CLIENT_ID_KEY = "nearli_client_id_v1";

export function getNearliClientId(): string {
  if (typeof window === "undefined") return "";
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY) || "";
    if (!id || !/^[a-zA-Z0-9_-]{8,80}$/.test(id)) {
      const rand =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `nearli-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      id = rand;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const clientId = getNearliClientId();
  if (clientId && !headers.has("X-Nearli-Client-Id")) {
    headers.set("X-Nearli-Client-Id", clientId);
  }

  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}

export function createRequestId(): string {
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export async function parseApiJson<T = Record<string, unknown>>(
  res: Response
): Promise<{ data: T | null; rawText: string }> {
  const rawText = await res.text().catch(() => "");
  if (!rawText) return { data: null, rawText: "" };
  try {
    return { data: JSON.parse(rawText) as T, rawText };
  } catch {
    return { data: null, rawText };
  }
}

export function describeApiError(
  status: number,
  serverMessage?: string,
  requestId?: string
): string {
  const suffix = requestId ? ` (${requestId})` : "";
  if (serverMessage) return serverMessage;
  if (status === 400) return `Invalid room details. Please check your input.${suffix}`;
  if (status === 401) return `Authentication required to continue.${suffix}`;
  if (status === 403) return `Request blocked by security or origin policy.${suffix}`;
  if (status === 404) return `Room endpoint not found on the server.${suffix}`;
  if (status === 409) return `A room conflict occurred. Please try again.${suffix}`;
  if (status === 429) return `Too many requests. Please wait a moment and try again.${suffix}`;
  if (status === 502 || status === 503 || status === 504) {
    return `The server is waking up. Please wait a few seconds and try again.${suffix}`;
  }
  if (status >= 500) return `Server error while creating your room. Please try again.${suffix}`;
  return `Unexpected response (${status}). Please try again.${suffix}`;
}

export function apiBeacon(path: string, payload: unknown): boolean {
  if (typeof navigator === "undefined" || typeof navigator.sendBeacon !== "function") {
    return false;
  }
  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  return navigator.sendBeacon(apiUrl(path), blob);
}

export async function uploadMediaToCloudinary(
  fileOrDataUrl: File | string,
  folderKind: "users" | "rooms" | "memories" = "memories"
): Promise<{ fileId: string; secureUrl: string; thumbnailUrl?: string } | null> {
  try {
    const signRes = await apiFetch("/api/media/sign", {
      method: "POST",
      body: JSON.stringify({
        folderKind,
        resourceType: "image",
        bytes: typeof fileOrDataUrl === "string" ? undefined : fileOrDataUrl.size,
      }),
    });
    if (!signRes.ok) return null;
    const sign = (await signRes.json()) as {
      cloudName: string;
      apiKey: string;
      timestamp: number;
      signature: string;
      folder: string;
      resourceType: string;
    };

    const form = new FormData();
    form.append("file", fileOrDataUrl);
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("signature", sign.signature);
    form.append("folder", sign.folder);

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(sign.cloudName)}/${sign.resourceType}/upload`,
      { method: "POST", body: form }
    );
    if (!cloudRes.ok) return null;
    const cloud = (await cloudRes.json()) as {
      public_id: string;
      secure_url: string;
      resource_type: "image" | "video" | "raw";
      format: string;
      bytes: number;
      width?: number;
      height?: number;
    };

    const regRes = await apiFetch("/api/media/files", {
      method: "POST",
      body: JSON.stringify({
        publicId: cloud.public_id,
        secureUrl: cloud.secure_url,
        resourceType: cloud.resource_type || "image",
        format: cloud.format || "png",
        bytes: cloud.bytes || 1,
        width: cloud.width,
        height: cloud.height,
        folder: sign.folder,
      }),
    });
    if (!regRes.ok) return null;
    const reg = (await regRes.json()) as {
      file: { _id: string; secureUrl: string; thumbnailUrl?: string };
    };
    return {
      fileId: reg.file._id,
      secureUrl: reg.file.secureUrl,
      thumbnailUrl: reg.file.thumbnailUrl,
    };
  } catch {
    return null;
  }
}
