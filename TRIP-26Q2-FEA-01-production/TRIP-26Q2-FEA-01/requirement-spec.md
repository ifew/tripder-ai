---
id: TRIP-26Q2-FEA-01
type: requirement_spec
title: Requirement Spec for Implementation — Tripder
product_id: TRIP
source_change: TRIP-26Q2-FEA-01
created_at: 2026-06-02
updated_at: 2026-06-02
---

# Requirement Spec for Implementation: Tripder

> **Single entry point for the AI coding agent (Phase 7).** Implement the software strictly
> following the approved artifacts referenced below. Do NOT deviate from the approved spec.
> If anything is ambiguous or marked `_TBD_`, STOP and request clarification — never guess.

## How to use this spec (AI coding agent)

1. Read the **Build Plan** (§3, the embedded Implementation Plan). It defines the build order
   (vertical slices), what each unit implements (API / DB / page), the Test Case IDs that verify
   it, and which units are `✅ AI-generatable` vs `⚠️ human-design` / `🔒 manual`.
2. Work unit by unit, in dependency order. For each `✅` unit: read the referenced API Design,
   Database Design, Design Integration, and Test Cases (see §2), then generate the
   controller / service / model **and** its unit + integration tests, verifying against the
   listed Test Case IDs.
3. Skip / pause `⚠️` units until their named design decision is recorded; hand-write `🔒` units.
4. Honor the UX/UI Design for UI work and the Design Guideline for styling.
5. Every endpoint, table, and page you implement MUST match the approved artifacts exactly.

## 1. Change Identity

| Field | Value |
|---|---|
| Change ID | TRIP-26Q2-FEA-01 |
| Title | Tripder |
| Product | TRIP |
| Category | Feature (FEA) |
| Governance | project |
| Priority | high |
| Promoted at | 2026-06-02T10:14:18.670Z |

## 2. Artifact Manifest

All files are in this same folder (`production/changes/TRIP-26Q2-FEA-01/`).

| File | Approval | Use for implementation |
|---|---|---|
| business-request.md | approved | Business intent & scope |
| high-level-requirement.md | approved | What to build (HLR) |
| impact-analysis.md | approved | Cross-system impact |
| user-journey.md | approved | Flows → e2e/integration tests |
| test-case.md | approved | Test cases → automated tests |
| database-design.md | approved | Schema (models / migrations) |
| api-design.md | approved | Endpoints (controllers / routes) |
| detail-requirement.md | approved | Functional + non-functional detail |
| design-integration.md | approved | Element → API / logic / DB / service map |
| implementation-plan.md | approved | Build order + AI generation queue |
| artifacts/ux-ui-demo.html | approved | UX/UI reference |

## 3. Build Plan (Implementation Plan)

# Implementation Plan: Tripder

## Overview
แผนนี้ครอบคลุมการส่งมอบ Tripder เฟสแรกแบบ end-to-end ตั้งแต่สมาชิก, การอนุมัติผู้จัดทัวร์, การค้นหาและสร้างทริป, booking, payment proof, notification, reports, moderation, audit, scheduler และ deployment readiness ตามเอกสารที่อนุมัติแล้ว. การพัฒนาใช้แนวทาง AI-Native เป็นค่าเริ่มต้น โดย AI coding agent สร้าง code และ unit/integration tests ให้ในแต่ละ work unit และให้คนทำหน้าที่ตัดสินใจเฉพาะจุดที่ spec ยังเปิดไว้และ review output ตาม checkpoint. แผนนี้แบ่งเป็น 4 iterations แบบสั้นเพื่อส่งมอบตามลำดับความเสี่ยงก่อน และตั้งเป้า go-live ภายใน Q3 2026 โดยอ้างอิง target release เดิมที่ 2026-08-15. จากทั้งหมด 18 work units, 12 units เป็น `✅ AI-generatable`, 6 units ต้องมี human design decision ก่อนในจุดที่เอกสารยังเปิดไว้.

