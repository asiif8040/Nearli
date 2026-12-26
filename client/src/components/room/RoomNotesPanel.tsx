"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Loader2, MessageSquareHeart, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RoomNoteMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

interface RoomNotesPanelProps {
  messages: RoomNoteMessage[];
  memberId: string | null;
  chatText: string;
  sending: boolean;
  noteError: string | null;
  onChatTextChange: (value: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
}

export function RoomNotesPanel({
  messages,
  memberId,
  chatText,
  sending,
  noteError,
  onChatTextChange,
  onSendMessage,
}: RoomNotesPanelProps) {
  const [mobileOpen, setMobileOpen] = useState(true);

  return (
    <aside
      aria-label="Room notes"
      className="lg:col-span-4 flex flex-col rounded-[28px] border border-sand bg-pure-white shadow-editorial overflow-hidden lg:max-h-[620px]"
    >
      {/* Header (toggles collapse on mobile, static on desktop) */}
      <div className="border-b border-sand/70 bg-warm-ivory/75 px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-medium text-espresso">
            Room Notes
          </h3>
          <p className="text-[11px] text-muted-brown">
            Shared in this room (live socket + 8s sync)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Collapse room notes" : "Expand room notes"}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso"
        >
          {mobileOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      <div
        className={cn(
          "flex-1 flex-col min-h-0",
          mobileOpen ? "flex" : "hidden lg:flex"
        )}
      >
        {/* Note History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 min-h-[200px] max-h-[360px] lg:max-h-none">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[170px] flex-col items-center justify-center text-center px-4 py-6 space-y-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F5D5E5]/60 text-[#C91670]">
                <MessageSquareHeart className="h-5 w-5" />
              </span>
              <p className="font-display text-base font-medium text-espresso">
                No notes yet
              </p>
              <p className="text-xs leading-relaxed text-muted-brown max-w-[230px]">
                Leave a sweet note, an inside joke, or what you want to play next.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === memberId;
              const isSystem = msg.senderId === "system";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                    isSystem
                      ? "bg-warm-ivory text-muted-brown text-center italic border border-sand/60"
                      : isMine
                        ? "bg-espresso text-warm-ivory ml-6"
                        : "bg-[#F5D5E5]/55 text-espresso mr-6"
                  )}
                >
                  {!isSystem && (
                    <p
                      className={cn(
                        "text-[10px] font-semibold mb-0.5",
                        isMine ? "text-[#F5D5E5]" : "text-[#C91670]"
                      )}
                    >
                      {msg.senderName}
                    </p>
                  )}
                  <p className="break-words">{msg.text}</p>
                </div>
              );
            })
          )}
        </div>

        {/* Inline Error */}
        {noteError && (
          <p role="alert" className="px-4 pb-2 text-[11px] font-medium text-red-600">
            {noteError}
          </p>
        )}

        {/* Note Input */}
        <form
          onSubmit={onSendMessage}
          className="border-t border-sand/70 bg-warm-ivory/60 p-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={chatText}
            onChange={(e) => onChatTextChange(e.target.value)}
            placeholder="Write a note for your person..."
            aria-label="Write a room note"
            className="min-h-[42px] flex-1 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs text-espresso placeholder:text-muted-brown/75 focus:outline-none focus:border-[#C91670]"
          />
          <button
            type="submit"
            disabled={sending || !chatText.trim()}
            aria-label="Send note"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#C91670] text-pure-white transition hover:bg-[#A6115B] disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>
      </div>
    </aside>
  );
}
