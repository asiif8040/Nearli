import { apiFetch, uploadMediaToCloudinary } from "@/lib/apiClient";
import {
  dispatchLoveMeterRefreshIfEligible,
  getRoomRewardContext,
} from "@/lib/roomRewardContext";

export interface SavedArtwork {
  id: string;
  title: string;
  mode: string;
  creator: string;
  createdAt: string;
  dataUrl: string;
  pageId?: string;
}

export const GALLERY_KEY = "nearli_art_gallery_v1";
export const PBN_UNLOCK_KEY = "nearli_pbn_unlocked_v1";
export const SCRAPBOOK_KEY = "nearli_scrapbook_v1";

export function loadGallery(): SavedArtwork[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GALLERY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveArtworkToGallery(item: Omit<SavedArtwork, "id" | "createdAt">): SavedArtwork {
  const entry: SavedArtwork = {
    ...item,
    id: `art-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  const current = loadGallery();
  const next = [entry, ...current].slice(0, 36);
  try {
    localStorage.setItem(GALLERY_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }

  // Persist asynchronously to Express + Cloudinary + MongoDB
  void (async () => {
    try {
      let fileIds: string[] = [];
      let cloudUrl: string | undefined;
      if (item.dataUrl && item.dataUrl.startsWith("data:")) {
        const up = await uploadMediaToCloudinary(item.dataUrl, "memories");
        if (up) {
          fileIds = [up.fileId];
          cloudUrl = up.secureUrl;
        }
      }
      const roomCtx = getRoomRewardContext();
      const res = await apiFetch("/api/memories", {
        method: "POST",
        body: JSON.stringify({
          type: "artwork",
          title: item.title,
          note: `Created in ${item.mode} by ${item.creator}.`,
          meta: {
            mode: item.mode,
            creator: item.creator,
            pageId: item.pageId,
            ...(cloudUrl ? { imageUrl: cloudUrl } : {}),
          },
          fileIds,
          ...(roomCtx || {}),
        }),
      });
      dispatchLoveMeterRefreshIfEligible(res, roomCtx);
    } catch {
      // non-fatal
    }
  })();

  return entry;
}

export function deleteArtworkFromGallery(id: string): SavedArtwork[] {
  const next = loadGallery().filter((item) => item.id !== id);
  try {
    localStorage.setItem(GALLERY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  if (/^[a-f0-9]{24}$/i.test(id)) {
    void apiFetch(`/api/memories/${encodeURIComponent(id)}`, { method: "DELETE" }).catch(
      () => {}
    );
  }
  return next;
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export function saveArtworkToMemories(art: SavedArtwork): boolean {
  try {
    const raw = localStorage.getItem(SCRAPBOOK_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const entry = {
      id: `mem-${Date.now()}`,
      title: art.title,
      note: `Created in ${art.mode} by ${art.creator}.`,
      date: new Date().toISOString().slice(0, 10),
      tag: "Art Studio",
    };
    const next = Array.isArray(list) ? [entry, ...list] : [entry];
    localStorage.setItem(SCRAPBOOK_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }

  void (async () => {
    try {
      let fileIds: string[] = [];
      let cloudUrl: string | undefined;
      if (art.dataUrl && art.dataUrl.startsWith("data:")) {
        const up = await uploadMediaToCloudinary(art.dataUrl, "memories");
        if (up) {
          fileIds = [up.fileId];
          cloudUrl = up.secureUrl;
        }
      }
      const roomCtx = getRoomRewardContext();
      const res = await apiFetch("/api/memories", {
        method: "POST",
        body: JSON.stringify({
          type: "scrapbook",
          title: art.title,
          note: `Created in ${art.mode} by ${art.creator}.`,
          tags: ["Art Studio"],
          meta: {
            date: new Date().toISOString().slice(0, 10),
            ...(cloudUrl ? { imageUrl: cloudUrl } : {}),
          },
          fileIds,
          ...(roomCtx || {}),
        }),
      });
      dispatchLoveMeterRefreshIfEligible(res, roomCtx);
    } catch {
      // non-fatal
    }
  })();

  return true;
}

export async function svgElementToPngDataUrl(
  svgEl: SVGSVGElement,
  width = 1200,
  height = 840,
  background = "#FFFDF9"
): Promise<string> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  const serialized = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas context unavailable"));
        return;
      }
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