## 1. AI-Native Build Strategy
- ใช้แนวทาง thin vertical slices, ให้ AI generate backend + frontend + tests ต่อ slice, เรียงลำดับแบบ risk-first จาก auth/security/core booking ไปจนถึง reports และ operations.
- สิ่งที่ AI สร้างได้ตรงจาก approved artifacts คือ controller, service, model, migration, query, frontend page/module, validator, unit test, integration test, scheduler job, และ deployment config; สิ่งที่ยังต้องคนตัดสินใจคือ session persistence detail, signed URL policy implementation detail, default package behavior, moderation schema detail, selected field encryption scope alignment, และ retention cleanup behavior ของไฟล์ sensitive.
- Human review gates อยู่ที่ 4 มิติหลักก่อนเริ่ม implement และก่อน go-live: business logic review, architecture/integration review, performance/readiness review, และ security/compliance review.

## 2. Work Units

| Unit | What AI generates | Implements (API / DB / Page) | Tests | Human role | Human effort | Mode |
|---|---|---|---|---|---|---|
| U1 | auth core, social auth, forgot-reset, RBAC, profile, auth UI, standard logging/rate limit, seed harness | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/facebook`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/profile`, `PUT /api/profile` · `users`, `user_profiles`, `user_auth_identities`, `user_consents`, `password_reset_tokens`, `user_sessions` · `login-register`, `profile-settings`, `member-dashboard` | TC-01, TC-02, TC-03, TC-04, TC-05, TC-06, TC-39 | ตัดสินใจ session schema/revoke rule แล้ว review | 2.5h | ⚠️ human-design — `user_sessions` persistence และ revoke strategy ต้องยืนยันให้ตรง T-06 |
| U2 | organizer onboarding domain, secure document upload, admin approval APIs/UI, approval notifications | `POST /api/organizer-requests`, `GET /api/organizer-requests/me`, `GET /api/admin/organizer-requests`, `GET /api/admin/organizer-requests/{id}`, `POST /api/admin/organizer-requests/{id}/approve`, `POST /api/admin/organizer-requests/{id}/reject` · `organizer_requests`, `organizer_request_documents`, `file_assets`, `notifications`, `email_notification_logs` · `organizer-upgrade-request`, `admin-dashboard`, `organizer-approval-queue`, `organizer-approval-detail`, `notification-center` | TC-07, TC-08, TC-09, TC-10, TC-11, TC-12 | review output | 1.5h | ✅ AI-generatable |
| U3 | secure file serving, preview/download access, signed URL verification, audit hooks for sensitive document access | `GET /api/admin/organizer-requests/{id}` , `GET /api/organizer/bookings/{id}` · `file_assets`, `audit_logs` · `organizer-approval-detail`, `booking-management`, `traveler-detail-remarks` | TC-10, TC-28, TC-33 | ตัดสินใจ signed URL policy แล้ว review | 1.5h | ⚠️ human-design — signed URL secret, expiry, rotation handling ต้องยืนยันให้ตรง T-14 |
| U4 | public browse/search/detail backend + frontend, query optimization, pagination, cover image loading | `GET /api/trips`, `GET /api/trips/{id}` · `trips`, `trip_images`, `trip_packages`, `trip_booking_requirements`, `trip_policies`, `bookings` · `home`, `trip-search-listing`, `trip-detail` | TC-13, TC-14, TC-38 | review output | 1.0h | ✅ AI-generatable |
| U5 | organizer payout setup, bank account CRUD, PromptPay profile, QR generation, organizer payout UI | `GET /api/organizer/bank-accounts`, `POST /api/organizer/bank-accounts`, `PUT /api/organizer/bank-accounts/{id}`, `GET /api/organizer/promptpay-profile`, `POST /api/organizer/promptpay-profile`, `GET /api/organizer/promptpay-qr` · `bank_accounts`, `promptpay_profiles` · `bank-account-and-promptpay`, `organizer-dashboard` | TC-21, TC-22 | review output | 1.0h | ✅ AI-generatable |
| U6 | trip CRUD, trip images, package handling, booking requirements, policies, organizer trip UI, open-close logic | `POST /api/organizer/trips`, `PUT /api/organizer/trips/{id}`, `GET /api/organizer/trips`, `POST /api/organizer/trips/{id}/open`, `POST /api/organizer/trips/{id}/close` · `trips`, `trip_images`, `trip_packages`, `trip_booking_requirements`, `trip_policies`, `file_assets` · `organizer-dashboard`, `trip-list`, `trip-create-edit` | TC-15, TC-16, TC-17, TC-18 | review output | 1.5h | ✅ AI-generatable |
| U7 | trip no-package opening rule, booking linkage rule for nullable package or trip-level pricing handling | `POST /api/organizer/trips/{id}/open`, `POST /api/bookings`, `GET /api/trips/{id}` · `trips`, `trip_packages`, `bookings` · `trip-create-edit`, `trip-detail`, `booking-detail-payment` | TC-23, TC-39 | ตัดสินใจ default package behavior แล้ว review | 2.0h | ⚠️ human-design — กรณีทริปไม่มี package ต้องยืนยันพฤติกรรม `trip_package_id` ให้ตรง T-109 และ schema gap |
| U8 | cost master, trip cost items, calculation service, organizer cost UI, organizer trip report summary | `GET /api/organizer/cost-masters`, `POST /api/organizer/cost-masters`, `POST /api/organizer/trips/{id}/cost-items`, `GET /api/reports/organizer/trips` · `cost_master_items`, `trip_cost_items`, `trips`, `bookings`, `payment_records`, `trip_packages` · `cost-and-price-management` | TC-19, TC-20 | review output | 1.0h | ✅ AI-generatable |
| U9 | booking create, consent snapshot, my bookings/detail, traveler booking UI, payment instructions rendering | `POST /api/bookings`, `GET /api/bookings/me`, `GET /api/bookings/{id}` · `bookings`, `booking_traveler_details`, `booking_consents`, `trips`, `trip_packages`, `trip_booking_requirements`, `trip_policies`, `bank_accounts`, `promptpay_profiles` · `my-bookings`, `booking-detail-payment`, `member-dashboard`, `trip-detail` | TC-23, TC-24, TC-25, TC-26, TC-36, TC-39 | review output | 2.0h | ✅ AI-generatable |
| U10 | payment proof upload, payment record history, organizer booking list/detail, verify-reject workflow, auto-approval with seat-safe transaction, traveler-organizer payment notifications | `POST /api/bookings/{id}/payment-proof`, `GET /api/organizer/bookings`, `GET /api/organizer/bookings/{id}`, `POST /api/organizer/bookings/{id}/payment-verify`, `POST /api/organizer/bookings/{id}/payment-reject` · `payment_records`, `bookings`, `booking_traveler_details`, `trips`, `file_assets`, `notifications`, `email_notification_logs` · `booking-detail-payment`, `booking-management`, `traveler-detail-remarks`, `my-bookings` | TC-27, TC-28, TC-29, TC-30, TC-40 | review output | 2.0h | ✅ AI-generatable |
| U11 | booking reject, refund tracking, booking remarks, user remarks, refund-aware organizer UI | `POST /api/organizer/bookings/{id}/reject`, `POST /api/organizer/bookings/{id}/remarks`, `POST /api/organizer/travelers/{userId}/remarks`, `GET /api/reports/organizer/refunds` · `refunds`, `booking_remarks`, `user_remarks`, `bookings`, `booking_traveler_details` · `booking-management`, `traveler-detail-remarks` | TC-31, TC-32, TC-33 | review output | 1.5h | ✅ AI-generatable |
| U12 | notification domain, in-app notification center, email dispatcher via Taximail, event templates, read/unread flow | `GET /api/notifications`, `POST /api/notifications/{id}/read` · `notifications`, `email_notification_logs` · `notification-center`, `member-dashboard`, `organizer-dashboard`, `admin-dashboard` | TC-34, TC-35 | review output | 1.0h | ✅ AI-generatable |
| U13 | organizer reports and admin organizer performance report with aggregation/query services and UI | `GET /api/reports/organizer/trips`, `GET /api/reports/organizer/refunds`, `GET /api/reports/admin/organizer-performance` · `trips`, `bookings`, `payment_records`, `trip_cost_items`, `trip_packages`, `refunds`, `users` · ```` | สถานะยังไม่ได้ทดสอบ | review output | 1.5h | ✅ AI-generatable |
| U14 | content report submit, moderation queue/detail/update flow, moderation UI, status model extensions, notification linkage | `POST /api/content-reports` · `content_reports`, `notifications` · ```` | สถานะยังไม่ได้ทดสอบ | ตัดสินใจ final moderation schema/status mapping แล้ว review | 2.0h | ⚠️ human-design — `content_reports` schema ยังบางกว่าที่ moderation workflow ใช้งานจริงตาม T-45 |
| U15 | field encryption utility, masking, secure serializer/deserializer, payout and traveler sensitive field protection | `GET /api/organizer/bank-accounts`, `POST /api/organizer/bank-accounts`, `PUT /api/organizer/bank-accounts/{id}`, `POST /api/bookings`, `GET /api/bookings/{id}`, `GET /api/organizer/bookings/{id}` · `booking_traveler_details`, `bank_accounts`, `promptpay_profiles`, `file_assets` · `booking-detail-payment`, `booking-management`, `bank-account-and-promptpay` | TC-21, TC-23, TC-32, TC-33 | ยืนยัน field list ที่เข้ารหัสแล้ว review | 2.0h | ⚠️ human-design — selected encrypted fields ต้อง reconcile ระหว่าง DLR T-48 กับ latest decision |
| U16 | audit logging domain and hooks for sensitive view/download/edit/delete and approval/payment actions | `GET /api/admin/organizer-requests/{id}`, `GET /api/organizer/bookings/{id}`, `POST /api/admin/organizer-requests/{id}/approve`, `POST /api/admin/organizer-requests/{id}/reject`, `POST /api/organizer/bookings/{id}/payment-verify`, `POST /api/organizer/bookings/{id}/payment-reject`, `POST /api/organizer/bookings/{id}/reject` · `audit_logs` · ```` | TC-10, TC-29, TC-31, TC-33 | review output | 1.0h | ✅ AI-generatable |
| U17 | scheduler runner, reminder jobs, cut-off auto-close, retention cleanup jobs, dedup/idempotency, scheduler config | `POST /api/organizer/trips/{id}/close`, `GET /api/notifications` · `notifications`, `email_notification_logs`, `trips`, `bookings`, `payment_records`, `file_assets` · ```` | TC-35, TC-37 | ตัดสินใจ file retention post-expiry behavior แล้ว review | 2.0h | ⚠️ human-design — sensitive file cleanup หลังครบ 90 วันต้องยืนยัน operational behavior ให้ตรง T-53 |
| U18 | deployment config, env toggles, storage path config, SMTP/OAuth/scheduler switches, smoke-ready release package | runtime configuration for auth, file storage, SMTP, scheduler · `file_assets`, `email_notification_logs` · ```` | สถานะยังไม่ได้ทดสอบ | review output | 1.0h | ✅ AI-generatable |

