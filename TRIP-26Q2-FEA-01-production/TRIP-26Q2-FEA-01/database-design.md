---
id: TRIP-26Q2-FEA-01
type: database_design
title: Database Design — Tripder
product_id: TRIP
status: draft
created_at: 2026-05-30
updated_at: 2026-05-30
---

# Database Design: Tripder

## Overview
เอกสารนี้ออกแบบโครงสร้างฐานข้อมูล PostgreSQL สำหรับระบบสมาชิก โปรไฟล์ การขออัปเกรดเป็นผู้จัดทัวร์ การสร้างทริป การจอง การชำระเงิน การคืนเงิน การแจ้งเตือน และการรายงานเบื้องต้นของ Tripder ในเฟสแรก  
ข้อมูลรองรับบทบาทนักท่องเที่ยว ผู้จัดทัวร์ และ admin พร้อมเก็บข้อมูลอ่อนไหว/consent และรองรับการขยายไปสู่ service fee 3% ในอนาคตโดยยังไม่เรียกเก็บจริงในเฟสนี้

## ER Diagram

```mermaid
erDiagram
    users {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar auth_provider
        varchar role
        varchar organizer_status
        boolean email_verified
        timestamptz created_at
        timestamptz updated_at
    }

    user_profiles {
        bigint id PK
        bigint user_id FK
        varchar first_name
        varchar last_name
        varchar phone
        date date_of_birth
        varchar emergency_phone
        varchar emergency_relation
        text medical_condition
        timestamptz created_at
        timestamptz updated_at
    }

    user_auth_identities {
        bigint id PK
        bigint user_id FK
        varchar provider
        varchar provider_user_id UK
        varchar provider_email
        boolean is_primary
        timestamptz linked_at
    }

    user_consents {
        bigint id PK
        bigint user_id FK
        varchar consent_type
        varchar consent_version
        timestamptz accepted_at
    }

    organizer_requests {
        bigint id PK
        bigint user_id FK
        varchar status
        timestamptz submitted_at
        timestamptz reviewed_at
        bigint reviewed_by FK
        text rejection_reason
        timestamptz created_at
        timestamptz updated_at
    }

    organizer_request_documents {
        bigint id PK
        bigint organizer_request_id FK
        varchar document_type
        bigint file_asset_id FK
        timestamptz created_at
    }

    bank_accounts {
        bigint id PK
        bigint user_id FK
        varchar account_name
        varchar bank_name
        varchar branch_name
        varchar account_type
        varchar account_number
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    promptpay_profiles {
        bigint id PK
        bigint user_id FK
        varchar promptpay_type
        varchar promptpay_value
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    trips {
        bigint id PK
        bigint organizer_user_id FK
        varchar title
        varchar activity_type
        varchar destination_name
        varchar meeting_point
        varchar google_map_url
        date travel_date
        timestamptz cutoff_at
        integer capacity
        integer min_age
        varchar status
        text description
        text preparation_items
        timestamptz created_at
        timestamptz updated_at
    }

    trip_images {
        bigint id PK
        bigint trip_id FK
        bigint file_asset_id FK
        integer sort_order
        timestamptz created_at
    }

    trip_packages {
        bigint id PK
        bigint trip_id FK
        varchar name
        numeric price_per_person
        text included_text
        text excluded_text
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    trip_booking_requirements {
        bigint id PK
        bigint trip_id FK
        boolean require_national_id
        boolean require_experience
        boolean require_equipment_size
        boolean require_food_allergy
        boolean require_food_preference
        integer min_age_override
        timestamptz created_at
        timestamptz updated_at
    }

    trip_policies {
        bigint id PK
        bigint trip_id FK
        text refund_policy_text
        text risk_policy_text
        text pdpa_policy_text
        text health_consent_text
        timestamptz created_at
        timestamptz updated_at
    }

    cost_master_items {
        bigint id PK
        bigint organizer_user_id FK
        varchar name
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    trip_cost_items {
        bigint id PK
        bigint trip_id FK
        bigint cost_master_item_id FK
        varchar item_name
        numeric amount
        timestamptz created_at
        timestamptz updated_at
    }

    bookings {
        bigint id PK
        bigint user_id FK
        bigint trip_id FK
        bigint trip_package_id FK
        varchar booking_status
        varchar payment_status
        numeric total_amount
        numeric service_fee_amount
        timestamptz booked_at
        timestamptz approved_at
        timestamptz rejected_at
        timestamptz created_at
        timestamptz updated_at
    }

    booking_traveler_details {
        bigint id PK
        bigint booking_id FK
        varchar first_name
        varchar last_name
        varchar phone
        varchar email
        varchar emergency_phone
        varchar emergency_relation
        text medical_condition
        varchar national_id
        text activity_experience
        varchar equipment_size
        text food_allergy
        varchar food_preference
        integer age_years
        timestamptz created_at
        timestamptz updated_at
    }

    booking_consents {
        bigint id PK
        bigint booking_id FK
        varchar consent_type
        varchar consent_version
        timestamptz accepted_at
    }

    payment_records {
        bigint id PK
        bigint booking_id FK
        varchar payment_method
        bigint proof_file_asset_id FK
        timestamptz submitted_at
        timestamptz verified_at
        timestamptz rejected_at
        text rejection_reason
        bigint reviewed_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    booking_remarks {
        bigint id PK
        bigint booking_id FK
        bigint organizer_user_id FK
        text remark_text
        timestamptz created_at
    }

    user_remarks {
        bigint id PK
        bigint target_user_id FK
        bigint organizer_user_id FK
        text remark_text
        timestamptz created_at
    }

    refunds {
        bigint id PK
        bigint booking_id FK
        varchar refund_status
        numeric refund_amount
        timestamptz refunded_at
        timestamptz created_at
        timestamptz updated_at
    }

    notifications {
        bigint id PK
        bigint recipient_user_id FK
        varchar channel
        varchar event_type
        varchar title
        text message
        boolean is_read
        varchar related_entity_type
        bigint related_entity_id
        timestamptz created_at
        timestamptz read_at
    }

    email_notification_logs {
        bigint id PK
        bigint recipient_user_id FK
        varchar recipient_email
        varchar template_code
        varchar send_status
        text provider_response
        timestamptz sent_at
        timestamptz created_at
    }

    content_reports {
        bigint id PK
        bigint reporter_user_id FK
        bigint trip_id FK
        varchar reason
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }

    file_assets {
        bigint id PK
        varchar owner_type
        bigint owner_id
        varchar category
        varchar storage_disk
        varchar file_name
        varchar file_path
        varchar mime_type
        bigint file_size
        timestamptz created_at
    }

    audit_logs {
        bigint id PK
        bigint actor_user_id FK
        varchar action_type
        varchar entity_type
        bigint entity_id
        text detail
        timestamptz created_at
    }

    users ||--|| user_profiles : "has"
    users ||--o{ user_auth_identities : "links"
    users ||--o{ user_consents : "accepts"
    users ||--o{ organizer_requests : "submits"
    users ||--o{ organizer_requests : "reviews"
    organizer_requests ||--o{ organizer_request_documents : "has"
    organizer_request_documents }o--|| file_assets : "uses"
    users ||--o{ bank_accounts : "owns"
    users ||--o{ promptpay_profiles : "owns"
    users ||--o{ trips : "creates"
    trips ||--o{ trip_images : "has"
    trip_images }o--|| file_assets : "uses"
    trips ||--o{ trip_packages : "contains"
    trips ||--|| trip_booking_requirements : "has"
    trips ||--|| trip_policies : "has"
    users ||--o{ cost_master_items : "owns"
    trips ||--o{ trip_cost_items : "has"
    cost_master_items ||--o{ trip_cost_items : "reused_by"
    users ||--o{ bookings : "makes"
    trips ||--o{ bookings : "receives"
    trip_packages ||--o{ bookings : "selected_by"
    bookings ||--|| booking_traveler_details : "has"
    bookings ||--o{ booking_consents : "accepts"
    bookings ||--o{ payment_records : "has"
    payment_records }o--|| file_assets : "uses"
    users ||--o{ payment_records : "reviews"
    bookings ||--o{ booking_remarks : "has"
    users ||--o{ booking_remarks : "writes"
    users ||--o{ user_remarks : "receives"
    users ||--o{ user_remarks : "writes"
    bookings ||--o{ refunds : "has"
    users ||--o{ notifications : "receives"
    users ||--o{ email_notification_logs : "receives"
    users ||--o{ content_reports : "submits"
    trips ||--o{ content_reports : "receives"
    users ||--o{ audit_logs : "acts"
```

