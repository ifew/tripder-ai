# Tripder — Implementation Design

Date: 2026-06-11
Source spec: `TRIP-26Q2-FEA-01-production/TRIP-26Q2-FEA-01/` (approved, promoted)
Scope: Full system, all 18 work units (U1–U18).

## Stack & Layout

- **Monorepo** via npm workspaces, Node 20 LTS, TypeScript.
  - `apps/api` — Express + TypeScript backend (layered).
  - `apps/web` — Nuxt 3 (Vue 3) frontend.
  - Prisma schema + migrations under `apps/api/prisma`.
  - Existing spec package left untouched.
- **Backend layering:** `routes → controllers (Zod validation) → services (business rules + transactions) → repositories (Prisma) → infra (email/file/QR/OAuth/scheduler)`.
- **Tests:** Vitest + Supertest. Unit (services, validators, state machine, crypto, masking) + integration (controller↔service↔DB on a test Postgres). Each work unit verifies its listed Test Case IDs from `test-case.md`.
- **Infra libs:** `node-qrcode` (PromptPay QR), `nodemailer` (Taximail SMTP), `node-cron` (hourly jobs, ICT/UTC+7), `bcrypt`, `jsonwebtoken`, `zod`.

## Cross-cutting conventions

- Error envelope: `{ code, message, details, trace_id }`; `trace_id` on every request.
- AuthN: JWT access (4h) + refresh (14d). AuthZ: RBAC (`guest/traveler/organizer/admin`) + per-record ownership checks at the service layer.
- Rate limiting: 3 req/s default, enforced on auth/booking/search/sensitive-file endpoints.
- Input validation: Zod at controller; business validation at service. Sorting/filter via column allowlist.
- Output safety: escaped by default; no raw HTML from user content; sanitize rich text with strict allowlist.
- All times computed/displayed in ICT (UTC+7).

## Resolved open decisions (defaults — flagged as assumptions, no human Tech Lead in loop)

- **D1 sessions:** refresh tokens stored hashed in `user_sessions` (token_hash, user_id, device, expires_at, revoked_at). Multi-session allowed; revoke on logout and password reset.
- **D2 signed URLs:** sensitive files served only via backend endpoint; HMAC-SHA256 signature over `{file_id, exp}` using env secret; ownership/role re-checked on access.
- **D3 no-package trips:** `bookings.trip_package_id` nullable; trip-level price/requirements snapshot used when no package exists.
- **D4 moderation:** `content_reports` extended with `status` enum (`pending/reviewing/resolved_no_violation/resolved_violation`) + `decision_reason` (no reviewer assignment this phase).
- **D5 encrypted fields:** AES-256-GCM, key from env, applied to `medical_condition`, `national_id`, bank account number, `promptpay_value`. Masked on display.
- **D6 retention:** 90-day soft-delete then admin-confirmed hard delete for payment proofs & organizer docs; health data soft-delete; notifications/email logs permanently purged.

## Build order

Follow the plan's dependency graph and migration sequence:
U1 Auth → U2 Onboarding → U3 Secure file access → U4 Public browse → U5 Payout → U6 Trip CRUD → U7 No-package rule → U8 Cost/price → U9 Booking create → U10 Payment verify → U11 Refund/remarks → U12 Notifications → U13 Reports → U14 Moderation → U15 Encryption → U16 Audit → U17 Scheduler → U18 Release config.

Each unit: migrations + models → service + controller (+ infra) → tests vs its TC IDs → frontend page(s) → commit. Exact endpoints/schema reconciled against `api-design.md` and `database-design.md` per unit.
