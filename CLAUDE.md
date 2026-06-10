# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

This repo holds **both** the approved requirement/specification package (under `TRIP-26Q2-FEA-01-production/`) **and** the implementation built from it (under `apps/`). The spec package was produced by an AI "requirement center" pipeline; the implementation follows it work-unit by work-unit.

### Implementation (`apps/`)

- `apps/api` — Express + TypeScript backend, layered (`routes → controllers (Zod) → services → Prisma → infra`). All 18 work units (U1–U18) implemented. Prisma/PostgreSQL schema in `apps/api/prisma`. Pure-logic Vitest suites run anywhere; integration suites are gated behind `TRIPDER_DB_TESTS=1` + a migrated Postgres. See `apps/api/README.md`.
- `apps/web` — Nuxt 3 (Vue 3) frontend: public site, auth, member/organizer/admin portals. Server-driven state; bearer token in localStorage. See `apps/web/README.md`.
- Implementation design + open-decision resolutions (D1–D6): `docs/superpowers/specs/2026-06-11-tripder-implementation-design.md`.

Common commands (from repo root): `npm install`, `npm test -w apps/api`, `npm run typecheck -w apps/api`, `npm run dev -w apps/api`, `npm run dev -w apps/web`, `docker compose up -d` (local Postgres), `npm run prisma:deploy -w apps/api`, `npm run seed -w apps/api`.

### Specification package

The spec is **not application code** — it is an approved requirement/specification package produced by an AI "requirement center" pipeline and promoted to production. It is the source of truth the implementation must match.

The change is **TRIP-26Q2-FEA-01 "Tripder"** — an adventure-travel trip-management & booking platform (hiking, climbing, diving, trail running, triathlon) for small tour organizers/guides. Target stack (per the spec frontmatter): **Node + PostgreSQL**. Payments are Thai (PromptPay QR + bank transfer with proof upload). Most spec content is written in **Thai**; preserve Thai text verbatim when editing.

There are no `build`/`lint`/`test` commands — do not invent them. "Testing" here means the test *cases* defined in `test-case.md` and `user-journey.md`, which the eventual implementation must satisfy.

## Layout

Everything lives under `TRIP-26Q2-FEA-01-production/TRIP-26Q2-FEA-01/`:

- Spec documents (Markdown, each with YAML frontmatter carrying `id`, `type`, `status`).
- `review-status.yaml` — the source of truth for artifact approval state and lifecycle history (`reset` → `approved` cycles, stage promotion). The `production` stage shows `status: promoted`.
- `revision-log.md` — append-only human-readable history of every AI generation / edit.
- `artifacts/` — generated HTML deliverables:
  - `*-summary.html`, `ux-ui-demo.html` — presentation/reference views.
  - `ux-ui/manifest.json` — **the index of the UX/UI prototypes**: defines four *system areas* (`public-website`, `member-portal`, `organizer-portal`, `admin-console`), each with its pages, purpose, `accessible_by` role, `journey_order`, and the HTML file implementing it, plus a per-area `layout.html` template. Read this before touching any prototype HTML.
  - `ux-ui/<area>/` — static HTML prototypes with shared `shared.css` / `shared.js` per area.

## How the spec documents fit together

`requirement-spec.md` is the **entry point** — its "How to use this spec (AI coding agent)" section is the canonical build instruction, and §2 is the artifact manifest. The dependency flow is:

`business-request.md` (business intent, Thai) → `high-level-requirement.md` (HLR: personas, requirements R1–R9) → `impact-analysis.md` (cross-system impact) → `detail-requirement.md` (DLR: architecture, auth model, booking state machine, etc.) → the implementation-facing trio **`database-design.md`** (tables/ER), **`api-design.md`** (`/api/...` endpoints), **`design-integration.md`** (maps each UI element → API/logic/DB/service) → **`implementation-plan.md`** (build order as vertical-slice *work units*, each tagged `✅ AI-generatable` / `⚠️ human-design` / `🔒 manual`, with the Test Case IDs that verify it).

`test-case.md` (TC-01, TC-02, …) and `user-journey.md` define the verification targets that every work unit must satisfy.

## Working in this repository

- When asked to **implement Tripder**, follow `requirement-spec.md` §"How to use this spec": work unit by unit in `implementation-plan.md` dependency order; for each `✅` unit read the referenced API/DB/design-integration/test-case sections, then generate code **and** its tests against the listed TC IDs. Pause `⚠️` units until their design decision is recorded; hand-write `🔒` units. Every endpoint, table, and page must match the approved artifacts exactly.
- When asked to **edit a spec artifact**, keep the YAML frontmatter intact, preserve the document's existing heading structure (e.g. HLR R1–R9, API `### \`METHOD /api/...\`` blocks, DB `### \`table_name\`` blocks), and keep Thai content in Thai. Editing an approved artifact invalidates its approval — reflect that in `review-status.yaml` (an `action: reset` history entry) and append a line to `revision-log.md`. Cross-artifact consistency matters: a schema change in `database-design.md` likely also touches `api-design.md`, `design-integration.md`, and `detail-requirement.md`.
- `manifest.json` and `review-status.yaml` are machine-managed state — change them deliberately and keep them in sync with the files they reference, not as freehand edits.