## Tables

### `users`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสผู้ใช้ |
| email | VARCHAR(255) | NOT NULL, UNIQUE | "admin@tripder.com" | อีเมลหลัก |
| password_hash | VARCHAR(255) | NULL | "$2b$12$abcdefghijklmnopqrstuv" | bcrypt hash |
| auth_provider | VARCHAR(30) | NOT NULL, DEFAULT 'email' | "email" | provider หลัก |
| role | VARCHAR(20) | NOT NULL, DEFAULT 'traveler' | "admin" | บทบาทระบบ |
| organizer_status | VARCHAR(20) | NOT NULL, DEFAULT 'none' | "approved" | สถานะผู้จัด |
| email_verified | BOOLEAN | NOT NULL, DEFAULT FALSE | true | สถานะยืนยันอีเมล |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 09:00:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 09:00:00+07" | วันที่แก้ไข |

**Indexes:**
- `uq_users_email` ON `(email)` — ป้องกันอีเมลซ้ำ
- `idx_users_role` ON `(role)` — เร่ง query ตามบทบาท
- `idx_users_organizer_status` ON `(organizer_status)` — เร่งคิวผู้จัด

**Notes:** role ใช้ค่า `traveler`, `organizer`, `admin`

---

### `user_profiles`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสโปรไฟล์ |
| user_id | BIGINT | NOT NULL, UNIQUE, FK -> users.id | 1 | อ้างอิงผู้ใช้ |
| first_name | VARCHAR(120) | NOT NULL | "System" | ชื่อ |
| last_name | VARCHAR(120) | NOT NULL | "Admin" | นามสกุล |
| phone | VARCHAR(30) | NOT NULL | "0811111111" | เบอร์โทร |
| date_of_birth | DATE | NULL | "1990-01-01" | วันเกิด |
| emergency_phone | VARCHAR(30) | NULL | "0899999999" | เบอร์ฉุกเฉิน |
| emergency_relation | VARCHAR(120) | NULL | "พี่สาว" | ความสัมพันธ์ |
| medical_condition | TEXT | NULL | "ไม่มี" | โรคประจำตัว |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 09:00:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 09:00:00+07" | วันที่แก้ไข |

**Indexes:**
- `uq_user_profiles_user_id` ON `(user_id)` — one-to-one profile
- `idx_user_profiles_phone` ON `(phone)` — ค้นหาจากเบอร์โทร

**Notes:** ใช้เป็น reusable booking data

---

### `user_auth_identities`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส identity |
| user_id | BIGINT | NOT NULL, FK -> users.id | 2 | ผู้ใช้ |
| provider | VARCHAR(30) | NOT NULL | "google" | social provider |
| provider_user_id | VARCHAR(255) | NOT NULL, UNIQUE | "google-oauth2-10001" | รหัสจาก provider |
| provider_email | VARCHAR(255) | NULL | "organizer@tripder.com" | อีเมลจาก provider |
| is_primary | BOOLEAN | NOT NULL, DEFAULT FALSE | true | เป็น identity หลัก |
| linked_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 09:05:00+07" | วันที่เชื่อม |

**Indexes:**
- `uq_user_auth_identities_provider_user_id` ON `(provider_user_id)` — กัน identity ซ้ำ
- `idx_user_auth_identities_user_id` ON `(user_id)` — lookup identities ต่อ user
- `idx_user_auth_identities_provider_email` ON `(provider_email)` — ช่วย account linking

**Notes:** รองรับ Google/Facebook/Email identity

---

### `user_consents`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส consent |
| user_id | BIGINT | NOT NULL, FK -> users.id | 3 | ผู้ใช้ |
| consent_type | VARCHAR(50) | NOT NULL | "pdpa" | ประเภท consent |
| consent_version | VARCHAR(20) | NOT NULL | "v1.0" | เวอร์ชัน |
| accepted_at | TIMESTAMPTZ | NOT NULL | "2026-05-30 09:15:00+07" | วันที่ยอมรับ |

**Indexes:**
- `idx_user_consents_user_id` ON `(user_id)` — ดึง consent ต่อ user
- `idx_user_consents_type_version` ON `(consent_type, consent_version)` — ตรวจเวอร์ชัน

**Notes:** ใช้กับ consent ตอนสมัครสมาชิก

---

