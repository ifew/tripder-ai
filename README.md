# Tripder

Adventure-travel trip management & booking platform (hiking, climbing, diving, trail running, triathlon) for small tour organizers, guides, and travellers. Travellers browse and book trips; organizers create trips, manage bookings and payments (Thai PromptPay QR / bank transfer with proof upload); admins approve organizers and moderate content.

Change ID: **TRIP-26Q2-FEA-01**. This repo contains both the approved specification package and the implementation built from it.

---

## Summary

| | |
|---|---|
| **Backend** | Express + TypeScript, layered (`routes → controllers (Zod) → services → Prisma → infra`) |
| **Frontend** | Nuxt 3 (Vue 3), server-driven state, role-based route guards |
| **Database** | PostgreSQL (Prisma ORM, 29 tables) |
| **Auth** | JWT access (4h) + refresh (14d, hashed & revocable); bcrypt; Google/Facebook |
| **Payments** | Thai PromptPay QR (`promptpay-qr` + `qrcode`) + bank transfer with proof upload |
| **Email** | Taximail SMTP (`nodemailer`) with 3× retry |
| **Scheduler** | `node-cron`, hourly, Asia/Bangkok (ICT) |
| **Security** | AES-256-GCM field encryption, masking, HMAC signed file URLs, audit logging, rate limiting |
| **Tests** | Vitest — 62 unit tests passing; integration tests (Supertest) gated behind a live Postgres |

Repository layout:

```
apps/api                         # Express + TypeScript backend (all 18 work units)
apps/web                         # Nuxt 3 frontend (public + member/organizer/admin portals)
docs/superpowers/specs/          # Implementation design + open-decision (D1–D6) resolutions
TRIP-26Q2-FEA-01-production/     # Approved spec package (source of truth — do not edit casually)
docker-compose.yml               # Local Postgres
CLAUDE.md                        # Guidance for AI coding agents
```

---

## Development plan (as executed)

Built work-unit by work-unit following `implementation-plan.md`, in four iterations, each committed and verified (typecheck + unit tests):

| Iteration | Work units | Commit |
|---|---|---|
| Scaffold + Iteration 1 | U1 auth · U2 onboarding · U3 secure files · U4 public browse | `6766f98`, `0d8e777` |
| Iteration 2 | U5 payout · U6 trip CRUD · U7 no-package rule · U8 cost/price | `df26d4b` |
| Iteration 3 | U9 booking · U10 payment + auto-approve · U11 refund/remarks · U12 notifications | `cd2c454` |
| Iteration 4 | U13 reports · U14 moderation · U15 encryption · U16 audit · U17 scheduler · U18 release | `2677f5a` |
| Frontend | Nuxt public site, auth, all three portals | `a60b619` |

---

## Feature status

### ✅ Complete

**Backend (all 18 units — U1–U18)**

- **U1 Auth** — email register/login, Google & Facebook login with explicit account-linking (no auto-merge), forgot/reset password, refresh + logout, RBAC + ownership middleware, profile.
- **U2 Organizer onboarding** — request submit (min-doc check, one-open-request rule), admin queue/detail/approve/reject, role transitions, notifications.
- **U3 Secure files** — upload (extension/MIME/size allowlist, server-renamed), HMAC signed-URL download, path-traversal guard, download audit.
- **U4 Public browse** — trip search (filters, pagination, travel-date sort), detail with seats / cover image / booking-open rule.
- **U5 Payout** — bank-accounts CRUD (encrypted + masked), PromptPay profile, on-the-fly QR.
- **U6 Trip CRUD** — create (packages/requirements/policies/images), update w/ after-booking capacity guard, open (preconditions) / close.
- **U7 No-package rule** — trips open without packages; booking requires an active package as price source (see note below).
- **U8 Cost/price** — cost masters, trip cost items, total/per-person/profit calc.
- **U9 Booking** — create (consent + encrypted traveler snapshot, age/required-field validation), my bookings, detail w/ role-based masking, payment instructions + booking QR.
- **U10 Payment** — proof upload, organizer booking list/detail (signed proof URLs), payment verify with **row-locked seat-safe auto-approve/reject**, payment reject.
- **U11 Refund/remarks** — booking reject + refund tracking, booking/user internal remarks.
- **U12 Notifications** — in-app center (list/unread/read), email dispatcher w/ 3× retry + logs.
- **U13 Reports** — organizer trip/refund reports + admin organizer-performance aggregation.
- **U14 Moderation** — content-report submit + admin queue/detail/status (D4 status model + decision reason).
- **U15 Encryption** — AES-256-GCM for `medical_condition`, `national_id`, bank account number, `promptpay_value`; masked on display.
- **U16 Audit** — hooks on sensitive view/download/edit + approval/payment/reject; admin audit-log viewer.
- **U17 Scheduler** — auto-close by cut-off, payment & pre-trip reminders (idempotent), 90-day retention (purge logs, soft-delete sensitive files + health data).
- **U18 Release** — startup readiness checks (DB/storage/secrets), idempotent seed harness, env config.

