---
id: TRIP-26Q2-FEA-01
type: impact_analysis
title: Impact Analysis — Tripder
product_id: TRIP
status: draft
created_at: 2026-05-30
updated_at: 2026-05-30
---

# Impact Analysis: `Tripder`

## 1. Product & Business Process Impact

| Dimension | Impacted Area | Impact Type | Detail |
| --- | --- | --- | --- |
| Product | TRIP Public Website | New | เพิ่มหน้า browse/search trip, trip detail, login/register |
| Product | TRIP Member Portal | New | เพิ่ม profile, my bookings, notification center, organizer upgrade request |
| Product | TRIP Organizer Portal | New | เพิ่ม trip management, booking management, cost/price management, bank account & PromptPay |
| Product | TRIP Admin Console | New | เพิ่ม organizer approval queue และหน้าตรวจเอกสาร |
| Business Process | Membership | New | รองรับสมัครผ่าน Email + Password, Google Login, Facebook Login |
| Business Process | Organizer onboarding | New | ผู้ใช้เริ่มจากนักท่องเที่ยว → ส่งคำขออัปเกรด → admin อนุมัติ |
| Business Process | Trip publishing | New | ผู้จัดสร้าง/แก้ไข/เปิด/ปิดทริป พร้อมแพ็กเกจ ราคา จำนวนรับ cut-off และรูป |
| Business Process | Booking | New | นักท่องเที่ยวจอง 1 คนต่อ 1 booking พร้อมข้อมูลสุขภาพ/ข้อมูลเพิ่มเติมตามที่ทริปกำหนด |
| Business Process | Payment verification | New | ผู้จัดตรวจสอบการชำระเงินเองจากสลิป/หลักฐาน ไม่มี auto reconciliation |
| Business Process | Booking approval | New | ระบบอนุมัติ booking อัตโนมัติเมื่อเงื่อนไขครบ |
| Business Process | Refund tracking | New | ต้องติดตามสถานะคืนเงิน + วันที่คืนเงิน + จำนวนเงิน |
| Business Process | Notification | New | ส่ง Email และ in-app notification ตาม event ที่กำหนด |
| Business Process | Reporting | New | มีรายงาน booking, seat, payment, cost/revenue/profit, refund, organizer performance |

ผลกระทบหลักเชิงธุรกิจ:
- เปลี่ยนจากการจัดทริปผ่าน Facebook/event/comment/chat ไปเป็น workflow ในระบบเดียว
- ลดงาน manual ในการติดตามผู้จองและสถานะการชำระเงิน แต่ยังคง manual verification ฝั่งผู้จัด
- สร้างฐานข้อมูลพร้อมรองรับ service fee 3% ในอนาคต แม้ยังไม่หักจริงในเฟสแรก
- เพิ่มภาระ operation ฝั่ง admin สำหรับอนุมัติผู้จัดทัวร์และดูแล content/report issue
- เพิ่มภาระ compliance สำหรับ PDPA, health data consent, activity risk acceptance, refund policy

```mermaid
flowchart TD
    A[ก่อนเปลี่ยนแปลง: ผู้จัดโพสต์ใน Facebook] --> B[นักท่องเที่ยวค้นหาโพสต์/คอมเมนต์]
    B --> C[คุยนอกระบบ]
    C --> D[โอนเงินนอกระบบ]
    D --> E[ผู้จัดเช็กสลิปเอง]
    E --> F[จดสถานะ/ข้อมูลแบบ manual]

    A2[หลังเปลี่ยนแปลง: ผู้จัดสร้างทริปใน Tripder] --> B2[นักท่องเที่ยวค้นหาในเว็บไซต์]
    B2 --> C2[จองผ่านระบบ]
    C2 --> D2[ชำระผ่าน PromptPay QR/โอนบัญชี]
    D2 --> E2[อัปโหลดหลักฐาน]
    E2 --> F2[ผู้จัดยืนยันการชำระเงิน]
    F2 --> G2[ระบบอนุมัติ booking อัตโนมัติเมื่อเงื่อนไขครบ]
    G2 --> H2[แจ้งเตือน + รายงาน + ติดตาม refund ในระบบ]
```

## 2. User Journey Impact

| Persona | Before | After | Impact |
| --- | --- | --- | --- |
| นักท่องเที่ยว | หาทริปจาก social/post/comment | ค้นหา trip จากหน้าเว็บด้วย filter | journey ชัดเจนขึ้นและค้นหาได้เป็นระบบ |
| นักท่องเที่ยว | ทักคุยนอกระบบเพื่อถามข้อมูล | ดูรายละเอียด trip/package/ราคา/สิ่งที่รวม/ไม่รวมในระบบ | ลดการพึ่งพา chat |
| นักท่องเที่ยว | โอนเงินแล้วรอผู้จัดตอบ | จอง → รับข้อมูลชำระเงิน → อัปโหลดหลักฐาน → ติดตามสถานะ booking | เพิ่ม self-service |
| ผู้จัดทัวร์ | สร้างโพสต์/ตอบคอมเมนต์เอง | สร้าง trip, package, cost, bank account, booking ใน portal | เพิ่ม structured workflow |
| ผู้จัดทัวร์ | ตรวจสลิปใน chat/manual | ตรวจรายการ payment proof และอัปเดตสถานะในระบบ | งานตรวจสอบรวมศูนย์ |
| Admin | ไม่มี flow กลาง | ตรวจคำขออัปเกรดผู้จัด + เอกสาร + report content | เพิ่ม back-office process |