### `organizer_requests`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสคำขอ |
| user_id | BIGINT | NOT NULL, FK -> users.id | 2 | ผู้ขอ |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'draft' | "approved" | สถานะคำขอ |
| submitted_at | TIMESTAMPTZ | NULL | "2026-05-30 10:00:00+07" | วันที่ส่งคำขอ |
| reviewed_at | TIMESTAMPTZ | NULL | "2026-05-30 12:00:00+07" | วันที่พิจารณา |
| reviewed_by | BIGINT | NULL, FK -> users.id | 1 | ผู้พิจารณา |
| rejection_reason | TEXT | NULL | "ไม่อนุญาตให้เข้าใช้" | เหตุผลปฏิเสธ |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 10:00:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 12:00:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_organizer_requests_user_id` ON `(user_id)` — ดูคำขอของผู้ใช้
- `idx_organizer_requests_status` ON `(status)` — approval queue
- `idx_organizer_requests_reviewed_by` ON `(reviewed_by)` — audit reviewer

**Notes:** status ใช้ค่า `draft`, `submitted`, `approved`, `rejected`

---

### `organizer_request_documents`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสเอกสาร |
| organizer_request_id | BIGINT | NOT NULL, FK -> organizer_requests.id | 1 | คำขอที่เกี่ยวข้อง |
| document_type | VARCHAR(50) | NOT NULL | "national_id_card" | ประเภทเอกสาร |
| file_asset_id | BIGINT | NOT NULL, FK -> file_assets.id | 1 | ไฟล์เอกสาร |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 10:01:00+07" | วันที่สร้าง |

**Indexes:**
- `idx_organizer_request_documents_request_id` ON `(organizer_request_id)` — ดึงเอกสารต่อคำขอ
- `idx_organizer_request_documents_type` ON `(document_type)` — filter ประเภทเอกสาร

**Notes:** file storage provider เป็น local file storage ของระบบเว็บ

---

### `bank_accounts`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสบัญชีธนาคาร |
| user_id | BIGINT | NOT NULL, FK -> users.id | 2 | เจ้าของบัญชี |
| account_name | VARCHAR(255) | NOT NULL | "Adventure Guide Co., Ltd." | ชื่อบัญชี |
| bank_name | VARCHAR(120) | NOT NULL | "Kasikornbank" | ธนาคาร |
| branch_name | VARCHAR(120) | NULL | "Siam Square" | สาขา |
| account_type | VARCHAR(50) | NOT NULL | "savings" | ประเภทบัญชี |
| account_number | VARCHAR(50) | NOT NULL | "1234567890" | เลขบัญชี |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | true | สถานะใช้งาน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 12:10:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 12:10:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_bank_accounts_user_id` ON `(user_id)` — ดึงบัญชีของผู้จัด
- `idx_bank_accounts_active` ON `(user_id, is_active)` — เลือกบัญชี active

**Notes:** ข้อมูลเลขบัญชีควรเข้ารหัสระดับ application ในระบบจริง

---

### `promptpay_profiles`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส promptpay |
| user_id | BIGINT | NOT NULL, FK -> users.id | 2 | เจ้าของ |
| promptpay_type | VARCHAR(30) | NOT NULL | "phone" | ประเภท identifier |
| promptpay_value | VARCHAR(50) | NOT NULL | "0812345678" | ค่า promptpay |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | true | สถานะใช้งาน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 12:11:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 12:11:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_promptpay_profiles_user_id` ON `(user_id)` — ดึง promptpay ของผู้จัด
- `idx_promptpay_profiles_active` ON `(user_id, is_active)` — เลือก active profile

**Notes:** generate QR on the fly จาก payload ไม่เก็บรูป QR ถาวร

---

### `trips`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสทริป |
| organizer_user_id | BIGINT | NOT NULL, FK -> users.id | 2 | ผู้จัด |
| title | VARCHAR(255) | NOT NULL | "Khao Yai Trail Adventure" | ชื่อทริป |
| activity_type | VARCHAR(100) | NOT NULL | "hiking" | ประเภทกิจกรรม |
| destination_name | VARCHAR(255) | NOT NULL | "Khao Yai National Park" | สถานที่ |
| meeting_point | VARCHAR(255) | NOT NULL | "PTT Bangna KM.8" | จุดนัดหมาย |
| google_map_url | TEXT | NULL | "https://maps.google.com/?q=14.4391,101.3725" | ลิงก์แผนที่ |
| travel_date | DATE | NOT NULL | "2026-09-20" | วันเดินทาง |
| cutoff_at | TIMESTAMPTZ | NOT NULL | "2026-09-19 09:00:00+07" | เวลาปิดรับจอง |
| capacity | INTEGER | NOT NULL | 20 | จำนวนรับรวม |
| min_age | INTEGER | NOT NULL, DEFAULT 20 | 20 | อายุขั้นต่ำ |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'draft' | "open" | สถานะทริป |
| description | TEXT | NULL | "One-day hiking trip for beginner to intermediate travelers." | คำอธิบาย |
| preparation_items | TEXT | NULL | "Backpack, water, trail shoes" | สิ่งที่ต้องเตรียม |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:00:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:00:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_trips_organizer_user_id` ON `(organizer_user_id)` — ทริปของผู้จัด
- `idx_trips_status_travel_date_cutoff_at` ON `(status, travel_date, cutoff_at)` — browse/search
- `idx_trips_activity_type_destination_name` ON `(activity_type, destination_name)` — filter หลัก

**Notes:** 1 trip = 1 travel date

---

### `trip_images`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสรูป |
| trip_id | BIGINT | NOT NULL, FK -> trips.id | 1 | ทริป |
| file_asset_id | BIGINT | NOT NULL, FK -> file_assets.id | 4 | ไฟล์รูป |
| sort_order | INTEGER | NOT NULL, DEFAULT 1 | 1 | ลำดับรูป |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:01:00+07" | วันที่สร้าง |

**Indexes:**
- `idx_trip_images_trip_id` ON `(trip_id)` — ดึงรูปของทริป
- `idx_trip_images_trip_id_sort_order` ON `(trip_id, sort_order)` — เรียงรูป

**Notes:** แนะนำบังคับ one file per row

---

### `trip_packages`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสแพ็กเกจ |
| trip_id | BIGINT | NOT NULL, FK -> trips.id | 1 | ทริป |
| name | VARCHAR(120) | NOT NULL | "Standard Package" | ชื่อแพ็กเกจ |
| price_per_person | NUMERIC(12,2) | NOT NULL | 2500.00 | ราคาต่อคน |
| included_text | TEXT | NULL | "Transport, guide, lunch" | สิ่งที่รวม |
| excluded_text | TEXT | NULL | "Personal insurance" | สิ่งที่ไม่รวม |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | true | สถานะใช้งาน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:02:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:02:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_trip_packages_trip_id` ON `(trip_id)` — ดึงแพ็กเกจต่อทริป
- `idx_trip_packages_trip_id_active` ON `(trip_id, is_active)` — เลือกแพ็กเกจ active

**Notes:** จำนวนที่นั่งไม่แยกตามแพ็กเกจในเฟสแรก

---

### `trip_booking_requirements`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส requirement |
| trip_id | BIGINT | NOT NULL, UNIQUE, FK -> trips.id | 1 | ทริป |
| require_national_id | BOOLEAN | NOT NULL, DEFAULT FALSE | true | ต้องใช้เลขบัตร |
| require_experience | BOOLEAN | NOT NULL, DEFAULT FALSE | true | ต้องใช้ประสบการณ์ |
| require_equipment_size | BOOLEAN | NOT NULL, DEFAULT FALSE | true | ต้องใช้ไซซ์อุปกรณ์ |
| require_food_allergy | BOOLEAN | NOT NULL, DEFAULT FALSE | true | ต้องถามแพ้อาหาร |
| require_food_preference | BOOLEAN | NOT NULL, DEFAULT FALSE | true | ต้องถามรูปแบบอาหาร |
| min_age_override | INTEGER | NULL | 25 | อายุขั้นต่ำเพิ่มเติม |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:03:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:03:00+07" | วันที่แก้ไข |

**Indexes:**
- `uq_trip_booking_requirements_trip_id` ON `(trip_id)` — one-to-one trip rule

**Notes:** ใช้ร่วมกับ min_age กลางของระบบ

---

### `trip_policies`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส policy |
| trip_id | BIGINT | NOT NULL, UNIQUE, FK -> trips.id | 1 | ทริป |
| refund_policy_text | TEXT | NOT NULL | "Traveler cancellation follows organizer policy; organizer cancellation refunds full amount." | นโยบายคืนเงิน |
| risk_policy_text | TEXT | NOT NULL | "Participants must accept adventure activity risks before booking." | นโยบายความเสี่ยง |
| pdpa_policy_text | TEXT | NOT NULL | "Personal data is collected for booking and trip operation." | ข้อความ PDPA |
| health_consent_text | TEXT | NOT NULL | "Traveler consents to provide health data for trip safety." | ข้อความข้อมูลสุขภาพ |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:04:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:04:00+07" | วันที่แก้ไข |

**Indexes:**
- `uq_trip_policies_trip_id` ON `(trip_id)` — one-to-one trip policy

**Notes:** เก็บข้อความ snapshot รายทริป

---

### `cost_master_items`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส cost master |
| organizer_user_id | BIGINT | NOT NULL, FK -> users.id | 2 | เจ้าของ |
| name | VARCHAR(120) | NOT NULL | "Transport Van" | ชื่อรายการ |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | true | สถานะใช้งาน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:05:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:05:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_cost_master_items_organizer_user_id` ON `(organizer_user_id)` — รายการของผู้จัด
- `idx_cost_master_items_owner_active` ON `(organizer_user_id, is_active)` — เลือก active items

