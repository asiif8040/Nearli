# NEARLI

> **Feel closer, wherever life takes you.**  
> Two people. One quiet digital space to play, talk, and keep moments close.

## Final Architecture

```text
Browser → Next.js Frontend (src/, :3001) → Express API (server/, :4000) → MongoDB Atlas / Cloudinary

Realtime:
Browser → Express Socket.IO (server/) → WebRTC signaling → Google STUN / Cloudflare TURN
```

- **Frontend (`src/`):** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Babylon.js, `socket.io-client`. Frontend-only — all API calls go through [src/lib/apiClient.ts](src/lib/apiClient.ts) (`NEXT_PUBLIC_API_URL`) and [src/lib/socketClient.ts](src/lib/socketClient.ts).
- **Primary Backend (`server/`):** Standalone Express + TypeScript + Mongoose + MongoDB Atlas + Socket.IO + Argon2id auth + Cloudinary signed uploads + Brevo transactional emails + Cloudflare TURN ephemeral ICE credentials.

---

## Express API Route Inventory

- `GET /health` — Server & MongoDB health check
- `POST /api/auth/*` — Signup, login, logout, verify email, resend verification, forgot/reset password, `/me`
- `POST /api/rooms` — Create private 2-person room
- `GET /api/rooms/:code` — Hydrate room state & touch presence
- `POST /api/rooms/:code/join` — Join room via invite token (strict 2-participant cap, reconnect safe)
- `POST /api/rooms/:code/heartbeat` — Presence updates (`online`, `reconnecting`, `offline`)
- `POST /api/rooms/:code/state` — Room notes & active activity sync
- `POST /api/rooms/:code/end` — Owner-only permanent end + invite revocation
- `GET/POST /api/rooms/:code/signal` — WebRTC signaling fallback queue
- `GET/POST /api/rooms/:code/{two-castles,ludo,tictactoe,dots,memory}` — Server-authoritative multiplayer game APIs
- `POST /api/webrtc/ice-servers` — Cloudflare TURN + Google STUN ICE server generator
- `POST /api/media/sign`, `GET/POST/DELETE /api/media/files` — Cloudinary signed uploads & asset management
- `GET/POST/PATCH/DELETE /api/memories` — Persistent scrapbook entries, countdowns, letters, and artworks

---

## Local Development

1. Copy `.env.example` to `.env` and fill in your credentials.
2. Start the Express + Socket.IO backend (port `4000`):
   ```bash
   cd server
   npm install
   npm run build
   npm run start
   ```
3. Start the Next.js frontend (port `3001`):
   ```bash
   npm install
   npm run dev -- -p 3001
   ```

## Environment Variables

See `.env.example` for the full template:
- **Frontend:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_HERO_VIDEO_URL`
- **Backend:** `PORT`, `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`, `APP_URL`, `API_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `TURN_KEY_ID`, `TURN_KEY_API_TOKEN`, `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM`