```mermaid
journey
    title Updated User Journey
    section นักท่องเที่ยว
      เข้าหน้าเว็บค้นหาทริป: 4: นักท่องเที่ยว
      กรองประเภทกิจกรรม/สถานที่/วันที่: 4: นักท่องเที่ยว, ระบบ
      ดูรายละเอียดทริปและแพ็กเกจ: 5: นักท่องเที่ยว
      สมัคร/เข้าสู่ระบบ: 3: นักท่องเที่ยว, ระบบ
      กรอกข้อมูลจองและยอมรับนโยบาย: 3: นักท่องเที่ยว
      รับข้อมูลบัญชี/PromptPay QR: 4: ระบบ
      อัปโหลดหลักฐานการชำระเงิน: 3: นักท่องเที่ยว
      ติดตามสถานะ booking: 4: นักท่องเที่ยว, ระบบ
    section ผู้จัดทัวร์
      สมัครสมาชิกและยื่นขออัปเกรด: 3: ผู้จัดทัวร์
      รอ admin อนุมัติ: 2: ผู้จัดทัวร์, Admin
      สร้างทริป/แพ็กเกจ/ต้นทุน/บัญชีรับเงิน: 4: ผู้จัดทัวร์
      ตรวจสอบหลักฐานการชำระเงิน: 3: ผู้จัดทัวร์
      อัปเดตสถานะการจ่ายเงิน: 4: ผู้จัดทัวร์, ระบบ
    section Admin
      รับแจ้งคำขอผู้จัดใหม่: 4: Admin, ระบบ
      ตรวจเอกสารและอนุมัติ/ปฏิเสธ: 3: Admin
      ตรวจ report content ย้อนหลัง: 3: Admin
```

```mermaid
stateDiagram-v2
    [*] --> Draft : สร้าง booking
    Draft --> PaymentPending : บันทึกข้อมูลจองสำเร็จ
    PaymentPending --> PaymentSubmitted : นักท่องเที่ยวส่งหลักฐานชำระเงิน
    PaymentSubmitted --> PaymentRejected : ผู้จัดปฏิเสธหลักฐาน
    PaymentRejected --> PaymentSubmitted : ส่งหลักฐานใหม่
    PaymentSubmitted --> PaidVerified : ผู้จัดยืนยันชำระเงิน
    PaidVerified --> Approved : มีที่ว่าง + ข้อมูลครบ + ผ่านเกณฑ์อายุ/ข้อจำกัด
    PaidVerified --> Rejected : ไม่ผ่านเงื่อนไข
    Approved --> Refunding : ทริปปิด/ยกเลิก/เต็มภายหลัง
    Rejected --> Refunding : ต้องคืนเงินเต็มจำนวน
    Refunding --> Refunded : คืนเงินแล้ว
    Approved --> [*]
    Refunded --> [*]
```

## 3. System Integration Impact

| System / Component | Type | Impact | Detail |
| --- | --- | --- | --- |
| TRIP Frontend Web | Existing/New in scope | Modified | ต้องเพิ่ม public site, member portal, organizer portal, admin console |
| TRIP Backend API (Node) | Existing/New in scope | Modified | เพิ่ม business APIs ทุกโมดูลหลัก |
| PostgreSQL | Existing | Modified | เพิ่มตาราง users, trips, bookings, payment, notification, refund, files metadata |
| Google Login | External | New integration | สมัคร/เข้าสู่ระบบสำหรับทุกบทบาท |
| Facebook Login | External | New integration | สมัคร/เข้าสู่ระบบสำหรับทุกบทบาท |
| Taximail SMTP | External | New integration | ส่ง email notification และ reset password |
| Local File Storage | Internal infra | New usage | เก็บรูปทริป, เอกสารผู้จัด, หลักฐานการชำระเงิน |
| PromptPay QR Generation Library (`soldair/node-qrcode`) | Internal library | New usage | generate QR on the fly จาก promptpay payload |
| Browser/Client | Actor | Changed | เรียกใช้งาน flow ใหม่ทั้งหมด |
| Admin Operator | Actor | Changed | ใช้งาน admin approval และ content moderation |
| Organizer Operator | Actor | Changed | ใช้งาน booking/payment verification |
| ไม่ใช้ Queue/Event Bus Queue/Event Bus | ยังไม่ใช้ในเฟสนี้ | ยังไม่มี use case ที่ต้องใช้จริงในเฟสนี้ | ไม่พบ requirement ให้ใช้ message queue แยกต่างหาก |

```mermaid
flowchart LR
    Traveler([นักท่องเที่ยว])
    Organizer([ผู้จัดทัวร์])
    Admin([Admin])
    FE[TRIP Frontend Web]
    BE[TRIP Backend API - Node]
    DB[(PostgreSQL)]
    Google[Google Login]
    Facebook[Facebook Login]
    SMTP[Taximail SMTP]
    FS[(Local File Storage)]
    QR[PromptPay QR Generator\nsoldair/node-qrcode]

    Traveler -->|HTTPS| FE
    Organizer -->|HTTPS| FE
    Admin -->|HTTPS| FE
    FE -->|REST/JSON| BE
    BE -->|SQL| DB
    BE -->|OAuth / HTTPS| Google
    BE -->|OAuth / HTTPS| Facebook
    BE -->|SMTP| SMTP
    BE -->|File read/write| FS
    BE -->|Library call| QR
```