**Notes:** master data reusable ต่อ organizer

---

### `trip_cost_items`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสต้นทุน |
| trip_id | BIGINT | NOT NULL, FK -> trips.id | 1 | ทริป |
| cost_master_item_id | BIGINT | NULL, FK -> cost_master_items.id | 1 | อ้างอิง master |
| item_name | VARCHAR(120) | NOT NULL | "Transport Van" | ชื่อรายการต้นทุน |
| amount | NUMERIC(12,2) | NOT NULL | 8000.00 | จำนวนเงิน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:06:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 13:06:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_trip_cost_items_trip_id` ON `(trip_id)` — คำนวณต้นทุนต่อทริป
- `idx_trip_cost_items_cost_master_item_id` ON `(cost_master_item_id)` — trace reuse

**Notes:** item_name เป็น snapshot เผื่อ master เปลี่ยนชื่อภายหลัง

---

### `bookings`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส booking |
| user_id | BIGINT | NOT NULL, FK -> users.id | 3 | ผู้จอง |
| trip_id | BIGINT | NOT NULL, FK -> trips.id | 1 | ทริป |
| trip_package_id | BIGINT | NOT NULL, FK -> trip_packages.id | 1 | แพ็กเกจที่เลือก |
| booking_status | VARCHAR(20) | NOT NULL, DEFAULT 'draft' | "approved" | สถานะ booking |
| payment_status | VARCHAR(20) | NOT NULL, DEFAULT 'pending' | "verified" | สถานะจ่ายเงิน |
| total_amount | NUMERIC(12,2) | NOT NULL | 2500.00 | ยอดชำระ |
| service_fee_amount | NUMERIC(12,2) | NOT NULL, DEFAULT 0 | 0.00 | รองรับ fee อนาคต |
| booked_at | TIMESTAMPTZ | NOT NULL | "2026-05-30 14:00:00+07" | วันที่จอง |
| approved_at | TIMESTAMPTZ | NULL | "2026-05-30 18:00:00+07" | วันที่อนุมัติ |
| rejected_at | TIMESTAMPTZ | NULL | "2026-05-30 17:30:00+07" | วันที่ปฏิเสธ |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 14:00:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 18:00:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_bookings_user_id` ON `(user_id)` — my bookings
- `idx_bookings_trip_id` ON `(trip_id)` — booking management
- `idx_bookings_statuses` ON `(booking_status, payment_status)` — queue/filter
- `idx_bookings_trip_user` ON `(trip_id, user_id)` — ตรวจซ้ำต่อผู้ใช้/ทริป

**Notes:** 1 booking = 1 traveler

---

### `booking_traveler_details`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส traveler detail |
| booking_id | BIGINT | NOT NULL, UNIQUE, FK -> bookings.id | 1 | booking |
| first_name | VARCHAR(120) | NOT NULL | "Nida" | ชื่อ |
| last_name | VARCHAR(120) | NOT NULL | "Sukjai" | นามสกุล |
| phone | VARCHAR(30) | NOT NULL | "0891234567" | เบอร์โทร |
| email | VARCHAR(255) | NOT NULL | "traveler@tripder.com" | อีเมล |
| emergency_phone | VARCHAR(30) | NOT NULL | "0861112222" | เบอร์ฉุกเฉิน |
| emergency_relation | VARCHAR(120) | NOT NULL | "Mother" | ความสัมพันธ์ |
| medical_condition | TEXT | NOT NULL | "Asthma" | โรคประจำตัว |
| national_id | VARCHAR(50) | NULL | "1101700203451" | เลขบัตรประชาชน |
| activity_experience | TEXT | NULL | "Joined two hiking trips before." | ประสบการณ์ |
| equipment_size | VARCHAR(50) | NULL | "M" | ไซซ์อุปกรณ์ |
| food_allergy | TEXT | NULL | "Peanut" | แพ้อาหาร |
| food_preference | VARCHAR(100) | NULL | "Vegetarian" | รูปแบบอาหาร |
| age_years | INTEGER | NOT NULL | 28 | อายุ |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 14:01:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 14:01:00+07" | วันที่แก้ไข |

**Indexes:**
- `uq_booking_traveler_details_booking_id` ON `(booking_id)` — one traveler per booking
- `idx_booking_traveler_details_email` ON `(email)` — support lookup

**Notes:** ข้อมูลอ่อนไหวควรเข้ารหัส field สำคัญในระบบจริง

---

### `booking_consents`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส consent |
| booking_id | BIGINT | NOT NULL, FK -> bookings.id | 1 | booking |
| consent_type | VARCHAR(50) | NOT NULL | "risk_acceptance" | ประเภท consent |
| consent_version | VARCHAR(20) | NOT NULL | "v1.0" | เวอร์ชัน |
| accepted_at | TIMESTAMPTZ | NOT NULL | "2026-05-30 14:02:00+07" | วันที่ยอมรับ |

**Indexes:**
- `idx_booking_consents_booking_id` ON `(booking_id)` — ดึง consent ต่อ booking
- `idx_booking_consents_type_version` ON `(consent_type, consent_version)` — ตรวจเวอร์ชัน

**Notes:** ใช้กับ risk/refund/pdpa/health consent ตอนจอง

