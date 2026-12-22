"use client";

import React, { useState } from "react";
import { BookmarkPlus, Download, Trash2, Sparkles } from "lucide-react";
import {
  deleteArtworkFromGallery,
  downloadDataUrl,
  saveArtworkToMemories,
  type SavedArtwork,
} from "./storage";

interface ArtworkGalleryProps {
  artworks: SavedArtwork[];
  onChange: (next: SavedArtwork[]) => void;
  onNotice?: (msg: string) => void;
}

export function ArtworkGallery({ artworks, onChange, onNotice }: ArtworkGalleryProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (artworks.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-sand bg-warm-ivory/60 p-10 text-center space-y-2">
        <Sparkles className="mx-auto h-6 w-6 text-[#C91670]" />
        <h3 className="font-display text-xl font-semibold text-espresso">
          Your gallery is waiting for its first masterpiece.
        </h3>
        <p className="text-sm text-muted-brown max-w-md mx-auto">
          Draw a doodle, colour a romantic page, or finish a Paint by Numbers scene, then tap Save to keep it here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {artworks.map((art) => (
        <article
          key={art.id}
          className="group rounded-2xl border border-sand bg-pure-white overflow-hidden shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col"
        >
          <div className="aspect-[16/10] bg-warm-ivory border-b border-sand/60 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={art.dataUrl}
              alt={art.title}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
          <div className="p-4 flex flex-col justify-between gap-3 flex-1">
            <div>
              <span className="inline-block rounded-full bg-[#F5D5E5]/70 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C91670]">
                {art.mode}
              </span>
              <h4 className="mt-1.5 font-display text-base font-semibold text-espresso">
                {art.title}
              </h4>
              <p className="text-[11px] text-muted-brown mt-0.5">
                {art.creator} · {new Date(art.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-sand/50">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadDataUrl(art.dataUrl, `nearli-${art.id}.png`)}
                  className="inline-flex items-center gap-1 rounded-full border border-sand px-2.5 py-1 text-[11px] font-medium text-espresso hover:border-[#C91670]"
                >
                  <Download className="h-3 w-3" /> PNG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (saveArtworkToMemories(art)) {
                      onNotice?.(`"${art.title}" added to Memories scrapbook!`);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-sand px-2.5 py-1 text-[11px] font-medium text-espresso hover:border-[#C91670]"
                >
                  <BookmarkPlus className="h-3 w-3" /> Memory
                </button>
              </div>

              {confirmDeleteId === art.id ? (
                <div className="inline-flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      onChange(deleteArtworkFromGallery(art.id));
                      setConfirmDeleteId(null);
                    }}
                    className="font-semibold text-[#C91670] hover:underline"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="text-muted-brown"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-label={`Delete ${art.title}`}
                  onClick={() => setConfirmDeleteId(art.id)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-brown hover:bg-[#F5D5E5]/60 hover:text-[#C91670]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