ผลกระทบ integration เพิ่มเติม:
- ไม่มี payment gateway หรือ bank statement integration ในเฟสแรก
- ไม่มี mobile app/native integration
- ไม่มี external queue/service bus ที่ยืนยันแล้วใน requirement
- file access control ต้องบังคับผ่าน Backend เพื่อป้องกันเอกสารและสลิปหลุดสิทธิ์

## 4. API Impact

| Action | Method | URI | Description |
| --- | --- | --- | --- |
| New | POST | /api/auth/register | สมัครสมาชิกด้วย email/password |
| New | POST | /api/auth/login | เข้าสู่ระบบด้วย email/password |
| New | POST | /api/auth/google | login/register ผ่าน Google |
| New | POST | /api/auth/facebook | login/register ผ่าน Facebook |
| New | POST | /api/auth/forgot-password | ขอ reset password |
| New | POST | /api/auth/reset-password | ตั้งรหัสผ่านใหม่ |
| New | GET | /api/profile | ดูข้อมูล profile |
| New | PUT | /api/profile | แก้ไขข้อมูล profile |
| New | POST | /api/organizer-requests | ส่งคำขออัปเกรดเป็นผู้จัด |
| New | GET | /api/organizer-requests/me | ดูสถานะคำขอของตนเอง |
| New | GET | /api/admin/organizer-requests | รายการคำขอสำหรับ admin |
| New | GET | /api/admin/organizer-requests/{id} | ดูรายละเอียดคำขอ/เอกสาร |
| New | POST | /api/admin/organizer-requests/{id}/approve | อนุมัติผู้จัด |
| New | POST | /api/admin/organizer-requests/{id}/reject | ปฏิเสธผู้จัด |
| New | GET | /api/trips | ค้นหา/แสดงรายการทริปที่เปิดขาย |
| New | GET | /api/trips/{id} | ดูรายละเอียดทริป |
| New | POST | /api/organizer/trips | สร้างทริป |
| New | PUT | /api/organizer/trips/{id} | แก้ไขทริป |
| New | POST | /api/organizer/trips/{id}/open | เปิดขายทริป |
| New | POST | /api/organizer/trips/{id}/close | ปิดขายทริป |
| New | GET | /api/organizer/trips | รายการทริปของผู้จัด |
| New | POST | /api/organizer/trips/{id}/packages | เพิ่มแพ็กเกจ |
| New | PUT | /api/organizer/packages/{id} | แก้ไขแพ็กเกจ |
| New | POST | /api/organizer/trips/{id}/cost-items | เพิ่มต้นทุนทริป |
| New | GET | /api/organizer/cost-masters | ดู master data ต้นทุน |
| New | POST | /api/organizer/cost-masters | เพิ่ม master cost item |
| New | GET | /api/organizer/bank-accounts | ดูบัญชีรับเงิน |
| New | POST | /api/organizer/bank-accounts | เพิ่มบัญชีรับเงิน |
| New | PUT | /api/organizer/bank-accounts/{id} | แก้ไขบัญชีรับเงิน |
| New | GET | /api/organizer/promptpay-profile | ดู PromptPay profile |
| New | POST | /api/organizer/promptpay-profile | บันทึก PromptPay profile |
| New | GET | /api/organizer/promptpay-qr | แสดง QR แบบ generate on the fly |
| New | POST | /api/bookings | สร้าง booking |
| New | GET | /api/bookings/me | ดูรายการ booking ของตนเอง |
| New | GET | /api/bookings/{id} | ดูรายละเอียด booking |
| New | POST | /api/bookings/{id}/payment-proof | อัปโหลดหลักฐานการชำระเงิน |
| New | GET | /api/organizer/bookings | ดู booking ของทริปผู้จัด |
| New | GET | /api/organizer/bookings/{id} | ดูรายละเอียด booking ฝั่งผู้จัด |
| New | POST | /api/organizer/bookings/{id}/payment-verify | ยืนยันการชำระเงิน |
| New | POST | /api/organizer/bookings/{id}/payment-reject | ปฏิเสธหลักฐานการชำระเงิน |
| New | POST | /api/organizer/bookings/{id}/reject | ปฏิเสธ booking |
| New | POST | /api/organizer/bookings/{id}/remarks | เพิ่ม remark ระดับ booking |
| New | POST | /api/organizer/travelers/{userId}/remarks | เพิ่ม remark ระดับผู้ใช้ |
| New | GET | /api/notifications | ดู notification ในระบบ |
| New | POST | /api/notifications/{id}/read | mark as read |
| New | GET | /api/reports/organizer/trips | รายงานยอดจอง/ยอดชำระ/ต้นทุน/กำไร |
| New | GET | /api/reports/organizer/refunds | รายงาน refund ต่อ booking |
| New | GET | /api/reports/admin/organizer-performance | รายงาน performance ผู้จัด |
| New | POST | /api/content-reports | แจ้ง report content |
| Deprecated | ไม่มี API เดิมที่ต้อง deprecated | ไม่มี API เดิมที่ต้อง deprecated | ไม่พบ API เดิมที่ต้องเลิกใช้ |