---

### `payment_records`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส payment |
| booking_id | BIGINT | NOT NULL, FK -> bookings.id | 1 | booking |
| payment_method | VARCHAR(30) | NOT NULL | "promptpay_qr" | วิธีชำระ |
| proof_file_asset_id | BIGINT | NULL, FK -> file_assets.id | 5 | ไฟล์หลักฐาน |
| submitted_at | TIMESTAMPTZ | NULL | "2026-05-30 16:00:00+07" | วันที่ส่งหลักฐาน |
| verified_at | TIMESTAMPTZ | NULL | "2026-05-30 17:50:00+07" | วันที่ยืนยัน |
| rejected_at | TIMESTAMPTZ | NULL | "2026-05-30 17:00:00+07" | วันที่ปฏิเสธ |
| rejection_reason | TEXT | NULL | "จ่ายไม่ครบ" | เหตุผลปฏิเสธ |
| reviewed_by | BIGINT | NULL, FK -> users.id | 2 | ผู้ตรวจสอบ |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 16:00:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 17:50:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_payment_records_booking_id_submitted_at` ON `(booking_id, submitted_at)` — payment timeline
- `idx_payment_records_reviewed_by` ON `(reviewed_by)` — audit reviewer

**Notes:** รองรับหลายครั้งหากส่งหลักฐานใหม่

---

### `booking_remarks`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส remark |
| booking_id | BIGINT | NOT NULL, FK -> bookings.id | 1 | booking |
| organizer_user_id | BIGINT | NOT NULL, FK -> users.id | 2 | ผู้เขียน |
| remark_text | TEXT | NOT NULL | "Traveler submitted proof quickly." | หมายเหตุภายใน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 18:05:00+07" | วันที่สร้าง |

**Indexes:**
- `idx_booking_remarks_booking_id` ON `(booking_id)` — ดึง remark ต่อ booking
- `idx_booking_remarks_organizer_user_id` ON `(organizer_user_id)` — audit ผู้เขียน

**Notes:** traveler มองไม่เห็น

---

### `user_remarks`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส remark |
| target_user_id | BIGINT | NOT NULL, FK -> users.id | 3 | ผู้ถูก remark |
| organizer_user_id | BIGINT | NOT NULL, FK -> users.id | 2 | ผู้เขียน |
| remark_text | TEXT | NOT NULL | "Has hiking experience and responds fast." | หมายเหตุภายใน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 18:06:00+07" | วันที่สร้าง |

**Indexes:**
- `idx_user_remarks_target_user_id` ON `(target_user_id)` — ดึง remark ต่อผู้ใช้
- `idx_user_remarks_organizer_user_id` ON `(organizer_user_id)` — audit ผู้เขียน

**Notes:** traveler มองไม่เห็น

---

### `refunds`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส refund |
| booking_id | BIGINT | NOT NULL, FK -> bookings.id | 1 | booking |
| refund_status | VARCHAR(20) | NOT NULL | "completed" | สถานะคืนเงิน |
| refund_amount | NUMERIC(12,2) | NOT NULL | 2500.00 | จำนวนเงินคืน |
| refunded_at | TIMESTAMPTZ | NULL | "2026-05-31 10:00:00+07" | วันที่คืนเงิน |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-31 09:00:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-31 10:00:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_refunds_booking_id` ON `(booking_id)` — refund ต่อ booking
- `idx_refunds_status` ON `(refund_status)` — refund tracking

**Notes:** เฟสแรกติดตามสถานะ/วันที่/จำนวนเงิน

---

### `notifications`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส notification |
| recipient_user_id | BIGINT | NOT NULL, FK -> users.id | 3 | ผู้รับ |
| channel | VARCHAR(20) | NOT NULL | "in_app" | ช่องทาง |
| event_type | VARCHAR(50) | NOT NULL | "booking_approved" | เหตุการณ์ |
| title | VARCHAR(255) | NOT NULL | "Booking approved" | หัวข้อ |
| message | TEXT | NOT NULL | "Your booking for Khao Yai Trail Adventure has been approved." | ข้อความ |
| is_read | BOOLEAN | NOT NULL, DEFAULT FALSE | false | สถานะอ่าน |
| related_entity_type | VARCHAR(50) | NULL | "booking" | ประเภท entity |
| related_entity_id | BIGINT | NULL | 1 | entity id |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 18:10:00+07" | วันที่สร้าง |
| read_at | TIMESTAMPTZ | NULL | "2026-05-30 19:00:00+07" | วันที่อ่าน |

**Indexes:**
- `idx_notifications_recipient_user_id_is_read_created_at` ON `(recipient_user_id, is_read, created_at DESC)` — notification center
- `idx_notifications_event_type` ON `(event_type)` — filter event

**Notes:** รองรับ Email และ in-app แต่ตารางนี้เก็บ in-app log

---

### `email_notification_logs`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส email log |
| recipient_user_id | BIGINT | NULL, FK -> users.id | 3 | ผู้รับในระบบ |
| recipient_email | VARCHAR(255) | NOT NULL | "traveler@tripder.com" | อีเมลผู้รับ |
| template_code | VARCHAR(100) | NOT NULL | "booking_approved_v1" | template |
| send_status | VARCHAR(20) | NOT NULL | "sent" | สถานะส่ง |
| provider_response | TEXT | NULL | "250 OK queued by Taximail" | ผลจาก provider |
| sent_at | TIMESTAMPTZ | NULL | "2026-05-30 18:11:00+07" | วันที่ส่ง |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 18:11:00+07" | วันที่สร้าง |

**Indexes:**
- `idx_email_notification_logs_recipient_email` ON `(recipient_email)` — ตรวจย้อนหลัง
- `idx_email_notification_logs_template_code` ON `(template_code)` — วิเคราะห์ template
- `idx_email_notification_logs_created_at` ON `(created_at)` — cleanup/retention

**Notes:** email provider จริงคือ Taximail SMTP

---

### `content_reports`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสรายงาน |
| reporter_user_id | BIGINT | NOT NULL, FK -> users.id | 3 | ผู้รายงาน |
| trip_id | BIGINT | NOT NULL, FK -> trips.id | 1 | ทริปที่ถูกรายงาน |
| reason | VARCHAR(255) | NOT NULL | "Misleading trip information" | เหตุผล |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'open' | "open" | สถานะ |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 18:20:00+07" | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 18:20:00+07" | วันที่แก้ไข |

**Indexes:**
- `idx_content_reports_trip_id` ON `(trip_id)` — รายงานต่อทริป
- `idx_content_reports_status` ON `(status)` — moderation queue
- `idx_content_reports_reporter_user_id` ON `(reporter_user_id)` — audit ผู้รายงาน

**Notes:** SLA ตรวจสอบ 3-5 วัน ตาม operation

---