## 3. Dependency Graph

```mermaid
flowchart LR
  U1[U1 Auth] --> U2[U2 Organizer onboarding]
  U1 --> U4[U4 Public browse]
  U1 --> U5[U5 Payout setup]
  U1 --> U9[U9 Booking create]
  U1 --> U12[U12 Notifications]
  U1 --> U15[U15 Encryption]
  U1 --> U16[U16 Audit]
  U2 --> U3[U3 Secure file access]
  U2 --> U12
  U3 --> U16
  U4 --> U9
  U5 --> U6[U6 Trip CRUD]
  U5 --> U9
  U6 --> U7[U7 No package rule]
  U6 --> U8[U8 Cost and price]
  U6 --> U9
  U6 --> U17[U17 Scheduler]
  U7 --> U9
  U8 --> U13[U13 Reports]
  U9 --> U10[U10 Payment verify]
  U10 --> U11[U11 Refund and remarks]
  U10 --> U16
  U10 --> U17
  U11 --> U13
  U12 --> U17
  U14[U14 Moderation] --> U12
  U15 --> U5
  U15 --> U9
  U15 --> U10
  U17 --> U18[U18 Release config]
  U12 --> U18
  U5 --> U18
```

## 4. Timeline & Milestones (PO + Manager view)

| Iteration | Goal | Units | Demoable outcome | Target |
|---|---|---|---|---|
| Iteration 1 | ปิดความเสี่ยง auth, onboarding, file security, public browse | U1, U2, U3, U4 | สมัครสมาชิกทุกช่องทาง, profile, ขออัปเกรดผู้จัด, admin อนุมัติ, public browse/detail, secure document preview | 2026-06-01 to 2026-06-14 |
| Iteration 2 | เปิด organizer supply side ให้สร้างและเปิดขายทริปได้ | U5, U6, U7, U8 | ผู้จัดเพิ่มบัญชีรับเงิน, สร้างทริป, เปิด/ปิดทริป, จัดการ package/no-package rule, คำนวณ cost/price | 2026-06-15 to 2026-06-28 |
| Iteration 3 | ส่งมอบ booking to payment to approval end-to-end | U9, U10, U11, U12 | นักท่องเที่ยวจอง, อัปโหลดสลิป, ผู้จัด verify/reject, auto-approve, refund tracking, notification center | 2026-06-29 to 2026-07-12 |
| Iteration 4 | ปิดงาน operation, reports, moderation, security hardening, scheduler, release | U13, U14, U15, U16, U17, U18 | รายงาน organizer/admin, moderation queue, encryption/masking, audit logs, reminders, auto-close, retention job, production-ready deploy package | 2026-07-13 to 2026-07-31 |
| Milestone | UAT and go-live readiness | All prior units | ผ่าน UAT, smoke test, rollback rehearsal, go-live approval | 2026-08-01 to 2026-08-15 |
| Go-live | เปิดใช้งานระบบ | Deploy ครั้งเดียวแล้วเปิดใช้งานทั้งหมดทันที | Production launch | 2026-08-15 |

