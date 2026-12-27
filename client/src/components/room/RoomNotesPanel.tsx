"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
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

function EmptyNotesIllustration() {
  return (
    <svg
      viewBox="0 0 120 76"
      className="h-16 w-28 text-[#C91670]"
      aria-hidden="true"
    >
      <rect
        x="16"
        y="16"
        width="54"
        height="42"
        rx="10"
        transform="rotate(-6 16 16)"
        fill="#FDF2F6"
        stroke="#E98AB8"
        strokeWidth="1.5"
      />
      <rect
        x="48"
        y="14"
        width="54"
        height="42"
        rx="10"
        transform="rotate(5 48 14)"
        fill="#FFFDF9"
        stroke="#D8C5B3"
        strokeWidth="1.5"
      />
      <path
        d="M60 39.5c-4.4-3.3-7.5-6-7.5-9.2a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 3.2-3.1 5.9-7.5 9.2Z"
        fill="#C91670"
      />
    </svg>
  );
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
  const prefersReducedMotion = Boolean(useReducedMotion());

  const userMessages = messages.filter((m) => m.senderId !== "system");

  return (
    <aside
      aria-label="Room notes"
      className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start flex flex-col rounded-[28px] border border-sand/90 bg-pure-white shadow-editorial overflow-hidden lg:max-h-[560px]"
    >
      {/* Header */}
      <div className="border-b border-sand/70 bg-gradient-to-r from-[#FFFDF9] to-[#FDF5F8] px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F5D5E5] bg-[#FDF2F6] text-[#C91670]">
            <MessageSquareHeart className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-medium text-espresso">
              Room Notes
            </h3>
            <p className="text-[11px] text-muted-brown">
              Shared between you two (live socket + 8s sync)
            </p>
          </div>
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
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 min-h-[220px] max-h-[340px] lg:max-h-none bg-[#FFFDF9]/50">
          {messages.map((msg) => {
            const isMine = msg.senderId === memberId;
            const isSystem = msg.senderId === "system";
            return (
              <motion.div
                key={msg.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                  isSystem
                    ? "bg-warm-ivory/80 text-muted-brown text-center italic border border-sand/60 text-[11px]"
                    : isMine
                      ? "bg-espresso text-warm-ivory ml-6 shadow-xs"
                      : "bg-[#FDF2F6] border border-[#F5D5E5] text-espresso mr-6 shadow-xs"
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
              </motion.div>
            );
          })}

          {userMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center px-4 py-6 space-y-2.5">
              <EmptyNotesIllustration />
              <p className="font-display text-base font-medium text-espresso">
                Little notes, big feelings.
              </p>
              <p className="text-xs leading-relaxed text-muted-brown max-w-[240px]">
                Leave a sweet message for your person. Every little thought deserves a place here.
              </p>
            </div>
          )}
        </div>

        {/* Inline Error */}
        {noteError && (
          <p role="alert" className="px-4 py-2 text-[11px] font-medium text-red-600 bg-red-50/70 border-t border-red-100">
            {noteError}
          </p>
        )}

        {/* Note Input */}
        <form
          onSubmit={onSendMessage}
          className="border-t border-sand/70 bg-warm-ivory/65 p-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={chatText}
            onChange={(e) => onChatTextChange(e.target.value)}
            placeholder="Write a little note..."
            aria-label="Write a room note"
            className="min-h-[42px] flex-1 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs text-espresso placeholder:text-muted-brown/75 focus:outline-none focus:border-[#C91670]"
          />
          <motion.button
            type="submit"
            disabled={sending || !chatText.trim()}
            aria-label="Send note"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#C91670] text-pure-white shadow-[0_8px_18px_-8px_rgba(201,22,112,0.75)] transition hover:bg-[#A6115B] disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </motion.button>
        </form>
      </div>
    </aside>
  );
}