### `file_assets`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัสไฟล์ |
| owner_type | VARCHAR(50) | NOT NULL | "organizer_request_document" | ประเภท owner |
| owner_id | BIGINT | NOT NULL | 1 | owner id |
| category | VARCHAR(50) | NOT NULL | "document" | หมวดไฟล์ |
| storage_disk | VARCHAR(30) | NOT NULL | "local" | ที่เก็บไฟล์ |
| file_name | VARCHAR(255) | NOT NULL | "national-id-card.jpg" | ชื่อไฟล์ |
| file_path | TEXT | NOT NULL | "/data/uploads/organizer-docs/national-id-card.jpg" | path ไฟล์ |
| mime_type | VARCHAR(120) | NOT NULL | "image/jpeg" | MIME type |
| file_size | BIGINT | NOT NULL | 245678 | ขนาดไฟล์ |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 10:01:00+07" | วันที่สร้าง |

**Indexes:**
- `idx_file_assets_owner` ON `(owner_type, owner_id)` — ดึงไฟล์ตาม owner
- `idx_file_assets_category` ON `(category)` — filter หมวดไฟล์

**Notes:** ใช้ local file storage, เข้าถึงไฟล์ผ่าน backend

---

### `audit_logs`

| Column | Type | Constraints | Sample Data | Description |
|--------|------|------------|-------------|-------------|
| id | BIGSERIAL | PK | 1 | รหัส audit |
| actor_user_id | BIGINT | NULL, FK -> users.id | 1 | ผู้กระทำ |
| action_type | VARCHAR(50) | NOT NULL | "view_sensitive_data" | ประเภทการกระทำ |
| entity_type | VARCHAR(50) | NOT NULL | "organizer_request_document" | ประเภทข้อมูล |
| entity_id | BIGINT | NOT NULL | 1 | รหัสข้อมูล |
| detail | TEXT | NULL | "Admin viewed organizer document metadata." | รายละเอียด |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | "2026-05-30 12:05:00+07" | วันที่สร้าง |

**Indexes:**
- `idx_audit_logs_actor_user_id` ON `(actor_user_id)` — trace ผู้ใช้
- `idx_audit_logs_entity` ON `(entity_type, entity_id)` — trace entity
- `idx_audit_logs_created_at` ON `(created_at)` — audit timeline

**Notes:** ไม่ลงระดับ field access ในเฟสแรก

---

## DDL — Structure & Indexes

