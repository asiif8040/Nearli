"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Plus, Trash2, ImagePlus } from "lucide-react";

interface MemoryEntry {
  id: string;
  title: string;
  note: string;
  date: string;
  imageUrl?: string;
}

const STORAGE_KEY = "nearli_scrapbook_v1";

const STARTER_ENTRIES: MemoryEntry[] = [
  {
    id: "starter-1",
    title: "Late night tea call",
    note: "We talked until both of our mugs went cold and laughed about the airport story again.",
    date: "Sample keepsake",
  },
];

export function ScrapbookTool() {
  const [entries, setEntries] = useState<MemoryEntry[]>([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setEntries(JSON.parse(raw));
      } else {
        setEntries(STARTER_ENTRIES);
      }
    } catch {
      setEntries(STARTER_ENTRIES);
    }
    setLoaded(true);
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
    if (file.size > 1_500_000) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !note.trim()) return;
    const next: MemoryEntry = {
      id: `${Date.now()}`,
      title: title.trim() || "Little moment",
      note: note.trim(),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      imageUrl,
    };
    setEntries((prev) => [next, ...prev]);
    setTitle("");
    setNote("");
    setImageUrl(undefined);
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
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
        <p className="text-[11px] text-muted">
          Saved locally in this browser (no cloud upload required).
        </p>
      </div>

      <form onSubmit={addEntry} className="rounded-2xl border border-border-warm bg-ivory/70 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Memory title (e.g., Sunday pasta night)"
            className="rounded-xl border border-border-warm bg-white px-3.5 py-2.5 text-sm text-plum placeholder:text-muted/65 focus:outline-none focus:border-plum"
          />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-plum/25 bg-white px-3.5 py-2.5 text-xs font-semibold text-plum hover:bg-blush/35">
            <ImagePlus className="h-4 w-4 text-coral-deep" />
            <span>{imageUrl ? "Photo attached ✓" : "Attach photo (max 1.5MB)"}</span>
            <input type="file" accept="image/*" onChange={onFileChange} className="sr-only" />
          </label>
        </div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="Write a caption, quote, or feeling you want to remember..."
          className="w-full rounded-xl border border-border-warm bg-white px-3.5 py-2.5 text-sm text-plum placeholder:text-muted/65 focus:outline-none focus:border-plum"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-plum px-5 py-2 text-xs font-semibold text-ivory hover:bg-midnight"
        >
          <Plus className="h-3.5 w-3.5" />
          Add to Scrapbook
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col rounded-2xl border border-border-warm bg-ivory/45 p-4 space-y-3"
          >
            {entry.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={entry.imageUrl}
                alt={entry.title}
                className="h-40 w-full rounded-xl object-cover border border-border-warm"
              />
            )}
            <div className="flex-1 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-plum">
                  {entry.title}
                </h3>
                <button
                  type="button"
                  aria-label="Delete memory"
                  onClick={() => removeEntry(entry.id)}
                  className="text-muted/70 hover:text-coral-deep p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs leading-relaxed text-muted">{entry.note}</p>
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-plum/60">
              {entry.date}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