```mermaid
sequenceDiagram
    actor Traveler as นักท่องเที่ยว
    actor Organizer as ผู้จัดทัวร์
    actor Admin
    participant FE as TRIP Frontend Web
    participant BE as TRIP Backend API
    participant Google as Google Login
    participant Facebook as Facebook Login
    participant DB as PostgreSQL
    participant FS as Local File Storage
    participant SMTP as Taximail SMTP

    Traveler->>FE: สมัคร/เข้าสู่ระบบ
    FE->>Google: OAuth (Google) / FE->>Facebook: OAuth (Facebook)
    Google-->>FE: token
    FE->>BE: POST /api/auth/google
    BE->>DB: upsert users / profiles
    BE->>SMTP: ส่งอีเมลสมัครสำเร็จ
    BE-->>FE: auth success

    Traveler->>FE: สร้าง booking
    FE->>BE: POST /api/bookings
    BE->>DB: insert bookings
    BE-->>FE: booking + payment instructions

    Traveler->>FE: อัปโหลดหลักฐานชำระเงิน
    FE->>BE: POST /api/bookings/{id}/payment-proof
    BE->>FS: save file
    BE->>DB: insert payment_records
    BE->>SMTP: แจ้งผู้จัดทัวร์
    BE-->>FE: submitted

    Organizer->>FE: ยืนยันการชำระเงิน
    FE->>BE: POST /api/organizer/bookings/{id}/payment-verify
    BE->>DB: update payment_records / bookings
    BE->>DB: evaluate auto-approve condition
    BE->>SMTP: แจ้งนักท่องเที่ยว
    BE-->>FE: updated

    Admin->>FE: อนุมัติผู้จัด
    FE->>BE: POST /api/admin/organizer-requests/{id}/approve
    BE->>DB: update organizer_requests / users
    BE->>SMTP: แจ้งผลอนุมัติ
    BE-->>FE: approved
```

## 5. Database Impact

| Action | Table | Column / Index | Description |
| --- | --- | --- | --- |
| New | users | email, password_hash, auth_provider, role, organizer_status | สมาชิกหลักของระบบ; password_hash ใช้ bcrypt |
| New | user_profiles | first_name, last_name, phone, emergency_phone, emergency_relation | ข้อมูลโปรไฟล์และ reusable booking data |
| New | user_consents | consent_type, consent_version, accepted_at | เก็บ PDPA / health / risk / refund consent |
| New | organizer_requests | user_id, status, reviewed_at, reviewed_by, rejection_reason | คำขออัปเกรดเป็นผู้จัด |
| New | organizer_request_documents | organizer_request_id, document_type, file_path | เอกสารบัตรประชาชน/ใบอนุญาต/สมุดบัญชี |
| New | bank_accounts | user_id, account_name, bank_name, branch_name, account_type, account_number | บัญชีธนาคารผู้จัด |
| New | promptpay_profiles | user_id, promptpay_type, promptpay_value | ข้อมูล PromptPay สำหรับ generate QR |
| New | trips | organizer_user_id, title, activity_type, destination_name, meeting_point, google_map_url, travel_date, cutoff_at, capacity, status | ข้อมูลทริป 1 ทริปต่อ 1 วันเดินทาง |
| New | trip_images | trip_id, file_path, sort_order | รูปภาพทริป |
| New | trip_packages | trip_id, name, price_per_person, included_text, excluded_text | หลายแพ็กเกจต่อทริป |
| New | trip_booking_requirements | trip_id, require_national_id, require_experience, require_equipment_size, require_food_allergy, require_food_preference, min_age_override | ฟิลด์บังคับรายทริป |
| New | trip_policies | trip_id, refund_policy_text, risk_policy_text | นโยบายรายทริป |
| New | cost_master_items | organizer_user_id, name, is_active | master data ต้นทุนใช้ซ้ำ |
| New | trip_cost_items | trip_id, cost_master_item_id, item_name, amount | ต้นทุนคงที่ต่อทริป |
| New | bookings | user_id, trip_id, trip_package_id, booking_status, payment_status, approved_at, rejected_at | booking หลัก |
| New | booking_traveler_details | booking_id, first_name, last_name, phone, email, emergency_phone, emergency_relation, medical_condition, national_id, activity_experience, equipment_size, food_allergy, food_preference, age_years | ข้อมูลผู้เดินทางต่อ booking |
| New | payment_records | booking_id, payment_method, proof_file_path, submitted_at, verified_at, rejected_at, rejection_reason | บันทึกการชำระเงิน |
| New | booking_remarks | booking_id, organizer_user_id, remark_text | remark ภายในระดับ booking |
| New | user_remarks | target_user_id, organizer_user_id, remark_text | remark ภายในระดับผู้ใช้ |
| New | refunds | booking_id, refund_status, refund_amount, refunded_at | ติดตามการคืนเงิน |
| New | notifications | recipient_user_id, event_type, title, message, is_read, related_entity_type, related_entity_id | in-app notification |
| New | email_notification_logs | recipient_email, template_code, send_status, provider_response, sent_at | log อีเมลผ่าน Taximail SMTP |
| New | content_reports | reporter_user_id, trip_id, reason, status | รับแจ้งเนื้อหาไม่เหมาะสม |
| New | file_assets | owner_type, owner_id, category, file_path, mime_type, file_size | metadata ไฟล์รวม |
| New | Index | users(email) unique | เร่ง login / uniqueness |
| New | Index | trips(status, travel_date, cutoff_at) | เร่ง browse/search |
| New | Index | trips(activity_type, destination_name) | เร่ง filter หลัก |
| New | Index | bookings(user_id), bookings(trip_id), bookings(booking_status, payment_status) | เร่งหน้า my bookings / booking management |
| New | Index | payment_records(booking_id, submitted_at) | เร่งตรวจสอบการชำระเงิน |
| New | Index | notifications(recipient_user_id, is_read, created_at) | เร่ง notification center |

