# Tripder API

Express + TypeScript backend for Tripder (TRIP-26Q2-FEA-01). Layered architecture:
`routes → controllers (Zod) → services → Prisma → infra`.

## Setup

```bash
npm install                       # from repo root (workspaces)
cp apps/api/.env.example apps/api/.env
docker compose up -d              # local Postgres (from repo root)
npm run prisma:deploy -w apps/api # apply migrations
npm run seed -w apps/api          # dev fixtures (added in later units)
npm run dev -w apps/api           # start API on :3001
```

## Testing

```bash
npm test -w apps/api              # pure-logic unit tests (no DB needed)
TRIPDER_DB_TESTS=1 npm test -w apps/api   # + integration tests (needs migrated Postgres)
npm run typecheck -w apps/api
```

Pure-logic suites (validators, crypto, masking, tokens, state machines, report
formulas) run anywhere. Integration suites use Supertest against the real app and
self-skip unless `TRIPDER_DB_TESTS=1` and a migrated Postgres are present.

## Conventions

- Error envelope: `{ code, message, details, trace_id }` on every response.
- AuthN: JWT access (4h) + refresh (14d, hashed in `user_sessions`, revocable).
- AuthZ: RBAC (`guest/traveler/organizer/admin`) + service-layer ownership checks.
- Sensitive fields encrypted with AES-256-GCM (`lib/crypto`); masked on display (`lib/mask`).
- All times computed/displayed in ICT (UTC+7).

Build units map to `implementation-plan.md` (U1–U18).
