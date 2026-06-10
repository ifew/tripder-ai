# Tripder Web (Nuxt 3)

Vue 3 / Nuxt 3 frontend for Tripder. Server-driven state; bearer token in
localStorage (per requirement); role-based route guards.

## Setup

```bash
npm install                       # repo root
NUXT_PUBLIC_API_BASE=http://localhost:3001/api npm run dev -w apps/web
```

The API must be running (see `apps/api/README.md`). Default API base is
`http://localhost:3001/api`; override with `NUXT_PUBLIC_API_BASE`.

## Structure

- `composables/useApi.ts` — fetch client (auth header, error-envelope handling, upload)
- `composables/useAuth.ts` — session state + localStorage persistence
- `middleware/{auth,organizer,admin}.ts` — route guards
- `layouts/default.vue` + `components/PortalShell.vue` — public shell + portal shell
- `pages/` — public (home, trips, trip detail), auth (login/register/forgot/reset),
  member portal, organizer portal, admin console

## Pages by area

- **Public:** home, trip search, trip detail
- **Auth:** login, register, forgot/reset password
- **Member:** dashboard, profile, bookings, booking detail + payment, notifications, organizer upgrade request, booking flow
- **Organizer:** dashboard, trips, create trip, bookings (verify/reject), cost & price, payout
- **Admin:** dashboard, organizer-request queue + detail (approve/reject)

Authed pages fetch client-side (`useAsyncData(..., { server: false })`) so the
localStorage token is available.
