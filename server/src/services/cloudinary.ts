import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

export type MediaFolderKind = "users" | "rooms" | "memories";

export function buildSignedUploadParams(params: {
  folderKind: MediaFolderKind;
  ownerId: string;
  roomId?: string;
  resourceType?: "image" | "video";
}) {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured on the server.");
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder =
    params.folderKind === "rooms" && params.roomId
      ? `nearli/rooms/${params.roomId}`
      : params.folderKind === "memories"
        ? `nearli/memories/${params.ownerId}`
        : `nearli/users/${params.ownerId}`;

  const toSign: Record<string, string | number> = {
    folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(toSign, env.CLOUDINARY_API_SECRET);

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    signature,
    folder,
    resourceType: params.resourceType || "image",
  };
}

export function buildThumbnailUrl(publicId: string, resourceType: "image" | "video" = "image"): string {
  return cloudinary.url(publicId, {
    resource_type: resourceType,
    secure: true,
    transformation: [{ width: 480, height: 360, crop: "fill", quality: "auto", fetch_format: "auto" }],
  });
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
): Promise<void> {
  if (!isCloudinaryConfigured()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}