```mermaid
gantt
    title Tripder AI-Native Delivery Timeline
    dateFormat  YYYY-MM-DD
    section Build
    Iteration 1 : 2026-06-01, 14d
    Iteration 2 : 2026-06-15, 14d
    Iteration 3 : 2026-06-29, 14d
    Iteration 4 : 2026-07-13, 19d
    section Validation
    UAT and readiness : 2026-08-01, 15d
    section Release
    Go-live : milestone, 2026-08-15, 0d
```

## 5. Human Checkpoints
จุดที่ต้องใช้คนมี 2 ประเภท คือ decision checkpoints และ review gates

### Design decisions
| Checkpoint | Related Unit | Decision needed | Owner | Effort |
|---|---|---|---|---|
| D1 | U1 | ยืนยัน `user_sessions` schema และกติกา one-session control / revoke | Tech Lead | 1.0h |
| D2 | U3 | ยืนยัน signed URL expiry, secret handling, verification approach | Tech Lead | 1.0h |
| D3 | U7 | ยืนยันกรณี trip ไม่มี package ว่า booking จะรองรับ `trip_package_id` แบบใดใน implementation จริง | PO + Tech Lead | 1.5h |
| D4 | U14 | ยืนยัน status model และ field ที่ต้องมีใน moderation workflow ให้ครบกับ admin flow | PO + Tech Lead | 1.5h |
| D5 | U15 | ยืนยัน selected encrypted fields ให้สอดคล้องกันทุก artifact | Security + Tech Lead | 1.5h |
| D6 | U17 | ยืนยัน post-retention behavior ของไฟล์ sensitive หลังครบ 90 วันก่อน admin confirm delete | PO + Ops + Tech Lead | 1.5h |