```sql
-- Structure & indexes for Tripder

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NULL,
    auth_provider VARCHAR(30) NOT NULL DEFAULT 'email',
    role VARCHAR(20) NOT NULL DEFAULT 'traveler',
    organizer_status VARCHAR(20) NOT NULL DEFAULT 'none',
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('traveler', 'organizer', 'admin')),
    CONSTRAINT chk_users_auth_provider CHECK (auth_provider IN ('email', 'google', 'facebook')),
    CONSTRAINT chk_users_organizer_status CHECK (organizer_status IN ('none', 'pending', 'approved', 'rejected'))
);

CREATE TABLE user_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    first_name VARCHAR(120) NOT NULL,
    last_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    date_of_birth DATE NULL,
    emergency_phone VARCHAR(30) NULL,
    emergency_relation VARCHAR(120) NULL,
    medical_condition TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_profiles_user_id UNIQUE (user_id),
    CONSTRAINT fk_user_profiles_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_auth_identities (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    provider VARCHAR(30) NOT NULL,
    provider_user_id VARCHAR(255) NOT NULL,
    provider_email VARCHAR(255) NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_auth_identities_provider_user_id UNIQUE (provider_user_id),
    CONSTRAINT fk_user_auth_identities_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_user_auth_identities_provider CHECK (provider IN ('email', 'google', 'facebook'))
);

CREATE TABLE user_consents (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    consent_type VARCHAR(50) NOT NULL,
    consent_version VARCHAR(20) NOT NULL,
    accepted_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_user_consents_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE organizer_requests (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    submitted_at TIMESTAMPTZ NULL,
    reviewed_at TIMESTAMPTZ NULL,
    reviewed_by BIGINT NULL,
    rejection_reason TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_organizer_requests_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_organizer_requests_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_organizer_requests_status CHECK (status IN ('draft', 'submitted', 'approved', 'rejected'))
);

CREATE TABLE file_assets (
    id BIGSERIAL PRIMARY KEY,
    owner_type VARCHAR(50) NOT NULL,
    owner_id BIGINT NOT NULL,
    category VARCHAR(50) NOT NULL,
    storage_disk VARCHAR(30) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE organizer_request_documents (
    id BIGSERIAL PRIMARY KEY,
    organizer_request_id BIGINT NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    file_asset_id BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_organizer_request_documents_request_id FOREIGN KEY (organizer_request_id) REFERENCES organizer_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_organizer_request_documents_file_asset_id FOREIGN KEY (file_asset_id) REFERENCES file_assets(id) ON DELETE RESTRICT
);

CREATE TABLE bank_accounts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_name VARCHAR(255) NOT NULL,
    bank_name VARCHAR(120) NOT NULL,
    branch_name VARCHAR(120) NULL,
    account_type VARCHAR(50) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_bank_accounts_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_bank_accounts_type CHECK (account_type IN ('savings', 'current'))
);

CREATE TABLE promptpay_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    promptpay_type VARCHAR(30) NOT NULL,
    promptpay_value VARCHAR(50) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_promptpay_profiles_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_promptpay_profiles_type CHECK (promptpay_type IN ('phone', 'national_id'))
);

CREATE TABLE trips (
    id BIGSERIAL PRIMARY KEY,
    organizer_user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    activity_type VARCHAR(100) NOT NULL,
    destination_name VARCHAR(255) NOT NULL,
    meeting_point VARCHAR(255) NOT NULL,
    google_map_url TEXT NULL,
    travel_date DATE NOT NULL,
    cutoff_at TIMESTAMPTZ NOT NULL,
    capacity INTEGER NOT NULL,
    min_age INTEGER NOT NULL DEFAULT 20,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    description TEXT NULL,
    preparation_items TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_trips_organizer_user_id FOREIGN KEY (organizer_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_trips_capacity CHECK (capacity > 0),
    CONSTRAINT chk_trips_min_age CHECK (min_age >= 0),
    CONSTRAINT chk_trips_status CHECK (status IN ('draft', 'open', 'closed', 'cancelled'))
);

CREATE TABLE trip_images (
    id BIGSERIAL PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    file_asset_id BIGINT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_trip_images_trip_id FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT fk_trip_images_file_asset_id FOREIGN KEY (file_asset_id) REFERENCES file_assets(id) ON DELETE RESTRICT
);

CREATE TABLE trip_packages (
    id BIGSERIAL PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    price_per_person NUMERIC(12,2) NOT NULL,
    included_text TEXT NULL,
    excluded_text TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_trip_packages_trip_id FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT chk_trip_packages_price CHECK (price_per_person >= 0)
);

CREATE TABLE trip_booking_requirements (
    id BIGSERIAL PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    require_national_id BOOLEAN NOT NULL DEFAULT FALSE,
    require_experience BOOLEAN NOT NULL DEFAULT FALSE,
    require_equipment_size BOOLEAN NOT NULL DEFAULT FALSE,
    require_food_allergy BOOLEAN NOT NULL DEFAULT FALSE,
    require_food_preference BOOLEAN NOT NULL DEFAULT FALSE,
    min_age_override INTEGER NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trip_booking_requirements_trip_id UNIQUE (trip_id),
    CONSTRAINT fk_trip_booking_requirements_trip_id FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT chk_trip_booking_requirements_min_age_override CHECK (min_age_override IS NULL OR min_age_override >= 0)
);

CREATE TABLE trip_policies (
    id BIGSERIAL PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    refund_policy_text TEXT NOT NULL,
    risk_policy_text TEXT NOT NULL,
    pdpa_policy_text TEXT NOT NULL,
    health_consent_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trip_policies_trip_id UNIQUE (trip_id),
    CONSTRAINT fk_trip_policies_trip_id FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

CREATE TABLE cost_master_items (
    id BIGSERIAL PRIMARY KEY,
    organizer_user_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_cost_master_items_organizer_user_id FOREIGN KEY (organizer_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE trip_cost_items (
    id BIGSERIAL PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    cost_master_item_id BIGINT NULL,
    item_name VARCHAR(120) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_trip_cost_items_trip_id FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT fk_trip_cost_items_cost_master_item_id FOREIGN KEY (cost_master_item_id) REFERENCES cost_master_items(id) ON DELETE SET NULL,
    CONSTRAINT chk_trip_cost_items_amount CHECK (amount >= 0)
);

CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    trip_id BIGINT NOT NULL,
    trip_package_id BIGINT NOT NULL,
    booking_status VARCHAR(20) NOT NULL DEFAULT 'draft',
    payment_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    total_amount NUMERIC(12,2) NOT NULL,
    service_fee_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    booked_at TIMESTAMPTZ NOT NULL,
    approved_at TIMESTAMPTZ NULL,
    rejected_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_bookings_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_trip_id FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_trip_package_id FOREIGN KEY (trip_package_id) REFERENCES trip_packages(id) ON DELETE RESTRICT,
    CONSTRAINT chk_bookings_booking_status CHECK (booking_status IN ('draft', 'payment_pending', 'payment_submitted', 'payment_rejected', 'paid_verified', 'approved', 'rejected', 'refunding', 'refunded')),
    CONSTRAINT chk_bookings_payment_status CHECK (payment_status IN ('pending', 'submitted', 'rejected', 'verified', 'refunded')),
    CONSTRAINT chk_bookings_total_amount CHECK (total_amount >= 0),
    CONSTRAINT chk_bookings_service_fee_amount CHECK (service_fee_amount >= 0)
);

CREATE TABLE booking_traveler_details (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    first_name VARCHAR(120) NOT NULL,
    last_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(255) NOT NULL,
    emergency_phone VARCHAR(30) NOT NULL,
    emergency_relation VARCHAR(120) NOT NULL,
    medical_condition TEXT NOT NULL,
    national_id VARCHAR(50) NULL,
    activity_experience TEXT NULL,
    equipment_size VARCHAR(50) NULL,
    food_allergy TEXT NULL,
    food_preference VARCHAR(100) NULL,
    age_years INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_booking_traveler_details_booking_id UNIQUE (booking_id),
    CONSTRAINT fk_booking_traveler_details_booking_id FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT chk_booking_traveler_details_age CHECK (age_years >= 0)
);

CREATE TABLE booking_consents (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    consent_type VARCHAR(50) NOT NULL,
    consent_version VARCHAR(20) NOT NULL,
    accepted_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_booking_consents_booking_id FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

CREATE TABLE payment_records (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    proof_file_asset_id BIGINT NULL,
    submitted_at TIMESTAMPTZ NULL,
    verified_at TIMESTAMPTZ NULL,
    rejected_at TIMESTAMPTZ NULL,
    rejection_reason TEXT NULL,
    reviewed_by BIGINT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_payment_records_booking_id FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_payment_records_proof_file_asset_id FOREIGN KEY (proof_file_asset_id) REFERENCES file_assets(id) ON DELETE SET NULL,
    CONSTRAINT fk_payment_records_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_payment_records_method CHECK (payment_method IN ('promptpay_qr', 'bank_transfer'))
);

CREATE TABLE booking_remarks (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    organizer_user_id BIGINT NOT NULL,
    remark_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_booking_remarks_booking_id FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_remarks_organizer_user_id FOREIGN KEY (organizer_user_id) REFERENCES users(id) ON DELETE RESTRICT
);

CREATE TABLE user_remarks (
    id BIGSERIAL PRIMARY KEY,
    target_user_id BIGINT NOT NULL,
    organizer_user_id BIGINT NOT NULL,
    remark_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_user_remarks_target_user_id FOREIGN KEY (target_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_remarks_organizer_user_id FOREIGN KEY (organizer_user_id) REFERENCES users(id) ON DELETE RESTRICT
);

CREATE TABLE refunds (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    refund_status VARCHAR(20) NOT NULL,
    refund_amount NUMERIC(12,2) NOT NULL,
    refunded_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_refunds_booking_id FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT chk_refunds_status CHECK (refund_status IN ('pending', 'completed', 'rejected')),
    CONSTRAINT chk_refunds_amount CHECK (refund_amount >= 0)
);

CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    recipient_user_id BIGINT NOT NULL,
    channel VARCHAR(20) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    related_entity_type VARCHAR(50) NULL,
    related_entity_id BIGINT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ NULL,
    CONSTRAINT fk_notifications_recipient_user_id FOREIGN KEY (recipient_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_notifications_channel CHECK (channel IN ('in_app', 'email'))
);

CREATE TABLE email_notification_logs (
    id BIGSERIAL PRIMARY KEY,
    recipient_user_id BIGINT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    template_code VARCHAR(100) NOT NULL,
    send_status VARCHAR(20) NOT NULL,
    provider_response TEXT NULL,
    sent_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_email_notification_logs_recipient_user_id FOREIGN KEY (recipient_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_email_notification_logs_status CHECK (send_status IN ('queued', 'sent', 'failed'))
);

CREATE TABLE content_reports (
    id BIGSERIAL PRIMARY KEY,
    reporter_user_id BIGINT NOT NULL,
    trip_id BIGINT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_content_reports_reporter_user_id FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_content_reports_trip_id FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    CONSTRAINT chk_content_reports_status CHECK (status IN ('open', 'reviewing', 'resolved', 'rejected'))
);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_user_id BIGINT NULL,
    action_type VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT NOT NULL,
    detail TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_audit_logs_actor_user_id FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_users_role ON users (role);
CREATE INDEX idx_users_organizer_status ON users (organizer_status);

CREATE INDEX idx_user_profiles_phone ON user_profiles (phone);

CREATE INDEX idx_user_auth_identities_user_id ON user_auth_identities (user_id);
CREATE INDEX idx_user_auth_identities_provider_email ON user_auth_identities (provider_email);

CREATE INDEX idx_user_consents_user_id ON user_consents (user_id);
CREATE INDEX idx_user_consents_type_version ON user_consents (consent_type, consent_version);

CREATE INDEX idx_organizer_requests_user_id ON organizer_requests (user_id);
CREATE INDEX idx_organizer_requests_status ON organizer_requests (status);
CREATE INDEX idx_organizer_requests_reviewed_by ON organizer_requests (reviewed_by);

CREATE INDEX idx_file_assets_owner ON file_assets (owner_type, owner_id);
CREATE INDEX idx_file_assets_category ON file_assets (category);

CREATE INDEX idx_organizer_request_documents_request_id ON organizer_request_documents (organizer_request_id);
CREATE INDEX idx_organizer_request_documents_type ON organizer_request_documents (document_type);

CREATE INDEX idx_bank_accounts_user_id ON bank_accounts (user_id);
CREATE INDEX idx_bank_accounts_active ON bank_accounts (user_id, is_active);

CREATE INDEX idx_promptpay_profiles_user_id ON promptpay_profiles (user_id);
CREATE INDEX idx_promptpay_profiles_active ON promptpay_profiles (user_id, is_active);

CREATE INDEX idx_trips_organizer_user_id ON trips (organizer_user_id);
CREATE INDEX idx_trips_status_travel_date_cutoff_at ON trips (status, travel_date, cutoff_at);
CREATE INDEX idx_trips_activity_type_destination_name ON trips (activity_type, destination_name);

CREATE INDEX idx_trip_images_trip_id ON trip_images (trip_id);
CREATE INDEX idx_trip_images_trip_id_sort_order ON trip_images (trip_id, sort_order);

CREATE INDEX idx_trip_packages_trip_id ON trip_packages (trip_id);
CREATE INDEX idx_trip_packages_trip_id_active ON trip_packages (trip_id, is_active);

CREATE INDEX idx_cost_master_items_organizer_user_id ON cost_master_items (organizer_user_id);
CREATE INDEX idx_cost_master_items_owner_active ON cost_master_items (organizer_user_id, is_active);

CREATE INDEX idx_trip_cost_items_trip_id ON trip_cost_items (trip_id);
CREATE INDEX idx_trip_cost_items_cost_master_item_id ON trip_cost_items (cost_master_item_id);

CREATE INDEX idx_bookings_user_id ON bookings (user_id);
CREATE INDEX idx_bookings_trip_id ON bookings (trip_id);
CREATE INDEX idx_bookings_statuses ON bookings (booking_status, payment_status);
CREATE INDEX idx_bookings_trip_user ON bookings (trip_id, user_id);

CREATE INDEX idx_booking_traveler_details_email ON booking_traveler_details (email);

CREATE INDEX idx_booking_consents_booking_id ON booking_consents (booking_id);
CREATE INDEX idx_booking_consents_type_version ON booking_consents (consent_type, consent_version);

CREATE INDEX idx_payment_records_booking_id_submitted_at ON payment_records (booking_id, submitted_at);
CREATE INDEX idx_payment_records_reviewed_by ON payment_records (reviewed_by);

CREATE INDEX idx_booking_remarks_booking_id ON booking_remarks (booking_id);
CREATE INDEX idx_booking_remarks_organizer_user_id ON booking_remarks (organizer_user_id);

CREATE INDEX idx_user_remarks_target_user_id ON user_remarks (target_user_id);
CREATE INDEX idx_user_remarks_organizer_user_id ON user_remarks (organizer_user_id);

CREATE INDEX idx_refunds_booking_id ON refunds (booking_id);
CREATE INDEX idx_refunds_status ON refunds (refund_status);

CREATE INDEX idx_notifications_recipient_user_id_is_read_created_at ON notifications (recipient_user_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_event_type ON notifications (event_type);

CREATE INDEX idx_email_notification_logs_recipient_email ON email_notification_logs (recipient_email);
CREATE INDEX idx_email_notification_logs_template_code ON email_notification_logs (template_code);
CREATE INDEX idx_email_notification_logs_created_at ON email_notification_logs (created_at);

CREATE INDEX idx_content_reports_trip_id ON content_reports (trip_id);
CREATE INDEX idx_content_reports_status ON content_reports (status);
CREATE INDEX idx_content_reports_reporter_user_id ON content_reports (reporter_user_id);

CREATE INDEX idx_audit_logs_actor_user_id ON audit_logs (actor_user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs (entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs (created_at);
```

