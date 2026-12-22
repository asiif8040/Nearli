"use client";

const PRODUCTION_API_URL = "https://nearli-backend.onrender.com";
const LOCAL_API_URL = "http://localhost:4000";

function resolveApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") {
      return PRODUCTION_API_URL;
    }
    return LOCAL_API_URL;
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
