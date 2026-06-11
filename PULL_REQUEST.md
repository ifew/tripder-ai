# Implement Tripder (TRIP-26Q2-FEA-01) — all 18 backend units + Nuxt frontend

## Summary

Implements the approved specification package end-to-end: an adventure-travel trip management & booking platform with member, organizer, and admin experiences. Built work-unit by work-unit following `implementation-plan.md`, in four committed-and-verified iterations.

- **Backend** — `apps/api`: Express + TypeScript, layered (`routes → controllers (Zod) → services → Prisma → infra`), PostgreSQL via Prisma (29 tables). All 18 work units (U1–U18).
- **Frontend** — `apps/web`: Nuxt 3 (Vue 3), server-driven state, role-based route guards. Public site + member/organizer/admin portals.
- **Design + open-decision resolutions (D1–D6)**: `docs/superpowers/specs/2026-06-11-tripder-implementation-design.md`.

## What's included

**Backend (U1–U18)**

- **U1 Auth** — email register/login, Google/Facebook with explicit account-linking (no auto-merge), forgot/reset, refresh + logout, RBAC + ownership guards, profile.
- **U2–U4** — organizer onboarding + admin approval; secure file upload/serving (extension/MIME/size allowlist, server-renamed, HMAC signed URLs, path-traversal guard, download audit); public trip browse/detail.
- **U5–U8** — bank/PromptPay payout (+ on-the-fly QR); trip CRUD + open/close; no-package rule; cost/price calculation.
- **U9–U12** — booking (consent + encrypted traveler snapshot, age/required-field validation); payment proof → **row-locked seat-safe auto-approve/reject**; refund tracking + internal remarks; notification center + email dispatcher with 3× retry.
- **U13–U18** — reports + admin organizer-performance aggregation; content moderation (D4 status model); AES-256-GCM field encryption + masking; audit hooks + viewer; `node-cron` scheduler (auto-close, idempotent reminders, 90-day retention); startup readiness checks + seed harness.

**Frontend (Nuxt)**

- Public: home, trip search/filter, trip detail.
- Auth: login, register (PDPA consent), forgot/reset password.
- Member: dashboard, profile, my bookings, booking detail + payment proof upload + PromptPay QR, notifications, organizer upgrade request, booking flow.
- Organizer: dashboard (revenue/profit), trips + open/close, create trip, booking management (verify/reject), cost & price, payout.
- Admin: dashboard (organizer performance), organizer-request queue + approve/reject.

## Key technical decisions (open items D1–D6)

Resolved with documented defaults (no human Tech Lead in the loop) — **please review before production**:

- **D1 sessions** — refresh tokens stored hashed in `user_sessions`, multi-session, revoke on logout/reset.
- **D2 signed URLs** — sensitive files served only via backend with HMAC-SHA256 signature + expiry; ownership/role re-checked.
- **D3 no-package trips** — the approved schema has no trip-level price column, so a booking requires an active package as the price source; trips may still *open* without packages. `trip_package_id` kept nullable for forward-compat.
- **D4 moderation** — `content_reports` extended with status enum (`pending/reviewing/resolved_no_violation/resolved_violation`) + `decision_reason`.
- **D5 encrypted fields** — AES-256-GCM for `medical_condition`, `national_id`, bank account number, `promptpay_value`; masked on display.
- **D6 retention** — 90-day soft-delete (admin-confirmed hard delete) for sensitive files + health data; permanent purge for notifications/email logs.

## Testing

- **62 unit tests pass** — validators, crypto, masking, JWT, account-linking, booking state machine + rules, cost/report formulas, signed URLs, scheduler.
- Backend **typecheck + production build clean**; Nuxt **build clean**.
- **Integration tests (Supertest) are written but gated** behind `TRIPDER_DB_TESTS=1` + a migrated Postgres. They were **not executed in CI/dev here** (no Postgres/Docker available in the build environment). Migrations validated offline (`prisma validate` + generated DDL for all 29 tables).

```bash
npm test -w apps/api                       # unit tests
TRIPDER_DB_TESTS=1 npm test -w apps/api     # + integration (needs Postgres)
npm run typecheck -w apps/api && npm run build -w apps/api && npm run build -w apps/web
```

## How to run

```bash
npm install
docker compose up -d
cp apps/api/.env.example apps/api/.env
npm run prisma:deploy -w apps/api && npm run seed -w apps/api
npm run dev -w apps/api
NUXT_PUBLIC_API_BASE=http://localhost:3001/api npm run dev -w apps/web
```

Seed accounts (password `Str0ng!Pass`): `admin@tripder.com`, `organizer@tripder.com`, `traveler@tripder.com`.

## Not in this PR / follow-ups

- Run migrations + integration tests against a real Postgres (CI service or local Docker).
- Review and confirm the D1–D6 default decisions for production.
- Secondary frontend screens whose APIs already exist: dedicated trip-edit, traveler-detail-remarks, admin content-moderation UI, standalone reports pages.
- Out of scope per spec (phase 1): malware scanning, queue/event bus, envelope encryption, external BI, CSP enforcement.

## Spec fidelity

Every endpoint, table, and page matches the approved artifacts under `TRIP-26Q2-FEA-01-production/`. Additive endpoints (`/auth/refresh`, `/auth/logout`, admin moderation/audit viewers) are noted in code comments as additions required by the DLR but not enumerated in the API contract.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