Migration required: Yes

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : has
    USERS ||--o{ USER_CONSENTS : accepts
    USERS ||--o{ ORGANIZER_REQUESTS : submits
    ORGANIZER_REQUESTS ||--o{ ORGANIZER_REQUEST_DOCUMENTS : has
    USERS ||--o{ BANK_ACCOUNTS : owns
    USERS ||--o{ PROMPTPAY_PROFILES : owns
    USERS ||--o{ TRIPS : creates
    TRIPS ||--o{ TRIP_IMAGES : has
    TRIPS ||--o{ TRIP_PACKAGES : contains
    TRIPS ||--|| TRIP_BOOKING_REQUIREMENTS : has
    TRIPS ||--|| TRIP_POLICIES : has
    USERS ||--o{ COST_MASTER_ITEMS : owns
    TRIPS ||--o{ TRIP_COST_ITEMS : has
    COST_MASTER_ITEMS ||--o{ TRIP_COST_ITEMS : reused_by
    USERS ||--o{ BOOKINGS : makes
    TRIPS ||--o{ BOOKINGS : receives
    TRIP_PACKAGES ||--o{ BOOKINGS : selected_by
    BOOKINGS ||--|| BOOKING_TRAVELER_DETAILS : has
    BOOKINGS ||--o{ PAYMENT_RECORDS : has
    BOOKINGS ||--o{ BOOKING_REMARKS : has
    USERS ||--o{ USER_REMARKS : has
    BOOKINGS ||--o{ REFUNDS : has
    USERS ||--o{ NOTIFICATIONS : receives
    TRIPS ||--o{ CONTENT_REPORTS : receives
    USERS ||--o{ CONTENT_REPORTS : submits
```

ผลกระทบ DB เพิ่มเติม:
- เป็นการเพิ่มโดเมนข้อมูลใหม่เกือบทั้งหมด ไม่ใช่แค่ alter schema เล็กน้อย
- มีความเสี่ยงข้อมูลอ่อนไหวสูง: health data, national ID, bank account, identity documents
- ปริมาณไฟล์อาจโตเร็วจาก trip images, organizer documents, payment proofs
- ควรแยก retention/cleanup policy สำหรับไฟล์และ notification logs เป็นงานต่อเนื่อง

## 6. UX/UI Impact

| Area | Screen / Component | Impact |
| --- | --- | --- |
| Public | Home / Trip Search / Trip Detail | ใหม่ |
| Auth | Register / Login / Forgot Password / Reset Password | ใหม่ |
| Member | Profile Settings | ใหม่ |
| Member | Organizer Upgrade Request | ใหม่ |
| Member | My Bookings / Booking Detail / Payment Upload | ใหม่ |
| Member | Notification Center | ใหม่ |
| Organizer | Dashboard / Trip List / Trip Create/Edit | ใหม่ |
| Organizer | Package Management | ใหม่ |
| Organizer | Cost & Price Management | ใหม่ |
| Organizer | Booking Management / Traveler Detail / Remarks | ใหม่ |
| Organizer | Bank Account & PromptPay | ใหม่ |
| Admin | Dashboard / Organizer Approval Queue / Detail | ใหม่ |
| Admin | Content Report Review | ใหม่ |
| Cross-cutting | Consent modal/page | ใหม่ |

Permission/role impact:
- Guest: browse trip, view detail, register, login
- Traveler: profile, booking, payment upload, my bookings, organizer upgrade request
- Organizer Approved: สิทธิ์ traveler ทั้งหมด + organizer portal
- Admin: organizer approval, content report review, admin reports
- Organizer Pending/Rejected: ยังเข้า organizer portal ไม่ได้

Responsive/interaction impact:
- ต้องรองรับ mobile web และ desktop
- ฟอร์มจองและอัปโหลดสลิปต้องใช้งานง่ายบนมือถือ
- หน้า booking management ต้องอ่านข้อมูลจำนวนมากและต้องมี status badge/filter
- หน้า approval เอกสารต้องรองรับ preview ไฟล์จาก local storage อย่างปลอดภัย
- ต้องแยกชัดเจนว่า remark ภายในไม่แสดงต่อ traveler
- ต้องมี empty/loading/error states ทุกหน้าหลัก
- cut-off time และวันเวลาใช้ ICT (UTC+7) ทั้งระบบ

```mermaid
flowchart TD
    Home[Home] --> Search[Trip Search]
    Search --> Detail[Trip Detail]
    Detail --> Login[Login/Register]
    Login --> MemberDash[Member Dashboard]
    MemberDash --> Profile[Profile Settings]
    MemberDash --> MyBookings[My Bookings]
    MemberDash --> Upgrade[Organizer Upgrade Request]
    MyBookings --> BookingDetail[Booking Detail / Payment Upload]
    Upgrade -->|Approved| OrganizerDash[Organizer Dashboard]
    Upgrade -->|Pending/Rejected| UpgradeStatus[Request Status]

    OrganizerDash --> TripList[Trip List]
    TripList --> TripEdit[Trip Create/Edit]
    TripEdit --> Package[Package Management]
    TripEdit --> Cost[Cost & Price]
    OrganizerDash --> BookingMgmt[Booking Management]
    OrganizerDash --> Bank[Bank Account & PromptPay]
    BookingMgmt --> TravelerDetail[Traveler Detail / Remarks]

    AdminDash[Admin Dashboard] --> ApprovalQueue[Organizer Approval Queue]
    ApprovalQueue --> ApprovalDetail[Approval Detail]
    AdminDash --> ReportQueue[Content Report Review]
```

```mermaid
flowchart TD
    Guest[Guest] -->|register/login| Traveler[Traveler]
    Traveler -->|submit organizer request| Pending[Organizer Pending]
    Pending -->|approved by admin| Organizer[Organizer Approved]
    Pending -->|rejected by admin| Rejected[Organizer Rejected]

    Traveler -->|access organizer pages| Denied1[Access Denied]
    Pending -->|access organizer pages| Denied2[Access Denied]
    Organizer -->|access organizer pages| OrganizerPortal[Organizer Portal]
    Admin[Admin] --> AdminConsole[Admin Console]
```

## 7. Batch Job & Notification Impact

### Batch Job / Scheduled Task

| Job / Trigger | Type | Impact | Detail |
| --- | --- | --- | --- |
| Payment reminder to traveler | Scheduled | New | เตือนให้นักท่องเที่ยวชำระเงินหลังจอง |
| Payment proof reminder to traveler | Scheduled | New | เตือนส่งหลักฐานการชำระเงิน |
| Booking review reminder to organizer | Scheduled | New | เตือนผู้จัดให้ตรวจสอบ/อนุมัติ booking |
| Pre-trip reminder | Scheduled | New | เตือนก่อนวันเดินทาง |
| Cut-off / close reminder to organizer | Scheduled | New | เตือนผู้จัดเมื่อใกล้วันเดินทางหรือเต็ม |
| Auto state close by cut-off | ทั้งปิดอัตโนมัติและส่งแจ้งเตือน | ทั้งปิดอัตโนมัติและส่งแจ้งเตือน | requirement ระบุเตือนให้ปิดรับจอง แต่ยังไม่ยืนยันว่าระบบปิดอัตโนมัติหรือไม่ |

### Notification / Event

| Event | Recipient | Channel | Impact |
| --- | --- | --- | --- |
| สมัครสำเร็จ | นักท่องเที่ยว/ผู้จัด | Email, In-app | New |
| ขออัปเกรดเป็นผู้จัดทัวร์ | Admin, ผู้ขอ | Email, In-app | New |
| อนุมัติ/ปฏิเสธผู้จัดทัวร์ | ผู้ขอ | Email, In-app | New |
| สร้าง booking | นักท่องเที่ยว, ผู้จัด | Email, In-app | New |
| รอชำระเงิน | นักท่องเที่ยว | Email, In-app | New |
| ส่งหลักฐานชำระเงินแล้ว | ผู้จัด | Email, In-app | New |
| ผู้จัดอัปเดตสถานะชำระเงิน | นักท่องเที่ยว | Email, In-app | New |
| booking ได้รับอนุมัติ | นักท่องเที่ยว, ผู้จัด | Email, In-app | New |
| booking ถูกปฏิเสธ | นักท่องเที่ยว, ผู้จัด | Email, In-app | New |
| ทริปถูกปิด/ยกเลิก | นักท่องเที่ยวที่เกี่ยวข้อง, ผู้จัด | Email, In-app | New |
| เตือนก่อนวันเดินทาง | นักท่องเที่ยว, ผู้จัด | Email, In-app | New |
| refund status changed | นักท่องเที่ยว, ผู้จัด | Email, In-app | New |

```mermaid
sequenceDiagram
    participant Scheduler
    participant BE as TRIP Backend API
    participant DB as PostgreSQL
    participant SMTP as Taximail SMTP

    Scheduler->>BE: Trigger scheduled jobs
    BE->>DB: Query bookings / trips by due date and status
    DB-->>BE: candidate records
    BE->>DB: create notifications
    BE->>SMTP: send email reminders
    SMTP-->>BE: send result
    BE->>DB: log email_notification_logs
```

ผลกระทบสำคัญ:
- จาก BR เดิมระบุ _No batch job_ แต่ Discovery ระบุว่าต้องมี auto reminder jobs → ขอบเขตเปลี่ยน ต้องเพิ่ม scheduler/cron
- ต้องกำหนด cron time, retry policy, duplicate prevention, timezone ICT
- ต้องมี idempotency ป้องกันส่งอีเมลซ้ำใน reminder jobs

## 8. Report & Support Operation Impact

### Report / Dashboard Impact

| Audience | Report / Dashboard | Impact | Detail |
| --- | --- | --- | --- |
| Organizer | ยอดจองแยกตามทริป | New | จำนวน booking ต่อ trip |
| Organizer | จำนวนผู้จอง/จำนวนที่นั่งคงเหลือ | New | ติดตาม capacity รวมทั้งทริป |
| Organizer | ยอดชำระเงินและสถานะการชำระเงิน | New | pending/submitted/verified/rejected |
| Organizer | ต้นทุน/รายได้/กำไรต่อทริป | New | คำนวณจาก trip_cost_items และ trip_packages/bookings |
| Organizer | รายการ refund และสถานะคืนเงิน | New | ระดับรายการต่อ booking พร้อมยอดเงิน |
| Admin | รายงาน performance ของผู้จัดทัวร์ | New | booking, payment, approval, refund, operation responsiveness |
| Admin | Queue งานอนุมัติผู้จัด | New | SLA งาน onboarding |
| Admin | Queue report content | New | moderation backlog |

### Support Operation Impact

| Operation Area | Impact | Detail |
| --- | --- | --- |
| Admin approval | New workload | ตรวจเอกสาร organizer request และบันทึกผลอนุมัติ/ปฏิเสธ |
| Content moderation | New workload | รับเรื่อง report content แล้วย้อนตรวจ |
| Customer support | New workload | ตอบคำถามสมัครสมาชิก, login, reset password, booking/payment/refund |
| Payment dispute handling | New workload | กรณีสลิปไม่ครบ, ผู้จัดไม่อัปเดต, refund ล่าช้า |
| File management | New workload | ดูแล local storage capacity, backup, file permission |
| Audit / compliance support | New workload | รองรับการตรวจสอบ consent, access to health/bank/id data |

```mermaid
flowchart LR
    DB[(PostgreSQL)] --> R1[Organizer Trip Report]
    DB --> R2[Payment Status Report]
    DB --> R3[Refund Tracking Report]
    DB --> R4[Admin Organizer Performance]
    DB --> O1[Approval Queue]
    DB --> O2[Content Report Queue]
    DB --> O3[Support Investigation]
```

## 9. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| ผู้จัดอัปเดตสถานะการชำระเงินล่าช้า ทำให้ booking ค้าง | High | High | reminder job, dashboard งานค้าง, SLA operation |
| ข้อมูลอ่อนไหวรั่วไหลจาก health/national ID/bank docs | Med | High | RBAC, secure file access via backend, encryption at rest เข้ารหัสทั้งฐานข้อมูลและไฟล์เอกสาร, audit log บันทึกเมื่อมีการดูข้อมูลอ่อนไหว/บันทึกเมื่อมีการดาวน์โหลดไฟล์เอกสาร/บันทึกเมื่อมีการแก้ไขข้อมูลอ่อนไหว/บันทึกเมื่อมีการลบข้อมูล/เอกสาร |
| Local file storage เต็ม/backup ไม่พอ ทำให้ไฟล์หาย | Med | High | capacity planning, backup policy, file retention, monitoring disk usage |
| Social login integration มีปัญหา/เปลี่ยนนโยบาย provider | Med | Med | รองรับ email/password เป็น fallback |
| Refund process ไม่ชัดหรือคืนเงินล่าช้าเกิดข้อพิพาท | Med | High | เก็บ refund status/date/amount, แจ้งเตือน, policy ชัดเจน |
| Search performance ช้าเมื่อจำนวนทริปเพิ่ม | Med | Med | index ตาม filter หลัก, pagination, query tuning |
| Admin approval backlog ทำให้ผู้จัด onboarding ช้า | Med | Med | approval queue, notification, KPI ระยะเวลาพิจารณา |
| Manual content moderation ไม่ทัน | Low | Med | report queue, priority handling, basic moderation workflow |
| แก้ไขทริปหลังมี booking กระทบความเข้าใจลูกค้า | Med | Med | จำกัด field ที่แก้ได้หลังมี booking, notify affected travelers |
| Scheduled reminder ส่งซ้ำหรือผิดเวลา | Med | Med | idempotency key, ICT timezone standard, send log deduplication |

```mermaid
quadrantChart
    title Risk Matrix
    x-axis Low Likelihood --> High Likelihood
    y-axis Low Impact --> High Impact
    quadrant-1 Monitor
    quadrant-2 Mitigate
    quadrant-3 Accept
    quadrant-4 Escalate
    "ชำระเงินค้างเพราะผู้จัดอัปเดตช้า": [0.85, 0.92]
    "ข้อมูลอ่อนไหวรั่วไหล": [0.58, 0.95]
    "Local file storage failure": [0.55, 0.88]
    "Refund dispute": [0.6, 0.86]
    "Search performance": [0.52, 0.6]
    "Admin approval backlog": [0.48, 0.58]
    "Trip edit after booking confusion": [0.5, 0.56]
    "Reminder duplicated/wrong time": [0.45, 0.5]
    "Social login issue": [0.42, 0.48]
    "Content moderation delay": [0.3, 0.45]
```

## 10. Assumptions & Open Issues

- Assumptions:
  - ใช้ช่องทางสมัคร/เข้าสู่ระบบเหมือนกันทุกบทบาท: Email + Password, Google Login, Facebook Login
  - ผู้ใช้เริ่มจากบทบาทนักท่องเที่ยว และต้องได้รับอนุมัติจาก admin ก่อนจึงเป็น organizer
  - 1 trip รองรับ 1 วันเดินทาง
  - 1 booking = 1 traveler เท่านั้น
  - จำนวนที่นั่งจำกัดรวมทั้งทริป ไม่แยกต่อ package
  - การชำระเงินเฟสแรกเป็น full payment only
  - ผู้จัดตรวจสอบหลักฐานการชำระเงินเองทั้งหมด
  - PromptPay QR เป็นแบบคงที่ ไม่ระบุยอดเงิน
  - ระบบใช้เวลา ICT (UTC+7) สำหรับ cut-off, reminder, display
  - ใช้ local file storage ทั้งหมดในเฟสแรก
  - Email provider คือ Taximail SMTP
  - password_hash ใช้ bcrypt
  - service fee 3% ยังไม่เก็บจริงในเฟสแรก

- Open Issues:
  - เข้ารหัสระดับ application สำหรับ field สำคัญ และเข้ารหัสไฟล์แยก วิธี encrypt ข้อมูลอ่อนไหวใน PostgreSQL และไฟล์เอกสาร
  - ไม่ backup ในเฟสนี้ นโยบาย backup/restore สำหรับ local file storage
  - 90 วัน retention period ของ payment proof, organizer documents, health data
  - เตือนก่อน cut-off, เตือนชำระเงิน, เตือนทริปใกล้ออกเดินทาง
โดยเตือนล่วงหน้า 1 วัน รายละเอียด cron schedule ของ reminder แต่ละประเภท
  - ทั้งปิดอัตโนมัติและส่งแจ้งเตือน กติกาว่าระบบจะปิด trip อัตโนมัติเมื่อเลย cut-off หรือเพียงเตือนผู้จัด
  - สมัครสมาชิกสำเร็จ/ยืนยันอีเมล/จองทริปสำเร็จ/รอผู้จัดอนุมัติ/อนุมัติการจอง/ไม่อนุมัติการจอง/แจ้งเตือนชำระเงิน/ยืนยันรับชำระเงิน/เตือนก่อน cut-off/เตือนก่อนวันเดินทาง/รีเซ็ตรหัสผ่าน template เนื้อหาอีเมลแต่ละ event
  - ให้ผู้ใช้ยืนยันการเชื่อมบัญชีเอง error handling / account linking กรณี email ซ้ำข้าม social login providers
  - ไม่ต้อง audit ระดับ field ในเฟสนี้ auditing requirement ระดับ field access สำหรับข้อมูลสุขภาพ/เลขบัตร/เอกสาร
  - รายงานได้ทุกหมวด และ SLA ตรวจสอบ 3-5 วัน content report categories และ SLA การตรวจสอบ
  - จำนวนทริปที่สร้าง/จำนวนการจองทั้งหมด/ยอดขายรวม/อัตราการยกเลิก/คะแนนรีวิว/ความพึงพอใจ วิธีคำนวณรายงาน performance ของผู้จัดสำหรับ admin
  - ลบถาวรเมื่อครบ retention กลยุทธ์ archive/cleanup notification และ email logs
  - จำกัดนามสกุลไฟล์ที่อนุญาต/ตรวจ MIME type/ไฟล์จริง/จำกัดขนาดไฟล์/เปลี่ยนชื่อไฟล์และห้าม execute โดยตรง mechanism ป้องกัน malicious file upload

```mermaid
mindmap
  root((Open Issues))
    Security
      Encryption at rest
      Audit access log
      File upload validation
    Operations
      Backup restore local storage
      Content moderation SLA
      Refund handling SLA
    Batch
      Cron schedule
      Auto close by cut-off
      Duplicate reminder prevention
    API
      Social account linking
      Email template contract
    Data
      Retention period
      Log archive strategy
      Organizer performance formula
```

## 11. Integration Diagram (Full Overview)

```mermaid
flowchart LR
    Traveler([นักท่องเที่ยว])
    Organizer([ผู้จัดทัวร์])
    Admin([Admin])

    FE[TRIP Frontend Web\nPublic + Member + Organizer + Admin]
    BE[TRIP Backend API\nNode]
    DB[(PostgreSQL)]
    FS[(Local File Storage)]
    Google[Google Login]
    Facebook[Facebook Login]
    SMTP[Taximail SMTP]
    QR[PromptPay QR Generator\nsoldair/node-qrcode]
    Scheduler[Cron / Scheduled Jobs]

    Traveler -->|HTTPS| FE
    Organizer -->|HTTPS| FE
    Admin -->|HTTPS| FE

    FE -->|REST/JSON| BE
    BE -->|SQL| DB
    BE -->|File read/write| FS
    BE -->|OAuth/HTTPS| Google
    BE -->|OAuth/HTTPS| Facebook
    BE -->|SMTP| SMTP
    BE -->|Library call| QR
    Scheduler -->|Trigger jobs| BE

    BE -->|notifications data| DB
    BE -->|email logs| DB
    BE -->|booking/trip/payment/refund data| DB
```