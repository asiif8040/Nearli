# NEARLI

> **Feel closer, wherever life takes you.**  
> Two people. One quiet digital space to play, talk, and keep moments close.

## Monorepo Structure

```text
Nearli/
├── client/   # Next.js 15 Frontend (React 19, TypeScript, Tailwind CSS v4, Framer Motion, Socket.IO client)
└── server/   # Express + TypeScript Primary Backend (Mongoose, MongoDB Atlas, Socket.IO, Cloudinary, TURN, Brevo)
```

## Architecture

```text
Browser → Next.js Frontend (client/, :3001) → Express API (server/, :4000) → MongoDB Atlas / Cloudinary

Realtime:
Browser → Express Socket.IO (server/) → WebRTC signaling → Google STUN / Cloudflare TURN
```

## Local Development

1. **Backend (`server/` on port `4000`):**
   ```bash
   cd server
   npm install
   npm run build
   npm run start
   ```
2. **Frontend (`client/` on port `3001`):**
   ```bash
   cd client
   npm install
   npm run dev -- -p 3001
   ```

## Environment Variables

See `.env.example` for the full list:
- **`client/.env`:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_HERO_VIDEO_URL`
- **`server/.env`:** `PORT`, `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`, `APP_URL`, `API_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `TURN_KEY_ID`, `TURN_KEY_API_TOKEN`, `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM`
