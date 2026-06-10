---
id: TRIP-26Q2-FEA-01
type: detail_requirement
title: Detail Requirement — Tripder
product_id: TRIP
status: draft
created_at: 2026-06-01
updated_at: 2026-06-01
---

# Detail Requirement: Tripder

## 1. Technical Approach

ระบบนี้จะพัฒนาเป็น web application แบบแยก Frontend และ Backend ชัดเจน โดยใช้:

- Frontend: Vue (Nuxt)
- Backend: Node
- Database: PostgreSQL
- File storage: Local file storage บนเครื่อง/เซิร์ฟเวอร์แอปพลิเคชัน
- Email: Taximail SMTP
- Social login: Google Login, Facebook Login
- PromptPay QR generation: `soldair/node-qrcode`
- State management ฝั่ง frontend: server-driven state เป็นหลัก

### 1.1 Architecture Overview

```mermaid
flowchart LR
    User[Traveler / Organizer / Admin] --> FE[Nuxt Frontend]
    FE --> BE[Node Backend API]
    BE --> DB[(PostgreSQL)]
    BE --> FS[(Local File Storage)]
    BE --> SMTP[Taximail SMTP]
    BE --> Google[Google OAuth]
    BE --> Facebook[Facebook OAuth]
    BE --> QR[PromptPay QR Library]
    Scheduler[Cron Jobs] --> BE
```

### 1.2 Architectural Style

ใช้แนวทาง layered architecture ภายใน Backend:

- Controller layer: รับ request/response และ validate เบื้องต้น
- Service layer: รวม business rules และ transaction logic
- Repository/Model layer: ติดต่อ PostgreSQL
- Infrastructure layer: email, file storage, QR generation, OAuth integration, scheduler

เหตุผลที่เลือก:
- เหมาะกับงาน CRUD + workflow state transition จำนวนมาก
- AI coding agent สามารถ generate code unit แยกเป็น controller/service/model/test ได้ดี
- ลด coupling ระหว่าง business rule กับ transport layer
- ง่ายต่อการทดสอบ unit/integration
- รองรับการขยาย future scope เช่น payment gateway, service fee, object storage

ไม่เลือก microservices ในเฟสนี้ เพราะ:
- โดเมนยังอยู่ใน single product
- ไม่มี queue/event bus ใน scope
- integration ภายนอกยังน้อย
- การแยก service จะเพิ่ม operational complexity เกินความจำเป็น

### 1.3 Frontend Approach

ใช้ Nuxt สำหรับ:
- รองรับ public pages ที่เหมาะกับ SEO เช่น browse/search trip, trip detail
- รองรับ member/organizer/admin portals ใน codebase เดียว
- ใช้ route-based separation ตาม role
- ใช้ server-driven data fetching เป็นหลัก เพื่อให้ business state จริงอยู่ที่ backend

ไม่เลือก client-heavy SPA state management เป็นหลัก เพราะ:
- workflow หลักขึ้นกับ backend state transition เช่น booking/payment/approval
- ลดความเสี่ยง state ไม่ตรงกันระหว่าง client กับ server
- ง่ายต่อ AI generation และ review

### 1.4 Authentication Approach

ใช้ JWT access token + JWT refresh token ตามคำตอบ discovery โดย:
- access token อายุ 4 ชั่วโมง
- refresh token อายุ 14 วัน
- client เก็บ bearer token ใน `localStorage` ตาม requirement

หมายเหตุเชิงเทคนิค:
- แม้ `localStorage` มีความเสี่ยง XSS สูงกว่า HttpOnly cookie แต่ requirement ระบุชัด ให้ใช้ตามนั้น
- จึงต้องชดเชยด้วยการเข้มงวดเรื่อง input sanitization, output escaping, dependency hygiene, และ frontend rendering safety
- refresh token ต้องเก็บฝั่ง server ในรูป hashed/token registry เพื่อรองรับ revoke และ one-session control ได้ แม้ API design ยังไม่ได้ลงลึกในจุดนี้

### 1.5 Identity & Account Linking

รองรับ:
- Email + Password
- Google Login
- Facebook Login

กรณี email ซ้ำข้าม provider:
- ระบบไม่ merge อัตโนมัติ
- ต้องมี flow ให้ผู้ใช้ยืนยันการเชื่อมบัญชีเอง

เหตุผล:
- ลดความเสี่ยง account takeover จาก provider ที่ยืนยันอีเมลไม่เท่ากัน
- ตรงกับ business decision ที่ตอบ discovery
- audit ได้ชัดกว่าการ merge อัตโนมัติ

### 1.6 Authorization Model

ใช้ RBAC + ownership checks

บทบาทหลัก:
- guest
- traveler
- organizer approved
- admin

สถานะ organizer:
- none
- pending
- approved
- rejected

กติกา:
- traveler ทุกคนเข้า member portal ได้
- organizer portal ใช้ได้เฉพาะ `role=organizer` และ `organizer_status=approved`
- admin console ใช้ได้เฉพาะ `role=admin`
- object-level authorization บังคับทุก endpoint เช่น owner ของ trip, booking, bank account, organizer request

เหตุผล:
- requirement มีข้อมูลอ่อนไหวสูง
- การพึ่ง role อย่างเดียวไม่พอ ต้องตรวจ ownership ของ record ด้วย

### 1.7 Trip & Booking Domain Design

ใช้ model แยกชัดเจน:
- Trip เป็น root entity
- TripPackage เป็น child
- Booking เป็น transactional entity
- PaymentRecord เป็น payment evidence history
- Refund เป็น post-booking financial tracking
- BookingTravelerDetails เป็น snapshot ข้อมูลผู้เดินทาง ณ เวลาจอง
- BookingConsents เป็น snapshot consent ณ เวลาจอง

เหตุผล:
- ต้อง audit ได้ว่าข้อมูลและ consent ตอนจองเป็นอะไร
- ลดผลกระทบเมื่อ user profile ถูกแก้ภายหลัง
- รองรับ future compliance review