### Review gates
| Gate | Scope | Required reviewers | Focus | Effort |
|---|---|---|---|---|
| G1 | Before Iteration 1 start | PO, Tech Lead, Security | business logic baseline, auth, sensitive data/file access | 2.0h |
| G2 | After Iteration 2 demo | PO, Tech Lead | organizer flow, trip opening rules, pricing/cost correctness | 1.5h |
| G3 | After Iteration 3 demo | PO, Tech Lead, QA | booking-payment-approval end-to-end, state transition, notification correctness | 2.0h |
| G4 | Pre-go-live implementation review | PO, Tech Lead, Security, Ops | performance, scheduler, audit, retention, rollback, smoke readiness | 2.0h |

### Total human effort
- Design decisions: **8.0h**
- Review from work units in §2: **25.0h**
- Review gates: **7.5h**
- **Total human effort: 40.5h**

## 6. AI Generation Queue
รายการนี้คือคิว hand-off สำหรับ code-generation phase โดยเรียงตาม dependency และจะเริ่ม generate ได้เมื่อ design decisions ที่เกี่ยวข้องถูกปิดแล้ว

1. U1 — Auth core
2. U2 — Organizer onboarding
3. U4 — Public browse and detail
4. U5 — Payout setup
5. U6 — Trip CRUD
6. U8 — Cost and price
7. U9 — Booking create
8. U12 — Notifications
9. U10 — Payment verify and auto-approval
10. U11 — Refund and remarks
11. U13 — Reports
12. U16 — Audit hooks
13. U18 — Release config