## Data Seeding

```sql
-- Sample seed data for Tripder

INSERT INTO users (id, email, password_hash, auth_provider, role, organizer_status, email_verified, created_at, updated_at) VALUES
  (1, 'admin@tripder.com', '$2b$12$abcdefghijklmnopqrstuv', 'email', 'admin', 'approved', TRUE, '2026-05-30 09:00:00+07', '2026-05-30 09:00:00+07'),
  (2, 'organizer@tripder.com', NULL, 'google', 'organizer', 'approved', TRUE, '2026-05-30 09:05:00+07', '2026-05-30 12:00:00+07'),
  (3, 'traveler@tripder.com', '$2b$12$zyxwvutsrqponmlkjihgfe', 'email', 'traveler', 'none', TRUE, '2026-05-30 09:15:00+07', '2026-05-30 09:15:00+07');

INSERT INTO user_profiles (id, user_id, first_name, last_name, phone, date_of_birth, emergency_phone, emergency_relation, medical_condition, created_at, updated_at) VALUES
  (1, 1, 'System', 'Admin', '0811111111', '1990-01-01', '0899999999', 'พี่สาว', 'ไม่มี', '2026-05-30 09:00:00+07', '2026-05-30 09:00:00+07'),
  (2, 2, 'Arthit', 'Guide', '0812345678', '1988-02-14', '0822223333', 'Brother', 'ไม่มี', '2026-05-30 09:05:00+07', '2026-05-30 09:05:00+07'),
  (3, 3, 'Nida', 'Sukjai', '0891234567', '1998-03-21', '0861112222', 'Mother', 'Asthma', '2026-05-30 09:15:00+07', '2026-05-30 09:15:00+07');

INSERT INTO user_auth_identities (id, user_id, provider, provider_user_id, provider_email, is_primary, linked_at) VALUES
  (1, 2, 'google', 'google-oauth2-10001', 'organizer@tripder.com', TRUE, '2026-05-30 09:05:00+07'),
  (2, 3, 'email', 'email-traveler-0001', 'traveler@tripder.com', TRUE, '2026-05-30 09:15:00+07');

INSERT INTO user_consents (id, user_id, consent_type, consent_version, accepted_at) VALUES
  (1, 3, 'pdpa', 'v1.0', '2026-05-30 09:15:00+07');

INSERT INTO organizer_requests (id, user_id, status, submitted_at, reviewed_at, reviewed_by, rejection_reason, created_at, updated_at) VALUES
  (1, 2, 'approved', '2026-05-30 10