**Frontend (Nuxt)**

- Public: home, trip search/filter, trip detail.
- Auth: login, register (PDPA consent), forgot/reset password.
- Member: dashboard, profile, my bookings, booking detail + payment proof upload + PromptPay QR, notifications, organizer upgrade request, booking flow.
- Organizer: dashboard (revenue/profit), trips + open/close, create trip, booking management (verify/reject), cost & price, payout.
- Admin: dashboard (organizer performance), organizer-request queue + approve/reject.

**Verification:** 62 unit tests pass (validators, crypto, masking, JWT, account-linking, booking state machine + rules, cost/report formulas, signed URLs, scheduler); backend typecheck + production build clean; Nuxt build clean.

### ⏳ Pending / not yet done

- **Integration tests not executed** in this environment (no Postgres/Docker available). They are written and gated behind `TRIPDER_DB_TESTS=1`; run them where Postgres exists. Migrations have been validated offline (`prisma validate` + generated DDL) but not applied to a live DB.
- **Open decisions (D1–D6)** resolved with documented defaults rather than a human Tech Lead — review before production. See the design doc. Notably **D3**: the approved schema has no trip-level price column, so a booking requires an active package (price source); trips may still *open* without packages.
- **Secondary frontend pages** not built as standalone screens (their APIs exist): dedicated trip-edit, traveler-detail-remarks, admin content-moderation UI, separate reports pages.
- **Not in scope (per spec):** malware scanning on uploads, queue/event bus, envelope encryption, external BI, CSP enforcement (phase 1).

---

## Setup

Prerequisites: Node 20+ and Docker (for local Postgres).

```bash
# 1. Install (npm workspaces)
npm install

# 2. Start Postgres
docker compose up -d

# 3. Configure the API
cp apps/api/.env.example apps/api/.env
#   edit secrets as needed; defaults work for local dev

# 4. Apply migrations + seed dev data
npm run prisma:deploy -w apps/api
npm run seed -w apps/api

# 5. Run
npm run dev -w apps/api          # API on http://localhost:3001
NUXT_PUBLIC_API_BASE=http://localhost:3001/api npm run dev -w apps/web   # Web on http://localhost:3000
```

Seed accounts (password `Str0ng!Pass`): `admin@tripder.com`, `organizer@tripder.com`, `traveler@tripder.com`.

### Tests & checks

```bash
npm test -w apps/api                       # unit tests (no DB needed)
TRIPDER_DB_TESTS=1 npm test -w apps/api     # + integration tests (needs migrated Postgres)
npm run typecheck -w apps/api
npm run build -w apps/api                   # production tsc build
npm run build -w apps/web                   # Nuxt build
```

---

## Git push & open a PR

The work lives on branch `feat/tripder-implementation`.

```bash
# Push the branch
git push -u origin feat/tripder-implementation

# Open a PR with the GitHub CLI
gh pr create \
  --base main \
  --head feat/tripder-implementation \
  --title "Implement Tripder (TRIP-26Q2-FEA-01) — all 18 backend units + Nuxt frontend" \
  --body "Implements the approved spec end-to-end. See README for feature status and the design doc in docs/superpowers/specs/ for open-decision (D1–D6) resolutions. 62 unit tests pass; integration tests gated behind a live Postgres."
```

If `gh` is not authenticated, run `gh auth login` first (or push and open the PR from the GitHub web UI). Requires a GitHub remote named `origin`.
