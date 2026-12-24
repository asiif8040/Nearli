# NEARLI Automated Testing Guide

NEARLI uses an independent test setup for `server/` (Express + Mongoose + Socket.IO) and `client/` (Next.js 15 + React 19) so no automated test ever touches the production MongoDB Atlas database, Cloudinary account, or Cloudflare TURN credentials.

---

## Testing Stack

### Backend (`server/`)
- **Vitest** (`vitest`, `@vitest/coverage-v8`) — Unit & integration test runner with V8 coverage
- **Supertest** (`supertest`) — Express HTTP API assertions
- **MongoDB Memory Server** (`mongodb-memory-server`) — Isolated ephemeral in-memory MongoDB per test suite
- **Socket.IO Client** (`socket.io-client`) — Realtime WebSocket authentication and event-relay tests

### Frontend (`client/`)
- **Vitest + React Testing Library + jsdom** — Frontend unit & API-client tests
- **Playwright** (`@playwright/test`) — Real Chromium end-to-end tests against a local Next.js server (`:3005`) and isolated test backend (`:4005`)

---

## Installation

```bash
cd server && npm install
cd ../client && npm install && npx playwright install chromium
```

---

## Running Tests

### Backend (`server/`)
```bash
cd server
npm run typecheck       # TypeScript validation
npm run test            # Run all engine, API, and Socket.IO tests
npm run test:watch      # Watch mode during development
npm run test:coverage   # Run tests with V8 coverage report
```

### Frontend Unit Tests (`client/`)
```bash
cd client
npm run typecheck       # TypeScript validation
npm run test            # Run Vitest unit tests
npm run test:coverage   # Run unit tests with V8 coverage
```

### End-to-End Browser Tests (`client/`)
Playwright automatically boots an isolated `MongoMemoryServer` Express backend on `127.0.0.1:4005` and Next.js on `127.0.0.1:3005`:
```bash
cd client
npm run test:e2e        # Run headless Chromium E2E suite
npm run test:e2e:ui     # Interactive Playwright UI mode
```

---

## Database Isolation

- `server/tests/helpers/testServer.ts` and `server/tests/e2e/startTestBackend.ts` set `NODE_ENV=test` and override `MONGODB_URI` with an in-memory `MongoMemoryServer` instance before importing `server/src/index.ts`.
- Production `.env` credentials are never used or modified during automated test runs.

---

## Manual Verification Still Required

Automated tests mock or isolate external third-party media/hardware services. Perform manual checks for:
1. Live two-browser camera & microphone WebRTC media streaming (`getUserMedia` + audio/video tracks).
2. Real Cloudinary image upload from `/art-studio` and `/memories`.
3. Live Render cold-start wake-up behavior on `https://nearli-web.vercel.app/start`.

---

## Authentication, Sessions & Memories Ownership

- **Password Hashing:** Argon2id (`server/src/utils/crypto.ts`).
- **Sessions & Cookies:** Server-generated opaque 32-byte tokens stored as SHA-256 hashes in MongoDB `sessions` with 7-day expiry (`revokedAt` set on logout/password reset). Delivered via `HttpOnly` cookie `nearli_session` (`secure: true, sameSite: "none"` in production; `sameSite: "lax"` locally).
- **CSRF & CORS:** State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) verify `Origin` / `Referer` against `getAllowedOrigins()` (`APP_URL`, `https://nearli-web.vercel.app`, `http://localhost:3001`), and cookie-authenticated mutations require a trusted `Origin` or `Referer`.
- **Memories & Media Ownership:** `/api/memories` and `/api/media` enforce `requireAuth` and derive `ownerId = req.user._id` exclusively from the verified session.
- **Required Env Vars (`server/.env`):** `SESSION_SECRET`, `APP_URL`, `API_URL`, `MONGODB_URI`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (optional `EMAIL_PROVIDER_API_KEY` for email verification/reset).
- **Creating an Account:** Visit `/signup` (or `POST /api/auth/signup` with `{ email, password, name, city }`).

### Legacy Memories Migration (`X-Nearli-Client-Id` → `ownerId`)

Inspect legacy records first (dry-run, no writes):
```bash
cd server && npm run migrate:memories
```
Apply with automatic JSON backup:
```bash
cd server && npm run migrate:memories -- --apply
```
Records with a verified `userId` are migrated to `ownerId`; records with only a legacy `clientId` are isolated under `legacyOwnershipState: "unclaimed_legacy"` without being exposed to unauthenticated users.

---

## Mailjet Transactional Email Integration

NEARLI uses **Mailjet Send API v3.1** (`server/src/services/email/`) for partner room invitations, signup email verification, and password resets.

### Required Backend Environment Variables (Render / `server/.env`)
- `EMAIL_PROVIDER=mailjet`
- `MJ_APIKEY_PUBLIC=<your Mailjet API Key>`
- `MJ_APIKEY_PRIVATE=<your Mailjet Secret Key>`
- `EMAIL_FROM=<verified active Mailjet sender email>`
- `EMAIL_FROM_NAME=NEARLI`
- `MAILJET_SANDBOX_MODE=true` (for dev/CI payload validation) or `false` (live sending)

**Security rule:** Never place `MJ_APIKEY_PUBLIC` or `MJ_APIKEY_PRIVATE` in Vercel or prefix them with `NEXT_PUBLIC_`.

### Sandbox vs. Real Test Email vs. Production
1. **Sandbox Mode (`MAILJET_SANDBOX_MODE=true`):** Calls Mailjet v3.1 with `SandboxMode: true`. Mailjet validates credentials and message structure without delivering an email (`delivered: false, sandboxed: true`).
2. **Real Test Email (`MAILJET_SANDBOX_MODE=false`):** Sends real email from your active verified `EMAIL_FROM` sender to controlled test recipient inboxes (subject to Mailjet free/sender restrictions).
3. **Production Custom Domain (Future):** Production branded sending requires a custom domain verified in Mailjet with **SPF** and **DKIM** DNS records configured, updating `EMAIL_FROM` (e.g. `no-reply@yourdomain.com`), and setting `MAILJET_SANDBOX_MODE=false` in Render.