### Queue waiting on human decision first
1. U3 — waits for D2
2. U7 — waits for D3
3. U14 — waits for D4
4. U15 — waits for D5
5. U17 — waits for D6
6. U1 final auth/session generation completes after D1 for `user_sessions` detail

## 7. Go-Live Readiness & Risks

| Risk / Blocker | Impact | Mitigation | Owner |
|---|---|---|---|
| `user_sessions` design not finalized | ชะลอ auth/session implementation และ security review | ปิด D1 ก่อน generate final auth slice | Tech Lead |
| no-package trip behavior not finalized | booking logic และ open-trip rule อาจไม่ตรงธุรกิจ | ปิด D3 ใน Iteration 2 ก่อน U7/U9 finalization | PO + Tech Lead |
| moderation schema ยังไม่พอ | admin moderation/report content อาจ implement ไม่ครบ workflow | ปิด D4 ก่อน Iteration 4 | PO + Tech Lead |
| encrypted field scope ขัดกันระหว่าง artifacts | เสี่ยง code-gen ผิด field และ review ไม่ผ่าน security | ใช้ D5 เป็น single approved field list | Security + Tech Lead |
| retention cleanup ของไฟล์ sensitive ยังไม่ชัด | scheduler/cleanup job อาจ go-live ไม่ได้ | ปิด D6 และทดสอบ dry-run ใน staging | Ops + Tech Lead |
| local file storage ไม่มี backup ในเฟสแรก | เสี่ยงสูญหายของเอกสาร/สลิปหาก infrastructure มีปัญหา | manager รับ risk อย่างชัดเจน, monitor disk, จำกัดสิทธิ์, readiness sign-off ก่อน go-live | Manager + Ops |
| manual payment verification เป็น bottleneck | booking ค้างและกระทบความเชื่อมั่นผู้ใช้ | ใช้ reminder jobs, dashboard queue, KPI review ใน UAT | PO + Ops |
| test coverage สำหรับ reports/moderation ยังเป็น `สถานะยังไม่ได้ทดสอบ` | UAT acceptance ไม่ครบใน non-core area | append approved test IDs ก่อน end Iteration 4 หรือ mark เป็น spec gap ตามสถานะยังไม่ได้ทดสอบ | QA + PO |

**Go / No-Go statement:** Go-live ได้ตามเป้าเมื่อ D1-D6 ถูกปิดครบ, Iteration 3 end-to-end flow ผ่าน UAT, และ pre-go-live review ผ่านทั้ง business, security, performance, และ operations readiness.

## 4. Reference Index

- [Business intent & scope](./business-request.md)
- [What to build (HLR)](./high-level-requirement.md)
- [Cross-system impact](./impact-analysis.md)
- [Flows → e2e/integration tests](./user-journey.md)
- [Test cases → automated tests](./test-case.md)
- [Schema (models / migrations)](./database-design.md)
- [Endpoints (controllers / routes)](./api-design.md)
- [Functional + non-functional detail](./detail-requirement.md)
- [Element → API / logic / DB / service map](./design-integration.md)
- [Build order + AI generation queue](./implementation-plan.md)
- [UX/UI reference](./artifacts/ux-ui-demo.html)
