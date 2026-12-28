"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Plus, Trash2, ImagePlus } from "lucide-react";
import { apiFetch, uploadMediaToCloudinary } from "@/lib/apiClient";
import { useRoomSession } from "@/components/room/RoomSessionContext";
import {
  dispatchLoveMeterRefreshIfEligible,
  getRoomRewardContext,
} from "@/lib/roomRewardContext";

interface MemoryEntry {
  id: string;
  title: string;
  note: string;
  date: string;
  imageUrl?: string;
}

interface ServerMemoryDoc {
  _id: string;
  title: string;
  note?: string;
  meta?: { date?: string; imageUrl?: string };
  files?: Array<{ secureUrl?: string }>;
  createdAt?: string;
}

const STORAGE_KEY = "nearli_scrapbook_v1";
const MIGRATED_KEY = "nearli_scrapbook_migrated_v1";

const STARTER_ENTRIES: MemoryEntry[] = [
  {
    id: "starter-1",
    title: "Late night tea call",
    note: "We talked until both of our mugs went cold and laughed about the airport story again.",
    date: "Sample keepsake",
  },
];

function mapServerMemory(m: ServerMemoryDoc): MemoryEntry {
  const fileUrl = Array.isArray(m.files) && m.files[0]?.secureUrl ? m.files[0].secureUrl : undefined;
  return {
    id: m._id,
    title: m.title,
    note: m.note || "",
    date:
      m.meta?.date ||
      (m.createdAt
        ? new Date(m.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Saved"),
    imageUrl: fileUrl || m.meta?.imageUrl,
  };
}

export function ScrapbookTool() {
  const { session } = useRoomSession();
  const [entries, setEntries] = useState<MemoryEntry[]>([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      let localList: MemoryEntry[] = [];
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) localList = JSON.parse(raw);
      } catch {
        // ignore
      }

      try {
        // One-time safe migration of pre-existing localStorage entries to Express/MongoDB
        const alreadyMigrated = localStorage.getItem(MIGRATED_KEY) === "1";
        if (!alreadyMigrated && Array.isArray(localList) && localList.length > 0) {
          for (const item of localList) {
            if (item.id === "starter-1" || /^[a-f0-9]{24}$/i.test(item.id)) continue;
            let fileIds: string[] = [];
            let uploadedUrl = item.imageUrl;
            if (item.imageUrl && item.imageUrl.startsWith("data:")) {
              const up = await uploadMediaToCloudinary(item.imageUrl, "memories");
              if (up) {
                fileIds = [up.fileId];
                uploadedUrl = up.secureUrl;
              }
            }
            await apiFetch("/api/memories", {
              method: "POST",
              body: JSON.stringify({
                type: "scrapbook",
                title: item.title || "Little moment",
                note: item.note || "",
                meta: {
                  date: item.date,
                  ...(uploadedUrl && !uploadedUrl.startsWith("data:") ? { imageUrl: uploadedUrl } : {}),
                },
                fileIds,
              }),
            }).catch(() => {});
          }
          localStorage.setItem(MIGRATED_KEY, "1");
        }

        const res = await apiFetch("/api/memories?type=scrapbook", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { memories?: ServerMemoryDoc[] };
          const serverEntries = Array.isArray(data.memories)
            ? data.memories.map(mapServerMemory)
            : [];
          if (serverEntries.length > 0) {
            setEntries(serverEntries);
          } else {
            setEntries(localList.length > 0 ? localList : STARTER_ENTRIES);
          }
          setLoaded(true);
          return;
        }
      } catch {
        // Fallback to localStorage if backend unreachable
      }

      if (active) {
        setEntries(localList.length > 0 ? localList : STARTER_ENTRIES);
        setLoaded(true);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [entries, loaded]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10_000_000) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!title.trim() && !note.trim()) || saving) return;
    setSaving(true);

    const formattedDate = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const cleanTitle = title.trim() || "Little moment";
    const cleanNote = note.trim();

    try {
      let fileIds: string[] = [];
      let cloudUrl: string | undefined;
      if (selectedFile) {
        const uploaded = await uploadMediaToCloudinary(selectedFile, "memories");
        if (uploaded) {
          fileIds = [uploaded.fileId];
          cloudUrl = uploaded.secureUrl;
        }
      }

      const roomCtx = getRoomRewardContext(session);
      const res = await apiFetch("/api/memories", {
        method: "POST",
        body: JSON.stringify({
          type: "scrapbook",
          title: cleanTitle,
          note: cleanNote,
          meta: { date: formattedDate, ...(cloudUrl ? { imageUrl: cloudUrl } : {}) },
          fileIds,
          ...(roomCtx || {}),
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { memory: ServerMemoryDoc };
        setEntries((prev) => [
          mapServerMemory(data.memory),
          ...prev.filter((item) => item.id !== "starter-1"),
        ]);
        dispatchLoveMeterRefreshIfEligible(res, roomCtx);
      } else {
        const fallback: MemoryEntry = {
          id: `${Date.now()}`,
          title: cleanTitle,
          note: cleanNote,
          date: formattedDate,
          imageUrl: cloudUrl || imageUrl,
        };
        setEntries((prev) => [fallback, ...prev]);
      }
    } catch {
      const fallback: MemoryEntry = {
        id: `${Date.now()}`,
        title: cleanTitle,
        note: cleanNote,
        date: formattedDate,
        imageUrl,
      };
      setEntries((prev) => [fallback, ...prev]);
    } finally {
      setTitle("");
      setNote("");
      setImageUrl(undefined);
      setSelectedFile(null);
      setSaving(false);
    }
  };

  const removeEntry = async (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (/^[a-f0-9]{24}$/i.test(id)) {
      await apiFetch(`/api/memories/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  };

  return (
    <div id="scrapbook" className="rounded-[32px] border border-border-warm bg-white p-5 sm:p-8 shadow-editorial space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-coral-deep">
            <BookOpen className="h-3.5 w-3.5" />
            Digital Scrapbook
          </span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-plum">
            Save notes &amp; favorite snapshots
          </h2>
        </div>
        <span className="text-xs text-muted">
          Saved permanently to your memories
        </span>
      </div>

      <form onSubmit={addEntry} className="rounded-2xl border border-border-warm bg-warm-cream/60 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. First rainy call)"
            className="rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-plum placeholder:text-muted/70 focus:outline-none focus:border-plum"
          />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-plum/30 bg-white px-4 py-2.5 text-xs font-medium text-plum hover:bg-blush/35">
            <ImagePlus className="h-4 w-4" />
            <span>{imageUrl ? "Photo attached" : "Attach optional photo"}</span>
            <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />
          </label>
        </div>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Write a short memory or inside joke..."
          className="w-full rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-plum placeholder:text-muted/70 focus:outline-none focus:border-plum"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-plum px-5 py-2.5 text-xs font-semibold text-white hover:bg-plum-light cursor-pointer disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : "Save to Scrapbook"}</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((item) => (
          <div
            key={item.id}
            className="group relative flex flex-col justify-between rounded-2xl border border-border-warm bg-soft-ivory/80 p-4 shadow-xs"
          >
            <div className="space-y-2.5">
              {item.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-border-warm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-40 w-full object-cover"
                  />
                </div>
              )}
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-plum">{item.title}</h3>
                <button
                  type="button"
                  onClick={() => removeEntry(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="rounded-full p-1 text-muted hover:bg-blush hover:text-plum cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {item.note && <p className="text-xs leading-relaxed text-muted">{item.note}</p>}
            </div>
            <p className="mt-3 text-[11px] font-medium text-plum/60">{item.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