### 1.8 Booking State Machine

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> payment_pending
    payment_pending --> payment_submitted
    payment_submitted --> payment_rejected
    payment_rejected --> payment_submitted
    payment_submitted --> paid_verified
    paid_verified --> approved
    paid_verified --> rejected
    approved --> refunding
    rejected --> refunding
    refunding --> refunded
```

หลักการ:
- การยืนยันชำระเงินกับการอนุมัติ booking เป็นคนละเรื่อง
- organizer ยืนยัน payment เอง
- system auto-approve booking เมื่อเงื่อนไขครบ
- ถ้า payment verified แต่ไม่ผ่านเงื่อนไข ให้ rejected พร้อม refund tracking

เหตุผล:
- สอดคล้องกับ business rule ที่ “ผู้จัดตรวจสอบชำระเอง” แต่ “booking อนุมัติอัตโนมัติเมื่อเงื่อนไขครบ”
- แยก concern ทำให้ testable และ traceable

### 1.9 Search Design

หน้า browse/search ใช้ PostgreSQL query ปกติ + indexes ตาม filter หลัก:
- activity_type
- destination_name
- travel_date
- status
- cutoff_at

default sort:
- `travel_date ASC` จากใกล้ไปไกล

ไม่ใช้ full-text search engine ภายนอกในเฟสแรก เพราะ:
- filter ยังมีเพียงไม่กี่มิติ
- PostgreSQL index เพียงพอ
- ลด operational complexity

### 1.10 File Handling Design

ไฟล์ที่รองรับ:
- รูปทริป
- เอกสารขอเป็น organizer
- หลักฐานการชำระเงิน

ใช้ local file storage และเก็บ metadata ใน `file_assets`

หลักการ:
- rename file ทุกไฟล์เป็น server-generated name
- ห้าม serve ไฟล์ตรงจาก public path สำหรับไฟล์ sensitive
- ไฟล์ sensitive ต้องเข้าผ่าน backend endpoint ที่ตรวจ token/role/ownership
- preview เอกสารใช้ทั้ง signed URL และตรวจสิทธิ์ผ่าน backend ตาม requirement

เหตุผล:
- requirement ระบุ local storage
- ต้องคุมสิทธิ์เอกสาร sensitive
- ลด path traversal / direct file exposure risk

### 1.11 Sensitive Data Design

ข้อมูล sensitive:
- medical_condition
- national_id
- bank account number
- promptpay_value
- organizer documents
- payment proof

แนวทางที่ใช้:
- encryption at rest ระดับ infrastructure ตาม requirement
- field สำคัญเข้ารหัสระดับ application สำหรับ field-based secrets ตาม impact analysis
- แต่ envelope encryption ยัง “ไม่ใช้ในเฟสแรก” ตามคำตอบ discovery
- ดังนั้น implementation ใช้ application-level symmetric encryption สำหรับ selected fields ที่มีความเสี่ยงสูง โดย key management เป็น `เก็บ key ใน environment variable ของแต่ละ environment`

เหตุผล:
- requirement มีทั้ง “เข้ารหัสทั้งฐานข้อมูลและไฟล์เอกสาร” และ “เข้ารหัสระดับ application สำหรับ field สำคัญ”
- แต่ยังไม่ต้องไปถึง envelope encryption เต็มรูปแบบ
- จุด key management ยังเป็น open technical control ที่ต้องให้ Tech Lead ตัดสินใจจริงก่อน production

### 1.12 Notification Design

รองรับ:
- in-app notifications
- email via Taximail SMTP

ใช้ synchronous application call เป็นหลัก และ retry email 3 ครั้งแบบหน่วงเวลาใน service layer

เหตุผล:
- requirement ระบุว่าไม่ใช้ queue/event bus ในเฟสนี้
- ปริมาณใช้งานเริ่มต้นยังไม่สูงมาก
- ลด complexity แต่ยังมี retry สำหรับ SMTP timeout/failure

ข้อจำกัด:
- งาน reminder จาก scheduler ต้องมี idempotency key หรือ dedup check ใน DB เพื่อกันส่งซ้ำ

### 1.13 Scheduler Design

แม้ Business Request เดิมระบุ _No batch job_ แต่ discovery ยืนยันว่าต้องมี scheduled tasks

jobs ที่ต้องมี:
- payment reminder to traveler
- payment proof reminder
- booking review reminder to organizer
- pre-trip reminder
- cut-off reminder
- auto close by cut-off

ความถี่:
- cron ทุก 1 ชั่วโมง
- reminder แบบล่วงหน้า 1 วัน
- ใช้เวลา ICT (UTC+7) ทั้งการคำนวณและแสดงผล

เหตุผล:
- ตรงกับ discovery answer
- ไม่มี queue จึงใช้ in-process cron / platform scheduler เรียก backend job endpoint หรือ internal job runner

### 1.14 Report Design

รายงาน organizer:
- trip bookings
- seats
- payment summary
- cost / revenue / gross profit
- refund tracking

รายงาน admin organizer performance:
- จำนวนทริปทั้งหมด
- จำนวนทริปที่เปิดรับ
- จำนวน booking ทั้งหมด
- จำนวน booking ที่อนุมัติ
- จำนวน booking ที่ยกเลิก
- ยอดชำระเงินรวม
- ยอด refund รวม
- รายได้รวม
- กำไรรวม
- อัตราการอนุมัติ booking
- อัตราการยกเลิก booking
- จำนวนผู้เดินทางรวม

เหตุผล:
- สูตรถูกยืนยันแล้วใน discovery
- ควรคำนวณจาก query/materialized aggregation ระดับ SQL view หรือ service aggregation
- ยังไม่ต้องมี external BI tool

## 2. Technical Requirements

### 2.1 Platform & Runtime Requirements

| Item | Requirement |
|------|-------------|
| Frontend | Vue (Nuxt) |
| Backend | Node |
| Database | PostgreSQL |
| Timezone standard | ICT (UTC+7) |
| API style | REST/JSON |
| File storage | Local file storage |
| Email provider | Taximail SMTP |
| Queue/Event bus | ไม่ใช้ในเฟสนี้ |

### 2.2 Compatibility Requirements

| Area | Requirement |
|------|-------------|
| Web browser | Chrome เวอร์ชันล่าสุด 2 รุ่นย้อนหลัง, Safari เวอร์ชันล่าสุด 2 รุ่นย้อนหลัง, Microsoft Edge เวอร์ชันล่าสุด 2 รุ่นย้อนหลัง, รองรับเฉพาะ mobile browser เป็นหลัก |
| Responsive support | Desktop + Mobile Web |
| API content type | `application/json`, `multipart/form-data` สำหรับ upload |
| Auth providers | Google, Facebook, Email/Password |
| Map link | Google Maps URL ที่ผู้จัดกรอกเอง |

### 2.3 Performance Targets

| Area | Target |
|------|--------|
| Trip search API | P95 response time `ไม่เกิน 1,000 ms` |
| Trip detail API | P95 response time `ไม่เกิน 1,000 ms` |
| Booking create API | P95 response time `ไม่เกิน 2 วินาที` |
| Payment proof upload API | ต้องตอบกลับสำเร็จหรือ error อย่างชัดเจนภายใน timeout มาตรฐานของ platform |
| Notification list API | Pagination required |
| Report APIs | รองรับ pagination/filter และไม่โหลดทั้ง dataset ใน request เดียว |

หมายเหตุ:
- ไม่มีตัวเลข SLA latency จากธุรกิจ จึงระบุ `ยังไม่กำหนด SLA ในเฟสนี้ ใช้เป็น internal target เท่านั้น` แทน ไม่ควรเดา
- อย่างไรก็ตาม implementation ต้องมี pagination, indexes, และ query optimization ตาม schema design

### 2.4 Availability / SLA Requirements

| Area | Requirement |
|------|-------------|
| Organizer approval SLA | ภายใน 3 วันทำการ |
| Content moderation SLA | 3-5 วัน |
| Reminder scheduler frequency | ทุก 1 ชั่วโมง |
| Reminder advance time | ล่วงหน้า 1 วัน |
| Notification/email log retention | 90 วัน |
| Payment proof / organizer documents / health data retention | 90 วัน |
| Health data cleanup method | Soft delete เท่านั้น |

### 2.5 Security & Compliance Requirements

| Area | Requirement |
|------|-------------|
| Password hashing | bcrypt |
| Password policy | ขั้นต่ำ 8 ตัวอักษร + ตัวพิมพ์ใหญ่ + ตัวพิมพ์เล็ก + ตัวเลข + อักขระพิเศษ |
| Forgot password token storage | เก็บเฉพาะ token hash |
| Access token TTL | 4 ชั่วโมง |
| Refresh token TTL | 14 วัน |
| Rate limiting | 3 ครั้งต่อวินาที |
| Sensitive data encryption | infrastructure encryption at rest + application encryption for selected fields |
| File upload protection | extension allowlist, MIME check, file size limit, rename file, no direct execute |
| Audit logs | ดูข้อมูลอ่อนไหว, ดาวน์โหลดเอกสาร, แก้ไขข้อมูลอ่อนไหว, ลบข้อมูล/เอกสาร |
| CSP | ยังไม่บังคับใช้ในเฟสแรก |

### 2.6 Business Validation Requirements

| Rule | Requirement |
|------|-------------|
| 1 booking | 1 traveler only |
| Seat reservation | ไม่กันที่นั่งจนกว่าจะ payment verified และ booking approved |
| Trip opening prerequisite | ต้องมีบัญชีธนาคารหรือ PromptPay อย่างน้อย 1 อย่าง |
| Trip package prerequisite | เปิดขายได้แม้ไม่มี package โดยใช้ราคา/เงื่อนไขระดับทริปหลัก |
| Auto-approve booking | มีที่ว่าง + payment verified + ข้อมูลครบ + ผ่านเกณฑ์อายุ/ข้อจำกัด |
| Traveler cancellation | ผู้จัดกำหนดรายทริป |
| Organizer rejection after payment | ต้องมี refund tracking |
| Organizer cancellation / trip full / trip closed after payment | refund เต็มจำนวนสำหรับโอนเงิน/ThaiQR |

### 2.7 Data Retention / Cleanup Requirements

| Data | Retention | Action after retention |
|------|-----------|------------------------|
| Payment proof | 90 วัน | ทำ soft delete ก่อน และให้แอดมินกดยืนยันลบภายหลัง |
| Organizer documents | 90 วัน | ทำ soft delete ก่อน และให้แอดมินกดยืนยันลบภายหลัง |
| Health data | 90 วัน | soft delete |
| Notifications | 90 วัน | ลบถาวร |
| Email logs | 90 วัน | ลบถาวร |

หมายเหตุ:
- สำหรับ payment proof และ organizer documents มี retention 90 วัน แต่รูปแบบ cleanup หลังครบกำหนดยังไม่ถูกระบุชัดในเชิง implementation จึงเป็น `แจ้งเตือนผู้ดูแลก่อน แล้วให้ผู้ดูแลอนุมัติการลบ`

## 3. Task Breakdown (technical work inventory)

| Task | Code unit to build | Implements (API / table) | Depends On | Mode | Human action |
|------|--------------------|--------------------------|-----------|------|--------------|
| T-01 | auth database migration + models + indexes | `users`, `user_profiles`, `user_auth_identities`, `user_consents`, `password_reset_tokens` | — | ✅ AI-generatable | review |
| T-02 | auth controller + service + validators + tests for email register/login | `POST /api/auth/register`, `POST /api/auth/login` | T-01 | ✅ AI-generatable | review |
| T-03 | social auth integration module + controller + tests | `POST /api/auth/google`, `POST /api/auth/facebook`, `user_auth_identities` | T-01 | ✅ AI-generatable | review |
| T-04 | account linking flow service + endpoints + tests | social email collision linking flow | T-03 | ✅ AI-generatable | review |
| T-05 | forgot/reset password module + token hashing + tests | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | T-01 | ✅ AI-generatable | review |
| T-06 | refresh token/session registry module + revoke logic + tests | JWT refresh lifecycle `user_sessions` | T-01 | ⚠️ human-design — refresh token persistence schema not explicitly defined in database design | decide + review |
| T-07 | auth middleware + RBAC/ownership guard library + tests | all protected APIs | T-02 | ✅ AI-generatable | review |
| T-08 | profile controller + service + tests | `GET /api/profile`, `PUT /api/profile` | T-01, T-07 | ✅ AI-generatable | review |
| T-09 | organizer request migrations + models + file linkage + tests | `organizer_requests`, `organizer_request_documents`, `file_assets` | T-01 | ✅ AI-generatable | review |
| T-10 | organizer request submit/read controller + service + tests | `POST /api/organizer-requests`, `GET /api/organizer-requests/me` | T-09, T-07 | ✅ AI-generatable | review |
| T-11 | admin organizer approval controller + service + tests | `GET /api/admin/organizer-requests`, `GET /api/admin/organizer-requests/{id}`, `POST /approve`, `POST /reject` | T-10, T-07 | ✅ AI-generatable | review |
| T-12 | organizer approval notification/email integration + tests | notifications for submit/approve/reject | T-10, T-11, T-33 | ✅ AI-generatable | review |
| T-13 | file upload/storage module + validators + secure file serving + tests | `file_assets`, local storage, preview/download via backend | T-01 | ✅ AI-generatable | review |
| T-14 | signed URL generation/verification module + tests | sensitive document preview access | T-13 | ⚠️ human-design — signed URL secret/key rotation strategy is not defined | decide + review |
| T-15 | trip domain migrations + models + indexes | `trips`, `trip_images`, `trip_packages`, `trip_booking_requirements`, `trip_policies` | T-01 | ✅ AI-generatable | review |
| T-16 | public trip listing/detail controller + service + tests | `GET /api/trips`, `GET /api/trips/{id}` | T-15 | ✅ AI-generatable | review |
| T-17 | organizer trip create/update/list/open/close controller + service + tests | `POST /api/organizer/trips`, `PUT /api/organizer/trips/{id}`, `GET /api/organizer/trips`, `POST /open`, `POST /close` | T-15, T-07, T-13 | ✅ AI-generatable | review |
| T-18 | trip edit rule engine after-booking + tests | modify allowed fields after existing booking | T-17, T-24 | ✅ AI-generatable | review |
| T-19 | trip search query optimization + pagination + sorting tests | trip browse default sort/index usage | T-16 | ✅ AI-generatable | review |
| T-20 | cost domain migrations + models + tests | `cost_master_items`, `trip_cost_items` | T-15 | ✅ AI-generatable | review |
| T-21 | cost master and trip cost controller + service + calculation tests | `GET/POST /api/organizer/cost-masters`, `POST /api/organizer/trips/{id}/cost-items` | T-20, T-17 | ✅ AI-generatable | review |
| T-22 | organizer payout domain migrations + models + encryption hooks + tests | `bank_accounts`, `promptpay_profiles` | T-01 | ✅ AI-generatable | review |
| T-23 | bank account controller + service + tests | `GET/POST/PUT /api/organizer/bank-accounts` | T-22, T-07 | ✅ AI-generatable | review |
| T-24 | promptpay profile + QR generation controller/service/tests | `GET/POST /api/organizer/promptpay-profile`, `GET /api/organizer/promptpay-qr` | T-22 | ✅ AI-generatable | review |
| T-25 | booking domain migrations + models + state enums + tests | `bookings`, `booking_traveler_details`, `booking_consents` | T-15, T-01 | ✅ AI-generatable | review |
| T-26 | booking create controller + service + validators + tests | `POST /api/bookings` | T-25, T-17, T-23, T-24, T-07 | ✅ AI-generatable | review |
| T-27 | my bookings/detail controller + service + tests | `GET /api/bookings/me`, `GET /api/bookings/{id}` | T-25, T-07 | ✅ AI-generatable | review |
| T-28 | payment domain migrations + models + tests | `payment_records` | T-25, T-13 | ✅ AI-generatable | review |
| T-29 | payment proof upload controller + service + tests | `POST /api/bookings/{id}/payment-proof` | T-28, T-27, T-13 | ✅ AI-generatable | review |
| T-30 | organizer booking management list/detail controller + service + tests | `GET /api/organizer/bookings`, `GET /api/organizer/bookings/{id}` | T-25, T-28, T-07 | ✅ AI-generatable | review |
| T-31 | payment verify/reject workflow service + controller + state transition tests | `POST /api/organizer/bookings/{id}/payment-verify`, `POST /payment-reject` | T-30 | ✅ AI-generatable | review |
| T-32 | booking auto-approval rule engine + concurrency-safe seat check + tests | auto approve on payment verified | T-31 | ✅ AI-generatable | review |
| T-33 | notification domain migrations + models + tests | `notifications`, `email_notification_logs` | T-01 | ✅ AI-generatable | review |
| T-34 | notification service + template dispatcher + tests | in-app + email event dispatch | T-33 | ✅ AI-generatable | review |
| T-35 | email SMTP adapter + retry policy + tests | Taximail SMTP integration | T-34 | ✅ AI-generatable | review |
| T-36 | booking remark and user remark domain + controllers + tests | `booking_remarks`, `user_remarks`, related endpoints | T-30 | ✅ AI-generatable | review |
| T-37 | refund domain migrations + models + tests | `refunds` | T-25 | ✅ AI-generatable | review |
| T-38 | booking reject + refund tracking controller/service + tests | `POST /api/organizer/bookings/{id}/reject`, refund creation/update | T-37, T-31 | ✅ AI-generatable | review |
| T-39 | notification center controller + tests | `GET /api/notifications`, `POST /api/notifications/{id}/read` | T-33, T-07 | ✅ AI-generatable | review |
| T-40 | report query services + controllers + tests for organizer reports | `GET /api/reports/organizer/trips`, `GET /api/reports/organizer/refunds` | T-37, T-21, T-25, T-28 | ✅ AI-generatable | review |
| T-41 | admin organizer performance report controller + aggregation tests | `GET /api/reports/admin/organizer-performance` | T-37, T-25, T-21 | ✅ AI-generatable | review |
| T-42 | content report domain migrations + model + tests | `content_reports` | T-15, T-01 | ✅ AI-generatable | review |
| T-43 | content report submit endpoint + tests | `POST /api/content-reports` | T-42, T-07 | ✅ AI-generatable | review |
| T-44 | admin moderation queue/list/detail/update endpoints + tests | moderation workflow from implementation-plan U14 | T-42, T-33, T-07 | ✅ AI-generatable | review |
| T-45 | moderation status model extension + schema update + tests | statuses: pending/reviewing/resolved_no_violation/resolved_violation, decision_reason, reviewer assignment `ยังไม่ต้องรองรับ assignment ในเฟสนี้` | T-42 | ⚠️ human-design — existing database design for content_reports is too thin for confirmed moderation workflow | decide + review |
| T-46 | audit log domain migration + service hooks + tests | `audit_logs` | T-01 | ✅ AI-generatable | review |
| T-47 | sensitive access audit hooks + tests | view/download/edit/delete sensitive data logging | T-46, T-13, T-30, T-11 | ✅ AI-generatable | review |
| T-48 | field encryption utility + secure serializer/deserializer + tests | medical_condition, national_id, bank account, promptpay `_selected fields_` | T-01 | ⚠️ human-design — final field list and key management mechanism need explicit approval | decide + review |
| T-49 | scheduler job runner + idempotency guard + tests | hourly cron framework | T-33, T-25, T-28, T-15 | ✅ AI-generatable | review |
| T-50 | reminder jobs implementation + tests | payment reminder, payment proof reminder, organizer review reminder, pre-trip reminder, cut-off reminder | T-49, T-34 | ✅ AI-generatable | review |
| T-51 | auto-close-by-cutoff job + tests | close trip automatically after cut-off | T-49, T-17 | ✅ AI-generatable | review |
| T-52 | retention cleanup jobs + tests | notifications/email logs 90 days, health data soft delete | T-49, T-33, T-25 | ✅ AI-generatable | review |
| T-53 | retention cleanup for files/documents/payout proofs | payment proof / organizer docs retention 90 days | T-49, T-13 | ⚠️ human-design — post-retention behavior for sensitive files is not fully specified | decide + review |
| T-54 | frontend auth pages + route guards + tests | login/register/social/forgot/reset UI | T-02, T-03, T-05, T-07 | ✅ AI-generatable | review |
| T-55 | frontend profile + member dashboard + my bookings UI + tests | profile/member/bookings UI | T-08, T-27, T-39 | ✅ AI-generatable | review |
| T-56 | frontend organizer request/admin approval UI + tests | organizer onboarding UI/admin queue UI | T-10, T-11, T-13 | ✅ AI-generatable | review |
| T-57 | frontend public trip browse/detail UI + tests | home/search/detail pages | T-16, T-19 | ✅ AI-generatable | review |
| T-58 | frontend organizer trip/cost/payout UI + tests | organizer dashboard, trip list/edit, cost, bank/promptpay | T-17, T-21, T-23, T-24 | ✅ AI-generatable | review |
| T-59 | frontend booking/payment/consent UI + tests | booking form, payment upload, policy acceptance | T-26, T-29 | ✅ AI-generatable | review |
| T-60 | frontend organizer booking/refund/report UI + tests | booking management, traveler detail, refunds, reports | T-30, T-31, T-38, T-40 | ✅ AI-generatable | review |
| T-61 | frontend notification center + moderation UI + tests | notifications + content report + admin moderation | T-39, T-43, T-44 | ✅ AI-generatable | review |
| T-62 | observability/logging/error response standardization + tests | cross-cutting backend behavior | T-02 | ✅ AI-generatable | review |
| T-63 | API rate limiting middleware + tests | login, forgot password, booking, search, sensitive endpoints | T-07 | ✅ AI-generatable | review |
| T-64 | seed data / dev fixtures / integration test harness | local/staging testability | T-01, T-15, T-25 | ✅ AI-generatable | review |
| T-65 | deployment config for local storage path, SMTP, OAuth, scheduler toggles | runtime configuration | T-13, T-35, T-49 | ✅ AI-generatable | review |

## 4. API Design Summary

อ้างอิงรายละเอียด contract หลักจาก `api-design.md`

### 4.1 Implementation Notes เพิ่มเติม

- ทุก endpoint ต้องมี request validation ที่ชั้น controller และ business validation ที่ชั้น service
- ทุก error response ต้อง normalize format เดียวกัน เช่น:
  - `code`
  - `message`
  - `details`
  - `trace_id` `ต้องมี trace_id ทุก request และเชื่อมโยงข้ามทุกบริการ`
- endpoints ที่เกี่ยวกับ ownership ต้องตรวจสิทธิ์จาก DB ไม่ใช่อาศัย client payload
- endpoints สำหรับ upload ควรใช้ upload-token หรือ multipart strategy แบบเดียวกันทั้งระบบ
- `GET /api/bookings/{id}` ต้อง mask ข้อมูล sensitive ตาม role
- `GET /api/organizer/bookings/{id}` เห็นข้อมูลได้เฉพาะ organizer เจ้าของ trip และ admin
- report endpoints ต้อง pagination ได้ถ้า dataset โต แม้ API design บางจุดยังไม่ได้ใส่ pagination ไว้ครบ
- `POST /api/organizer/trips/{id}/open` ต้องตรวจ preconditions:
  - organizer approved
  - trip not past cutoff
  - มี payment destination อย่างน้อย 1 แบบ
  - trip data ขั้นต่ำครบ
- สำหรับกรณี “ไม่มี package แต่เปิดขายได้” ต้องมี implementation rule ชัดว่า:
  - `trip_package_id` ใน booking จะเป็น `รองรับทั้งกรณีมีและไม่มี package`
  - หรือระบบสร้าง default package อัตโนมัติ  
  จุดนี้เป็น open design ที่ต้องยืนยันก่อน coding จริง

### 4.2 API Concurrency Notes

ต้องใช้ transaction หรือ row locking ในกรณี:
- payment verify → booking approve
- trip open/close
- auto-close by cutoff
- booking reject with refund creation

เหตุผล:
- ป้องกัน race condition จาก organizer verify พร้อมกันหลายรายการ
- ป้องกัน oversell capacity แม้ระบบไม่ reserve seat ก่อน verified

## 5. Database Design Summary

อ้างอิง schema หลักจาก `database-design.md`

### 5.1 Migration Sequence

ลำดับ migration ที่แนะนำ:

1. `users`, `user_profiles`, `user_auth_identities`, `user_consents`
2. auth supporting tables เช่น forgot/reset token, refresh token `user_sessions`
3. `file_assets`
4. `organizer_requests`, `organizer_request_documents`
5. `bank_accounts`, `promptpay_profiles`
6. `trips`, `trip_images`, `trip_packages`, `trip_booking_requirements`, `trip_policies`
7. `cost_master_items`, `trip_cost_items`
8. `bookings`, `booking_traveler_details`, `booking_consents`
9. `payment_records`
10. `booking_remarks`, `user_remarks`
11. `refunds`
12. `notifications`, `email_notification_logs`
13. `content_reports`
14. `audit_logs`
15. indexes เพิ่มเติม
16. seed/dev fixture data

### 5.2 Zero-downtime Considerations

แม้เป็นระบบใหม่ ไม่มี legacy API แต่ควรออกแบบ migration ให้ปลอดภัยดังนี้:

- สร้างตารางใหม่ก่อนเสมอ ไม่แก้ destructive ในรอบเดียว
- เพิ่ม index หลังสร้างตารางให้ครบก่อนใช้งานจริง
- ค่า default และ check constraints ต้องใส่ตั้งแต่แรกเพื่อลด inconsistent data
- สำหรับ field encryption rollout:
  - เพิ่ม column schema ให้พร้อม
  - ทดสอบ serialization/deserialization ก่อนเปิด production
- scheduler jobs ต้องถูกเปิดหลัง schema พร้อมเท่านั้น

### 5.3 Data Integrity Rules

- `users.email` unique
- `user_profiles.user_id` unique
- `trip_booking_requirements.trip_id` unique
- `trip_policies.trip_id` unique
- `booking_traveler_details.booking_id` unique
- `trip_package_id` relationship ต้อง belong to same trip as booking
- organizer owner checks ต้องไม่พึ่ง FK อย่างเดียว ต้อง validate business ownership เพิ่ม
- refund record ต้องสัมพันธ์กับ booking ที่อยู่ใน state ที่ refund ได้เท่านั้น

### 5.4 Schema Gaps Requiring Finalization

| Area | Gap |
|------|-----|
| password reset tokens | ตารางยังไม่อยู่ใน database design แต่ API ต้องใช้ |
| refresh token registry | ตาราง/โมเดลยังไม่อยู่ใน database design แต่ auth flow ต้องใช้ |
| default package strategy | schema ยังไม่ชัดสำหรับกรณี trip ไม่มี package |
| content moderation workflow | `content_reports` ยังไม่พอรองรับสถานะและเหตุผลตัดสินใจตาม discovery |
| retention cleanup columns | field สำหรับ soft delete/retention execution `ไม่ต้องเพิ่ม column พิเศษ ใช้ job logic อย่างเดียว` |

## 6. UX/UI Implementation Notes

### 6.1 Frontend Module Structure

เสนอ module หลัก:
- `public-home`
- `trip-search`
- `trip-detail`
- `auth-login`
- `auth-register`
- `auth-forgot-password`
- `member-dashboard`
- `profile-settings`
- `my-bookings`
- `booking-detail-payment`
- `organizer-upgrade-request`
- `notification-center`
- `organizer-dashboard`
- `trip-list`
- `trip-form`
- `cost-price-management`
- `booking-management`
- `traveler-detail-remarks`
- `bank-account-promptpay`
- `admin-dashboard`
- `admin-organizer-approval`
- `admin-content-moderation`
- `reports-organizer`
- `reports-admin`

### 6.2 State Management

ใช้ server-driven state เป็นหลัก:
- page load → fetch จาก backend
- form submit → backend validate/save → refetch or optimistic refresh ตามจำเป็น
- local state ใช้เฉพาะ UI-only state เช่น modal open, tab selection, upload progress

เหตุผล:
- ลด client-state complexity
- ปลอดภัยกว่าใน flow ที่มี business transition สำคัญ
- ง่ายต่อ test และ AI generation

### 6.3 Component Guidelines

| Area | Component Notes |
|------|-----------------|
| Form | ใช้ shared form validation component |
| Status | ใช้ status badge component กลาง |
| Upload | ใช้ secure upload component กลาง |
| Table/List | รองรับ loading / empty / error states |
| Notification | ใช้ notification item component กลาง |
| Policy/Consent | ใช้ consent checkbox + expandable policy text component |
| Role Guard | route middleware + page guard component |

### 6.4 Accessibility Requirements

ต้องรองรับอย่างน้อย:
- label ผูกกับ input ทุก field
- keyboard navigation สำหรับ form หลัก
- focus state ชัดเจน
- error message ระบุตำแหน่ง field
- contrast เพียงพอ
- ไม่ใช้สีอย่างเดียวสื่อสถานะ
- upload error และ async state ต้องมีข้อความชัดเจน

### 6.5 UX Rules สำคัญ

- หน้า booking ต้องแยกชัดเจน:
  - ข้อมูลบังคับกลางระบบ
  - ข้อมูลบังคับเฉพาะ trip
- หน้า payment ต้องแสดง:
  - booking status
  - payment status
  - next action
- organizer booking management ต้อง filter ได้ตาม:
  - trip
  - booking status
  - payment status
- internal remarks ต้องไม่ render ใน traveler view ทุกกรณี
- trip search default sort = วันเดินทางใกล้สุดก่อน
- ทุกเวลาแสดงเป็น ICT (UTC+7)

## 7. Security Considerations

### 7.1 Authentication

- ใช้ JWT access token และ JWT refresh token
- access token 4 ชั่วโมง
- refresh token 14 วัน
- password เก็บด้วย bcrypt
- forgot password ใช้ one-time token โดยเก็บเฉพาะ token hash
- social login token ต้อง verify กับ provider จริงทุกครั้ง
- reset password และ login ต้องตอบข้อความ error แบบไม่เปิดเผยเกินความจำเป็น

### 7.2 Authorization

ต้องมีการตรวจทุกระดับ:
- route-level role guard
- controller-level auth middleware
- service-level ownership validation

ตัวอย่าง:
- traveler ดูได้เฉพาะ booking ของตน
- organizer ดูได้เฉพาะ booking/trip/user remark ใน trip ที่ตนเป็นเจ้าของ
- admin ดู organizer request และ moderation queue ได้
- bank account / promptpay profile แก้ได้เฉพาะ owner

### 7.3 Input Validation

ต้อง validate:
- email format
- password policy
- phone format `เฉพาะเบอร์มือถือไทย 10 หลักขึ้นต้น 0`
- national id format `ตรวจเฉพาะเลขบัตรประชาชนไทย 13 หลักพร้อม checksum`
- bank account format `รับตัวเลข 10-12 หลัก`
- PromptPay phone/national ID format
- Google Map URL format
- travel_date / cutoff_at consistency
- numeric values >= 0
- enum values ทุก field status/type/channel/provider

### 7.4 SQL Injection Prevention

- ใช้ parameterized queries / ORM query bindings เท่านั้น
- ห้ามต่อ string SQL จาก input โดยตรง
- sorting/filter fields ต้องใช้ allowlist
- search endpoint ต้อง map query param → allowed columns เท่านั้น

### 7.5 XSS Prevention

เนื่องจาก client เก็บ bearer token ใน `localStorage` จึงต้องเข้มงวดเป็นพิเศษ:

- output escape ทุกข้อความ user-generated
- ห้าม render raw HTML จาก:
  - trip description
  - included/excluded text
  - remarks
  - rejection reason
  - content report reason/detail
- ถ้าจำเป็นต้อง render rich text ให้ sanitize ด้วย allowlist ที่เข้มงวด `อนุญาตเฉพาะ formatting พื้นฐาน: b, strong, i, em, u, br, p, อนุญาตรายการลิสต์: ul, ol, li เพิ่มเติม, อนุญาตลิงก์ a[href], อนุญาตรูปภาพ img`
- ใช้ Nuxt template binding แบบ escaped เป็นค่า default
- ไม่ใช้ `v-html` กับข้อมูลจากผู้ใช้ ยกเว้นผ่าน sanitizer ที่ review แล้ว
- แม้ยังไม่บังคับ CSP ในเฟสแรก ต้องตั้ง security headers พื้นฐานถ้าทำได้

### 7.6 File Upload Security

บังคับ:
- allowlist extension
- MIME type check
- file size limit
- randomize filename
- เก็บนอก web root หรือห้าม direct execute
- sensitive files download ผ่าน backend เท่านั้น
- ป้องกัน path traversal
- log การเข้าถึงไฟล์ sensitive

ไม่อยู่ใน scope:
- malware/virus scanning

### 7.7 Rate Limiting

ตั้งค่าเริ่มต้น 3 ครั้งต่อวินาที โดยควรบังคับอย่างน้อยกับ:
- `/api/auth/login`
- `/api/auth/register`
- `/api/auth/forgot-password`
- `/api/auth/reset-password`
- `/api/auth/google`
- `/api/auth/facebook`
- `/api/bookings`
- `/api/bookings/{id}/payment-proof`
- `/api/trips` search endpoint
- endpoints สำหรับ file preview/download sensitive docs

หมายเหตุ:
- ค่าเดียวทั้งระบบอาจไม่เหมาะทุก endpoint แต่ requirement ระบุมาแบบเดียว
- ต้องให้ Tech Lead review ว่าจะใช้ global default + per-route override หรือไม่

### 7.8 Sensitive Data Protection

- mask ข้อมูลเมื่อแสดงผล เช่น national ID, account number, promptpay value
- เข้ารหัส field สำคัญใน DB
- ไฟล์ sensitive ใช้ protected access
- audit log เมื่อ view/download/edit/delete sensitive artifacts
- health data retention 90 วันและ soft delete หลังครบกำหนด

### 7.9 Audit Requirements

ต้องบันทึกอย่างน้อย:
- ใครดูข้อมูลอ่อนไหว record ไหน
- ใครดาวน์โหลดเอกสารอะไร
- ใครแก้ไขข้อมูล sensitive อะไร
- ใครลบข้อมูล/เอกสารอะไร
- admin review organizer request
- organizer payment verification/rejection
- booking rejection/refund actions

## 8. Test Strategy

อ้างอิง test cases หลักจาก `test-case.md`

### 8.1 Test Pyramid

- Unit tests:
  - service logic
  - validators
  - helper utilities
  - state transition rules
  - encryption/masking helpers
- Integration tests:
  - controller ↔ service ↔ DB
  - OAuth callback handling
  - SMTP adapter mock integration
  - file upload + DB metadata
  - scheduler job idempotency
- End-to-end tests:
  - register/login
  - organizer approval
  - trip creation/open
  - booking/payment proof
  - payment verify → auto approve
  - notifications
  - reports basic flow

### 8.2 Environment Setup

| Environment | Purpose |
|-------------|---------|
| Local | AI-generated development + unit/integration testing |
| Test/CI | automated test execution |
| Staging | QA/UAT + smoke/regression |
| Prod | live usage |

ต้องมี environment variables อย่างน้อย:
- DB connection
- JWT secrets
- refresh token secret `แยก secret ตาม environment เท่านั้น`
- Google OAuth config
- Facebook OAuth config
- SMTP config (Taximail)
- file storage root path
- signed URL secret
- encryption key(s)
- scheduler enabled flag

### 8.3 Test Data Requirements

ต้องมี test data สำหรับ:
- traveler / organizer / admin
- organizer pending/rejected/approved
- trips หลายสถานะ
- bookings หลาย state
- payment submitted / verified / rejected
- refunds pending/completed/rejected
- notifications unread/read
- content reports หลายสถานะ
- files ทั้ง allowed/disallowed types

### 8.4 Critical Test Areas

| Area | Focus |
|------|-------|
| Auth | social linking, password reset, token expiry |
| Authorization | object ownership, role guard, admin-only access |
| Booking | age rules, consent rules, seat logic, payment flow |
| File access | sensitive file preview/download authorization |
| Scheduler | duplicate prevention, cutoff handling, reminder timing |
| Reports | correct aggregation formulas |
| Retention | cleanup and soft delete behavior |
| Security | XSS-safe rendering, validation, rate limiting |

### 8.5 Non-functional Testing

- Search/list pagination correctness
- Large dataset query behavior
- Upload boundary tests
- Concurrent payment verification on same trip
- Scheduler rerun idempotency
- Email retry behavior on SMTP timeout

## 9. Release Plan

| Phase | What | Environment | Gate |
|------|------|------------|------|
| 1 | DB migration | Staging | QA sign-off |
| 2 | Backend deploy | Staging | Smoke test pass |
| 3 | Frontend deploy | Staging | PO UAT pass |
| 4 | Production | Prod | Approval |

## 10. Rollback Plan

Step-by-step rollback procedure if production deployment fails:
1. ระงับ scheduler jobs ทั้งหมดทันทีโดยปิด scheduler flag หรือหยุด cron runner เพื่อกันการเปลี่ยนสถานะทริป/ส่ง reminder ซ้ำระหว่าง rollback
2. ตรวจสอบว่า failure อยู่ที่ Frontend, Backend, DB migration, หรือ integration ภายนอก
3. หากปัญหาอยู่ที่ Frontend เท่านั้น:
   - deploy frontend artifact เวอร์ชันก่อนหน้า
   - เนื่องจากไม่มี CDN ให้ใช้ browser cache strategy ตาม versioned build output
   - ตรวจ smoke test หน้า login, trip search, trip detail, booking detail
4. หากปัญหาอยู่ที่ Backend และไม่มี schema incompatibility:
   - deploy backend เวอร์ชันก่อนหน้า
   - ตรวจ connection กับ DB, SMTP, OAuth, file storage
   - รัน smoke test endpoint สำคัญ
5. หากปัญหาเกิดจาก migration ที่เพิ่มตารางใหม่แต่ยังไม่มีข้อมูลธุรกรรมจริงสำคัญ:
   - disable app write traffic ชั่วคราว
   - rollback เฉพาะ migration ล่าสุดที่ปลอดภัยต่อการย้อนกลับ
   - ลบตาราง/column/index ที่เพิ่มใน release นั้นตาม reverse migration script
6. หาก migration ถูกใช้งานแล้วและมีข้อมูลใหม่เกิดขึ้น:
   - ห้าม drop data ทันที
   - เปลี่ยน application กลับไปใช้ compatibility mode หรือ backend เวอร์ชันที่รองรับ schema ปัจจุบัน
   - export snapshot ตารางที่ได้รับผลกระทบ
   - ให้ DBA/Tech Lead ตัดสินใจ manual recovery ก่อนทำ destructive rollback
7. หากปัญหาอยู่ที่ local file storage path/config:
   - เปลี่ยน symlink หรือ config path กลับไปยัง directory version ก่อนหน้า
   - ตรวจ permission ของ upload/preview endpoints
8. หากปัญหาอยู่ที่ SMTP:
   - ปิด email sending ชั่วคราวผ่าน feature/config flag
   - ให้ in-app notification ทำงานต่อได้
   - เก็บ email logs สถานะ failed ไว้ ไม่ retry แบบไม่จำกัด
9. หากปัญหาอยู่ที่ OAuth provider config:
   - ปิดปุ่ม social login ชั่วคราวที่ frontend
   - คง email/password login ให้ใช้งานได้
10. หลัง rollback ทุกกรณี ต้องตรวจ smoke test ขั้นต่ำ:
   - register/login
   - browse trips
   - trip detail
   - organizer login
   - create booking
   - payment proof upload
   - admin approval queue
11. ตรวจสอบ data consistency ของตาราง:
   - bookings
   - payment_records
   - refunds
   - notifications
   - email_notification_logs
12. บันทึก incident, root cause, ตาราง/ไฟล์ที่ได้รับผลกระทบ, และ action ที่ทำจริงก่อนพิจารณา deploy ใหม่

## 11. Risks & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| XSS ทำให้ bearer token ใน localStorage รั่วไหล | High | High | strict output escaping, ห้าม render raw HTML, sanitize content, secure code review |
| oversell capacity จาก concurrent payment verification | Med | High | DB transaction + row locking + atomic seat check ใน approval flow |
| local file storage path misconfiguration หรือสิทธิ์ไฟล์ผิด | Med | High | startup health check, path validation, permission check, smoke test file preview/upload |
| sensitive data encryption ทำไม่สอดคล้อง requirement | Med | High | finalize field list + key management decision ก่อน production, automated encryption tests |
| refresh token persistence ไม่ถูกออกแบบครบ | Med | High | ตัดสินใจ schema/session strategy ก่อน implementation จริง |
| content moderation workflow ไม่ครบตาม business decision | Med | Med | ปรับ schema และ API ให้ตรงสถานะ review จริงก่อน generate final code |
| default package behavior ไม่ชัดเมื่อ trip ไม่มี package | Med | Med | ให้ human decide ระหว่าง default package auto-create vs nullable package handling |
| scheduler ส่ง reminder ซ้ำ | Med | Med | idempotency key, send-log dedup, rerun-safe queries |
| report aggregation ผิดสูตร | Med | Med | SQL integration tests ด้วย fixture data และ business formula review |
| retention cleanup ลบ/ซ่อนข้อมูลผิดประเภท | Med | High | แยก cleanup job ตาม data class, dry-run mode ใน staging, audit cleanup execution |
| social login provider policy/change | Low | Med | รองรับ email/password fallback |
| ไม่มี backup local file storage ในเฟสแรก | Med | High | แจ้ง risk ชัดเจน, จำกัด scope ไฟล์, monitor disk usage, operational acceptance ก่อน go-live |