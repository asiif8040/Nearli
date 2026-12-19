# NEARLI

**Feel closer, wherever life takes you.**  
Two people. One little world.

NEARLI is a modern digital togetherness platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and **Lucide Icons**.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run build
npm run start
```

## Key Features Implemented

- **Dynamic Responsive Navigation & Footer** — Scroll-reactive sticky header with animated dropdown menus, active-route indicators, mobile slide-in drawer, and multi-column footer with back-to-top button.
- **Hero Mini Product Demo** — Interactive 6-scene animated walkthrough (`src/components/HeroMiniDemo.tsx`) with autoplay, play/pause, scene scrubbing, reduced-motion fallback, and an optional `videoSrc` prop ready for a recorded MP4/WebM drop-in.
- **13-Section Editorial Homepage** — Connection story with live `Intl.DateTimeFormat` city time zones, Explore categories, 10 featured games, Virtual Dates, Shared Memories, How It Works, Couple vs Friends Mode, Why NEARLI, transparent Privacy & Trust, accessible FAQ accordion, Final CTA, and Footer.
- **Explore & 8 Playable Games** — Filterable `/explore` catalog plus playable screens for:
  - Would You Rather (Couple & Friends decks, secret dual-pick reveal)
  - Truth or Dare (Warm, Playful, Deep decks)
  - Secret Word (random or custom hidden word)
  - Tic-Tac-Toe (score tracker)
  - Ludo (2-player miniature race with dice, bonus 6s & captures)
  - Dots and Boxes (3×3 box grid with chain turns)
  - Memory Challenge (4×4 matching pairs)
  - Spin the Date Wheel (animated SVG wheel, 3 moods)
- **Interactive Mini Experiences** — `/memories`, `/virtual-dates`, and `/for-friends`:
  - Question of the Day (dual-reveal)
  - Shared Drawing Canvas (colors, brush sizes, eraser, clear, PNG download)
  - Browser Photobooth (real `getUserMedia` permission handling, countdown, filters, editorial frames, PNG download)
  - Digital Scrapbook (notes + optional local image upload saved in `localStorage`)
  - Meeting Countdown & Open When Letters (`localStorage`)
- **Private Room System** — `/start`, `/room/[code]`, and API routes (`/api/rooms`, `/api/rooms/[code]`, `/api/rooms/[code]/join`, `/api/rooms/[code]/state`) with cryptographically random invite tokens, timing-safe comparison, strict 2-participant cap (HTTP 403 on 3rd visitor), 24h expiry, room chat notes, and activity selection synced every 3s.
- **SEO & Metadata** — `sitemap.ts`, `robots.ts`, Open Graph/Twitter metadata, JSON-LD, and 9 unique landing pages (`/online-games-for-couples`, `/long-distance-relationship-games`, `/virtual-date-ideas`, `/games-to-play-on-facetime`, `/online-games-for-two`, `/games-for-long-distance-friends`, `/online-photobooth-for-couples`, `/questions-for-couples`, `/long-distance-relationship-activities`).

## Production Integration Boundaries (External Services)

This starter runs completely locally with zero external API keys required. To upgrade to multi-region persistent production infrastructure:

1. **Canonical Domain**: Set `NEXT_PUBLIC_SITE_URL=https://your-domain.com`.
2. **Persistent Realtime Rooms (Supabase)**: Replace `src/lib/roomStore.ts` with Supabase Postgres + Realtime Channels using `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
3. **Peer-to-Peer Video/Audio Calls (WebRTC)**: Add a signaling channel (e.g., Supabase Broadcast) and configure STUN/TURN server credentials (`TURN_SERVER_URL`, `TURN_USERNAME`, `TURN_CREDENTIAL`).
4. **Hero Video Asset**: Pass a hosted MP4/WebM recording URL to `<HeroMiniDemo videoSrc="..." posterSrc="..." />` when ready.
