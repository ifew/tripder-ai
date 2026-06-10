---
id: TRIP-26Q2-FEA-01
type: api_design
title: API Design — Tripder
product_id: TRIP
status: draft
created_at: 2026-05-30
updated_at: 2026-05-30
---

# API Design: Tripder

## Overview
เอกสารนี้กำหนด API contract สำหรับระบบ Tripder ในเฟสแรก ครอบคลุมระบบสมาชิก, โปรไฟล์, การขออัปเกรดเป็นผู้จัดทัวร์, การค้นหาและจัดการทริป, การจอง, การอัปโหลดหลักฐานการชำระเงิน, การแจ้งเตือน, และรายงานหลักที่อยู่ในขอบเขตโครงการนี้

API ทั้งหมดออกแบบแบบ RESTful โดยใช้ JSON เป็นหลัก และมีบาง endpoint ที่รองรับ `multipart/form-data` สำหรับอัปโหลดไฟล์ เอกสารนี้เป็นสัญญาระหว่าง Backend และทีมที่เกี่ยวข้องก่อนเริ่มพัฒนา

## Endpoints

### `POST /api/auth/register`

**Description:** สมัครสมาชิกด้วย email/password โดยผู้ใช้เริ่มต้นเป็นบทบาทนักท่องเที่ยว

**Auth / Permission:** Public

**Request:**
```json
{
  "email": "string — อีเมลผู้ใช้, unique",
  "password": "string — รหัสผ่านแบบ plain text สำหรับส่งเข้าระบบเพื่อ hash เป็น bcrypt",
  "first_name": "string — ชื่อ",
  "last_name": "string — นามสกุล",
  "phone": "string — เบอร์โทรศัพท์",
  "accepted_consents": [
    {
      "consent_type": "string — เช่น pdpa",
      "consent_version": "string — เวอร์ชันข้อความ consent",
      "accepted_at": "string(datetime) — วันที่เวลาที่ยอมรับ"
    }
  ]
}
```

**Response (200):**
```json
{
  "user": {
    "id": "number — รหัสผู้ใช้",
    "email": "string — อีเมล",
    "role": "string — traveler",
    "organizer_status": "string — none",
    "first_name": "string — ชื่อ",
    "last_name": "string — นามสกุล",
    "phone": "string — เบอร์โทร"
  },
  "tokens": {
    "access_token": "string — JWT access token",
    "refresh_token": "string — refresh token"
  },
  "email_verification_required": "boolean — ต้องยืนยันอีเมลหรือไม่"
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body หรือข้อมูลไม่ครบ |
| 409 | Email already exists |
| 422 | Consent required หรือรูปแบบข้อมูลไม่ผ่าน validation |
| 500 | Internal server error |

**Related DB Tables:** users, user_profiles, user_consents
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `POST /api/auth/login`

**Description:** เข้าสู่ระบบด้วย email/password

**Auth / Permission:** Public

**Request:**
```json
{
  "email": "string — อีเมลผู้ใช้",
  "password": "string — รหัสผ่าน"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "number — รหัสผู้ใช้",
    "email": "string — อีเมล",
    "role": "string — traveler | organizer | admin",
    "organizer_status": "string — none | pending | approved | rejected"
  },
  "tokens": {
    "access_token": "string — JWT access token",
    "refresh_token": "string — refresh token"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized — อีเมลหรือรหัสผ่านไม่ถูกต้อง |
| 403 | Forbidden — บัญชีถูกระงับหรือยังไม่พร้อมใช้งาน |
| 500 | Internal server error |

**Related DB Tables:** users
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/auth/google`

**Description:** สมัครหรือเข้าสู่ระบบผ่าน Google สำหรับทุกบทบาท

**Auth / Permission:** Public

**Request:**
```json
{
  "id_token": "string — Google identity token",
  "link_session_token": "string|null — token สำหรับยืนยันการเชื่อมบัญชีกรณีอีเมลซ้ำ"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "number — รหัสผู้ใช้",
    "email": "string — อีเมลจาก Google",
    "role": "string — traveler | organizer | admin",
    "organizer_status": "string — none | pending | approved | rejected"
  },
  "tokens": {
    "access_token": "string — JWT access token",
    "refresh_token": "string — refresh token"
  },
  "account_linking_required": "boolean — ต้องยืนยันเชื่อมบัญชีเองหรือไม่",
  "link_session_token": "string|null — token สำหรับ flow เชื่อมบัญชี"
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid token หรือ request body ไม่ถูกต้อง |
| 401 | Unauthorized — token ไม่ผ่านการตรวจสอบ |
| 409 | Account linking required — พบอีเมลซ้ำกับ provider อื่น |
| 500 | Internal server error |

**Related DB Tables:** users, user_profiles
**Related Systems:** TRIP Backend API, PostgreSQL, Google Login

---

### `POST /api/auth/facebook`

**Description:** สมัครหรือเข้าสู่ระบบผ่าน Facebook สำหรับทุกบทบาท

**Auth / Permission:** Public

**Request:**
```json
{
  "access_token": "string — Facebook access token",
  "link_session_token": "string|null — token สำหรับยืนยันการเชื่อมบัญชีกรณีอีเมลซ้ำ"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "number — รหัสผู้ใช้",
    "email": "string — อีเมลจาก Facebook",
    "role": "string — traveler | organizer | admin",
    "organizer_status": "string — none | pending | approved | rejected"
  },
  "tokens": {
    "access_token": "string — JWT access token",
    "refresh_token": "string — refresh token"
  },
  "account_linking_required": "boolean — ต้องยืนยันเชื่อมบัญชีเองหรือไม่",
  "link_session_token": "string|null — token สำหรับ flow เชื่อมบัญชี"
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid token หรือ request body ไม่ถูกต้อง |
| 401 | Unauthorized — token ไม่ผ่านการตรวจสอบ |
| 409 | Account linking required — พบอีเมลซ้ำกับ provider อื่น |
| 500 | Internal server error |

**Related DB Tables:** users, user_profiles
**Related Systems:** TRIP Backend API, PostgreSQL, Facebook Login

---

### `POST /api/auth/forgot-password`

**Description:** ขอรีเซ็ตรหัสผ่านผ่านอีเมล

**Auth / Permission:** Public

**Request:**
```json
{
  "email": "string — อีเมลผู้ใช้"
}
```

**Response (200):**
```json
{
  "message": "string — แจ้งว่าระบบส่งคำแนะนำรีเซ็ตรหัสผ่านแล้วหากพบบัญชี"
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 429 | Too many requests |
| 500 | Internal server error |

**Related DB Tables:** users, email_notification_logs
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `POST /api/auth/reset-password`

**Description:** ตั้งรหัสผ่านใหม่จาก reset token

**Auth / Permission:** Public

**Request:**
```json
{
  "reset_token": "string — token จากอีเมล",
  "new_password": "string — รหัสผ่านใหม่"
}
```

**Response (200):**
```json
{
  "message": "string — รีเซ็ตรหัสผ่านสำเร็จ"
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body หรือ token ไม่ถูกต้อง |
| 410 | Reset token expired |
| 422 | Password policy validation failed |
| 500 | Internal server error |

**Related DB Tables:** users
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/profile`

**Description:** ดูข้อมูลโปรไฟล์ของผู้ใช้ที่เข้าสู่ระบบ

**Auth / Permission:** Authenticated user

**Request:**
```json
{}
```

**Response (200):**
```json
{
  "user": {
    "id": "number — รหัสผู้ใช้",
    "email": "string — อีเมล",
    "role": "string — traveler | organizer | admin",
    "organizer_status": "string — none | pending | approved | rejected"
  },
  "profile": {
    "first_name": "string — ชื่อ",
    "last_name": "string — นามสกุล",
    "phone": "string — เบอร์โทร",
    "emergency_phone": "string|null — เบอร์ติดต่อฉุกเฉิน",
    "emergency_relation": "string|null — ความสัมพันธ์เจ้าของเบอร์ฉุกเฉิน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 404 | Profile not found |
| 500 | Internal server error |

**Related DB Tables:** users, user_profiles
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `PUT /api/profile`

**Description:** แก้ไขข้อมูลโปรไฟล์ของผู้ใช้

**Auth / Permission:** Authenticated user

**Request:**
```json
{
  "first_name": "string — ชื่อ",
  "last_name": "string — นามสกุล",
  "phone": "string — เบอร์โทร",
  "emergency_phone": "string|null — เบอร์ติดต่อฉุกเฉิน",
  "emergency_relation": "string|null — ความสัมพันธ์เจ้าของเบอร์ฉุกเฉิน"
}
```

**Response (200):**
```json
{
  "message": "string — อัปเดตโปรไฟล์สำเร็จ",
  "profile": {
    "first_name": "string — ชื่อ",
    "last_name": "string — นามสกุล",
    "phone": "string — เบอร์โทร",
    "emergency_phone": "string|null — เบอร์ติดต่อฉุกเฉิน",
    "emergency_relation": "string|null — ความสัมพันธ์เจ้าของเบอร์ฉุกเฉิน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 422 | Field validation failed |
| 500 | Internal server error |

**Related DB Tables:** user_profiles
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/organizer-requests`

**Description:** ส่งคำขออัปเกรดจากนักท่องเที่ยวเป็นผู้จัดทัวร์ พร้อมเอกสารประกอบ

**Auth / Permission:** Traveler only

**Request:**
```json
{
  "request_note": "string|null — ข้อความเพิ่มเติมจากผู้สมัคร",
  "documents": [
    {
      "document_type": "string — national_id | business_license | guide_license | bank_book",
      "file_token": "string — token อ้างอิงไฟล์ที่อัปโหลดแล้ว"
    }
  ]
}
```

**Response (200):**
```json
{
  "organizer_request": {
    "id": "number — รหัสคำขอ",
    "user_id": "number — รหัสผู้ใช้",
    "status": "string — submitted",
    "submitted_at": "string(datetime) — วันเวลาส่งคำขอ"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body หรือเอกสารไม่ครบ |
| 401 | Unauthorized |
| 403 | Forbidden — เฉพาะ traveler เท่านั้น |
| 409 | มีคำขอที่ยังไม่ปิดอยู่แล้ว |
| 422 | Document validation failed |
| 500 | Internal server error |

**Related DB Tables:** organizer_requests, organizer_request_documents, file_assets, notifications
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage, Taximail SMTP

---

### `GET /api/organizer-requests/me`

**Description:** ดูสถานะคำขออัปเกรดผู้จัดทัวร์ของตนเองล่าสุด

**Auth / Permission:** Authenticated user

**Request:**
```json
{}
```

**Response (200):**
```json
{
  "organizer_request": {
    "id": "number — รหัสคำขอ",
    "status": "string — draft | submitted | approved | rejected",
    "reviewed_at": "string(datetime)|null — วันที่พิจารณา",
    "reviewed_by": "number|null — ผู้พิจารณา",
    "rejection_reason": "string|null — เหตุผลปฏิเสธ"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 404 | Organizer request not found |
| 500 | Internal server error |

**Related DB Tables:** organizer_requests
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/admin/organizer-requests`

**Description:** ดูรายการคำขออัปเกรดผู้จัดทัวร์สำหรับ admin

**Auth / Permission:** Admin only

**Request:**
```json
{
  "status": "string|null — submitted | approved | rejected",
  "page": "number — หน้าปัจจุบัน",
  "page_size": "number — จำนวนรายการต่อหน้า"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัสคำขอ",
      "user_id": "number — รหัสผู้ใช้",
      "applicant_name": "string — ชื่อผู้สมัคร",
      "status": "string — submitted | approved | rejected",
      "submitted_at": "string(datetime) — วันที่ส่งคำขอ"
    }
  ],
  "pagination": {
    "page": "number — หน้าปัจจุบัน",
    "page_size": "number — จำนวนรายการต่อหน้า",
    "total": "number — จำนวนทั้งหมด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 403 | Forbidden — admin only |
| 500 | Internal server error |

**Related DB Tables:** organizer_requests, users, user_profiles
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/admin/organizer-requests/{id}`

**Description:** ดูรายละเอียดคำขออัปเกรดและเอกสารแนบ

**Auth / Permission:** Admin only

**Request:**
```json
{
  "id": "number — organizer request id จาก path"
}
```

**Response (200):**
```json
{
  "organizer_request": {
    "id": "number — รหัสคำขอ",
    "status": "string — submitted | approved | rejected",
    "submitted_at": "string(datetime) — วันที่ส่งคำขอ",
    "reviewed_at": "string(datetime)|null — วันที่พิจารณา",
    "rejection_reason": "string|null — เหตุผลปฏิเสธ"
  },
  "applicant": {
    "user_id": "number — รหัสผู้ใช้",
    "first_name": "string — ชื่อ",
    "last_name": "string — นามสกุล",
    "email": "string — อีเมล",
    "phone": "string — เบอร์โทร"
  },
  "documents": [
    {
      "id": "number — รหัสเอกสาร",
      "document_type": "string — ประเภทเอกสาร",
      "file_id": "number — รหัสไฟล์",
      "download_url": "string — URL สำหรับเปิดผ่าน backend"
    }
  ]
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — admin only |
| 404 | Organizer request not found |
| 500 | Internal server error |

**Related DB Tables:** organizer_requests, organizer_request_documents, users, user_profiles, file_assets
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage

---

### `POST /api/admin/organizer-requests/{id}/approve`

**Description:** อนุมัติคำขออัปเกรดเป็นผู้จัดทัวร์

**Auth / Permission:** Admin only

**Request:**
```json
{
  "approval_note": "string|null — หมายเหตุการอนุมัติ"
}
```

**Response (200):**
```json
{
  "message": "string — อนุมัติคำขอสำเร็จ",
  "organizer_request": {
    "id": "number — รหัสคำขอ",
    "status": "string — approved",
    "reviewed_at": "string(datetime) — วันที่พิจารณา",
    "reviewed_by": "number — รหัส admin"
  },
  "user": {
    "id": "number — รหัสผู้ใช้",
    "role": "string — organizer",
    "organizer_status": "string — approved"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Request is not in approvable state |
| 401 | Unauthorized |
| 403 | Forbidden — admin only |
| 404 | Organizer request not found |
| 409 | Request already reviewed |
| 500 | Internal server error |

**Related DB Tables:** organizer_requests, users, notifications, email_notification_logs
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `POST /api/admin/organizer-requests/{id}/reject`

**Description:** ปฏิเสธคำขออัปเกรดเป็นผู้จัดทัวร์

**Auth / Permission:** Admin only

**Request:**
```json
{
  "rejection_reason": "string — เหตุผลปฏิเสธ"
}
```

**Response (200):**
```json
{
  "message": "string — ปฏิเสธคำขอสำเร็จ",
  "organizer_request": {
    "id": "number — รหัสคำขอ",
    "status": "string — rejected",
    "reviewed_at": "string(datetime) — วันที่พิจารณา",
    "reviewed_by": "number — รหัส admin",
    "rejection_reason": "string — เหตุผลปฏิเสธ"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid rejection reason หรือสถานะคำขอไม่ถูกต้อง |
| 401 | Unauthorized |
| 403 | Forbidden — admin only |
| 404 | Organizer request not found |
| 409 | Request already reviewed |
| 500 | Internal server error |

**Related DB Tables:** organizer_requests, notifications, email_notification_logs
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `GET /api/trips`

**Description:** ค้นหาและแสดงรายการทริปที่เปิดขายสำหรับสาธารณะ

**Auth / Permission:** Public

**Request:**
```json
{
  "activity_type": "string|null — ประเภทกิจกรรม",
  "destination_name": "string|null — สถานที่/ประเทศ",
  "travel_date_from": "string(date)|null — วันที่เดินทางเริ่มต้น",
  "travel_date_to": "string(date)|null — วันที่เดินทางสิ้นสุด",
  "page": "number — หน้าปัจจุบัน",
  "page_size": "number — จำนวนรายการต่อหน้า"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัสทริป",
      "title": "string — ชื่อทริป",
      "activity_type": "string — ประเภทกิจกรรม",
      "destination_name": "string — สถานที่",
      "meeting_point": "string — จุดนัดหมาย",
      "travel_date": "string(datetime) — วันเวลาเดินทาง",
      "cutoff_at": "string(datetime) — วันเวลาปิดรับจอง",
      "capacity": "number — จำนวนรับรวม",
      "booked_count": "number — จำนวนที่อนุมัติแล้ว",
      "available_seats": "number — จำนวนคงเหลือโดยประมาณ",
      "cover_image_url": "string|null — รูปภาพหลัก",
      "status": "string — open"
    }
  ],
  "pagination": {
    "page": "number — หน้าปัจจุบัน",
    "page_size": "number — จำนวนรายการต่อหน้า",
    "total": "number — จำนวนทั้งหมด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 500 | Internal server error |

**Related DB Tables:** trips, trip_images, bookings
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage

---

### `GET /api/trips/{id}`

**Description:** ดูรายละเอียดทริปที่เปิดขาย

**Auth / Permission:** Public

**Request:**
```json
{
  "id": "number — trip id จาก path"
}
```

**Response (200):**
```json
{
  "trip": {
    "id": "number — รหัสทริป",
    "title": "string — ชื่อทริป",
    "activity_type": "string — ประเภทกิจกรรม",
    "destination_name": "string — สถานที่ท่องเที่ยว",
    "meeting_point": "string — จุดนัดหมาย",
    "google_map_url": "string — ลิงก์ Google Map",
    "travel_date": "string(datetime) — วันเวลาเดินทาง",
    "cutoff_at": "string(datetime) — วันเวลาปิดรับจอง",
    "capacity": "number — จำนวนรับรวม",
    "status": "string — draft | open | closed | cancelled",
    "booked_count": "number — จำนวนที่อนุมัติแล้ว",
    "images": [
      {
        "id": "number — รหัสรูป",
        "url": "string — URL รูปภาพ",
        "sort_order": "number — ลำดับ"
      }
    ],
    "packages": [
      {
        "id": "number — รหัสแพ็กเกจ",
        "name": "string — ชื่อแพ็กเกจ",
        "price_per_person": "number — ราคาต่อคน",
        "included_text": "string — สิ่งที่รวม",
        "excluded_text": "string — สิ่งที่ไม่รวม"
      }
    ],
    "booking_requirements": {
      "require_national_id": "boolean — ต้องกรอกเลขบัตรหรือไม่",
      "require_experience": "boolean — ต้องกรอกประสบการณ์หรือไม่",
      "require_equipment_size": "boolean — ต้องกรอกไซซ์อุปกรณ์หรือไม่",
      "require_food_allergy": "boolean — ต้องกรอกการแพ้อาหารหรือไม่",
      "require_food_preference": "boolean — ต้องกรอกรูปแบบอาหารหรือไม่",
      "min_age_override": "number|null — อายุขั้นต่ำเพิ่มเติมของทริป"
    },
    "policies": {
      "refund_policy_text": "string — นโยบายยกเลิก/คืนเงิน",
      "risk_policy_text": "string — ข้อความยอมรับความเสี่ยง"
    },
    "organizer": {
      "id": "number — รหัสผู้จัด",
      "display_name": "string — ชื่อผู้จัด"
    },
    "booking_open": "boolean — เปิดให้จองได้หรือไม่"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 404 | Trip not found |
| 410 | Trip no longer bookable |
| 500 | Internal server error |

**Related DB Tables:** trips, trip_images, trip_packages, trip_booking_requirements, trip_policies, users, user_profiles, bookings
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage

---

### `POST /api/organizer/trips`

**Description:** สร้างทริปใหม่โดยผู้จัดทัวร์ที่ได้รับอนุมัติแล้ว

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "title": "string — ชื่อทริป",
  "activity_type": "string — ประเภทกิจกรรม",
  "destination_name": "string — สถานที่ท่องเที่ยว",
  "meeting_point": "string — จุดนัดหมาย",
  "google_map_url": "string — ลิงก์ Google Map",
  "travel_date": "string(datetime) — วันเวลาเดินทาง ใช้ ICT",
  "cutoff_at": "string(datetime) — วันเวลาปิดรับจอง ใช้ ICT",
  "capacity": "number — จำนวนรับรวมทั้งทริป",
  "packages": [
    {
      "name": "string — ชื่อแพ็กเกจ",
      "price_per_person": "number — ราคาต่อคน",
      "included_text": "string — สิ่งที่รวม",
      "excluded_text": "string — สิ่งที่ไม่รวม"
    }
  ],
  "booking_requirements": {
    "require_national_id": "boolean — ต้องกรอกเลขบัตรหรือไม่",
    "require_experience": "boolean — ต้องกรอกประสบการณ์หรือไม่",
    "require_equipment_size": "boolean — ต้องกรอกไซซ์อุปกรณ์หรือไม่",
    "require_food_allergy": "boolean — ต้องกรอกแพ้อาหารหรือไม่",
    "require_food_preference": "boolean — ต้องกรอกรูปแบบอาหารหรือไม่",
    "min_age_override": "number|null — อายุขั้นต่ำเพิ่มเติม"
  },
  "policies": {
    "refund_policy_text": "string — นโยบายยกเลิก/คืนเงินรายทริป",
    "risk_policy_text": "string — ข้อความยอมรับความเสี่ยงรายทริป"
  },
  "image_file_tokens": [
    "string — token อ้างอิงรูปที่อัปโหลดแล้ว"
  ]
}
```

**Response (200):**
```json
{
  "trip": {
    "id": "number — รหัสทริป",
    "status": "string — draft",
    "title": "string — ชื่อทริป",
    "travel_date": "string(datetime) — วันเดินทาง",
    "cutoff_at": "string(datetime) — วันปิดรับจอง",
    "capacity": "number — จำนวนรับรวม"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ต้องเป็น organizer approved |
| 422 | Business validation failed เช่น cutoff ไม่ก่อน travel_date |
| 500 | Internal server error |

**Related DB Tables:** trips, trip_packages, trip_booking_requirements, trip_policies, trip_images, file_assets
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage

---

### `PUT /api/organizer/trips/{id}`

**Description:** แก้ไขข้อมูลทริปของผู้จัด โดยหลังมี booking แล้วแก้ไขได้เฉพาะรายละเอียดทั่วไปและจำนวนที่นั่งตามกติกาธุรกิจ

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "title": "string — ชื่อทริป",
  "destination_name": "string — สถานที่ท่องเที่ยว",
  "meeting_point": "string — จุดนัดหมาย",
  "google_map_url": "string — ลิงก์ Google Map",
  "capacity": "number — จำนวนรับรวม",
  "description_fields": {
    "preparation_text": "string|null — สิ่งที่ต้องเตรียม",
    "additional_note": "string|null — หมายเหตุเพิ่มเติม"
  },
  "image_file_tokens": [
    "string — token อ้างอิงรูปที่อัปโหลดใหม่"
  ]
}
```

**Response (200):**
```json
{
  "message": "string — อัปเดตทริปสำเร็จ",
  "trip": {
    "id": "number — รหัสทริป",
    "status": "string — draft | open | closed | cancelled",
    "updated_at": "string(datetime) — วันเวลาแก้ไขล่าสุด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริปหรือไม่มีสิทธิ์ |
| 404 | Trip not found |
| 409 | แก้ไข field ที่ห้ามแก้หลังมี booking แล้ว |
| 422 | Validation failed |
| 500 | Internal server error |

**Related DB Tables:** trips, trip_images, bookings, file_assets
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage

---

### `POST /api/organizer/trips/{id}/open`

**Description:** เปิดขายทริป

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "id": "number — trip id จาก path"
}
```

**Response (200):**
```json
{
  "message": "string — เปิดขายทริปสำเร็จ",
  "trip": {
    "id": "number — รหัสทริป",
    "status": "string — open"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Trip is not ready to open |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Trip not found |
| 409 | Trip already open หรือเลย cut-off แล้ว |
| 500 | Internal server error |

**Related DB Tables:** trips
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/organizer/trips/{id}/close`

**Description:** ปิดขายทริปด้วยตนเอง

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "close_reason": "string|null — เหตุผลในการปิดทริป"
}
```

**Response (200):**
```json
{
  "message": "string — ปิดขายทริปสำเร็จ",
  "trip": {
    "id": "number — รหัสทริป",
    "status": "string — closed"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Trip is not in closable state |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Trip not found |
| 500 | Internal server error |

**Related DB Tables:** trips, notifications
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `GET /api/organizer/trips`

**Description:** ดูรายการทริปทั้งหมดของผู้จัดทัวร์

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "status": "string|null — draft | open | closed | cancelled",
  "page": "number — หน้าปัจจุบัน",
  "page_size": "number — จำนวนรายการต่อหน้า"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัสทริป",
      "title": "string — ชื่อทริป",
      "travel_date": "string(datetime) — วันเดินทาง",
      "cutoff_at": "string(datetime) — วันปิดรับจอง",
      "capacity": "number — จำนวนรับรวม",
      "approved_bookings": "number — จำนวน booking ที่อนุมัติแล้ว",
      "status": "string — draft | open | closed | cancelled"
    }
  ],
  "pagination": {
    "page": "number — หน้าปัจจุบัน",
    "page_size": "number — จำนวนรายการต่อหน้า",
    "total": "number — จำนวนทั้งหมด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 500 | Internal server error |

**Related DB Tables:** trips, bookings
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/organizer/trips/{id}/cost-items`

**Description:** เพิ่มรายการต้นทุนคงที่ต่อทริป

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "items": [
    {
      "cost_master_item_id": "number|null — อ้างอิง master item หากมี",
      "item_name": "string — ชื่อต้นทุน",
      "amount": "number — จำนวนเงิน"
    }
  ]
}
```

**Response (200):**
```json
{
  "trip_id": "number — รหัสทริป",
  "cost_summary": {
    "total_cost": "number — ต้นทุนรวมทั้งทริป",
    "cost_per_person": "number — ต้นทุนต่อคนจาก capacity"
  },
  "items": [
    {
      "id": "number — รหัสต้นทุน",
      "item_name": "string — ชื่อต้นทุน",
      "amount": "number — จำนวนเงิน"
    }
  ]
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Trip not found |
| 422 | Amount invalid |
| 500 | Internal server error |

**Related DB Tables:** trip_cost_items, cost_master_items, trips
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/organizer/cost-masters`

**Description:** ดูรายการ master data ต้นทุนที่ผู้จัดสร้างไว้

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "is_active": "boolean|null — กรองรายการที่ใช้งานอยู่"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัส master item",
      "name": "string — ชื่อรายการต้นทุน",
      "is_active": "boolean — สถานะใช้งาน"
    }
  ]
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 500 | Internal server error |

**Related DB Tables:** cost_master_items
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/organizer/cost-masters`

**Description:** เพิ่ม master data ต้นทุนสำหรับนำกลับมาใช้ซ้ำ

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "name": "string — ชื่อรายการต้นทุน"
}
```

**Response (200):**
```json
{
  "item": {
    "id": "number — รหัส master item",
    "name": "string — ชื่อรายการต้นทุน",
    "is_active": "boolean — true"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 409 | Duplicate master item name |
| 500 | Internal server error |

**Related DB Tables:** cost_master_items
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/organizer/bank-accounts`

**Description:** ดูบัญชีธนาคารของผู้จัดทัวร์

**Auth / Permission:** Organizer approved only

**Request:**
```json
{}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัสบัญชี",
      "account_name": "string — ชื่อเจ้าของบัญชี",
      "bank_name": "string — ธนาคาร",
      "branch_name": "string — สาขา",
      "account_type": "string — ประเภทบัญชี",
      "account_number_masked": "string — เลขบัญชีแบบปกปิดบางส่วน"
    }
  ]
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 500 | Internal server error |

**Related DB Tables:** bank_accounts
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/organizer/bank-accounts`

**Description:** เพิ่มบัญชีธนาคารสำหรับรับชำระเงิน

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "account_name": "string — ชื่อบุคคลหรือชื่อนิติบุคคล",
  "bank_name": "string — ธนาคาร",
  "branch_name": "string — สาขา",
  "account_type": "string — ประเภทบัญชี",
  "account_number": "string — เลขบัญชี"
}
```

**Response (200):**
```json
{
  "bank_account": {
    "id": "number — รหัสบัญชี",
    "account_name": "string — ชื่อบัญชี",
    "bank_name": "string — ธนาคาร",
    "branch_name": "string — สาขา",
    "account_type": "string — ประเภทบัญชี",
    "account_number_masked": "string — เลขบัญชีแบบปกปิดบางส่วน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 422 | Bank account validation failed |
| 500 | Internal server error |

**Related DB Tables:** bank_accounts
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `PUT /api/organizer/bank-accounts/{id}`

**Description:** แก้ไขบัญชีธนาคารของผู้จัดทัวร์

**Auth / Permission:** Organizer approved only, owner of bank account

**Request:**
```json
{
  "account_name": "string — ชื่อบุคคลหรือชื่อนิติบุคคล",
  "bank_name": "string — ธนาคาร",
  "branch_name": "string — สาขา",
  "account_type": "string — ประเภทบัญชี",
  "account_number": "string — เลขบัญชี"
}
```

**Response (200):**
```json
{
  "message": "string — อัปเดตบัญชีธนาคารสำเร็จ",
  "bank_account": {
    "id": "number — รหัสบัญชี",
    "account_number_masked": "string — เลขบัญชีแบบปกปิดบางส่วน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของบัญชี |
| 404 | Bank account not found |
| 422 | Bank account validation failed |
| 500 | Internal server error |

**Related DB Tables:** bank_accounts
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/organizer/promptpay-profile`

**Description:** ดูข้อมูล PromptPay profile ของผู้จัดทัวร์

**Auth / Permission:** Organizer approved only

**Request:**
```json
{}
```

**Response (200):**
```json
{
  "promptpay_profile": {
    "id": "number — รหัส PromptPay profile",
    "promptpay_type": "string — national_id | phone",
    "promptpay_value_masked": "string — ค่า PromptPay แบบปกปิดบางส่วน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 404 | PromptPay profile not found |
| 500 | Internal server error |

**Related DB Tables:** promptpay_profiles
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/organizer/promptpay-profile`

**Description:** บันทึกหรืออัปเดต PromptPay profile ของผู้จัดทัวร์

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "promptpay_type": "string — national_id | phone",
  "promptpay_value": "string — เลขบัตรประชาชนหรือเบอร์โทร"
}
```

**Response (200):**
```json
{
  "promptpay_profile": {
    "id": "number — รหัส PromptPay profile",
    "promptpay_type": "string — national_id | phone",
    "promptpay_value_masked": "string — ค่าแบบปกปิดบางส่วน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 422 | PromptPay validation failed |
| 500 | Internal server error |

**Related DB Tables:** promptpay_profiles
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/organizer/promptpay-qr`

**Description:** แสดง PromptPay QR แบบ generate on the fly จากข้อมูลผู้จัด โดยไม่ระบุยอดเงิน

**Auth / Permission:** Organizer approved only

**Request:**
```json
{}
```

**Response (200):**
```json
{
  "qr_payload": "string — promptpay payload string",
  "qr_image_base64": "string — QR image ในรูปแบบ base64",
  "promptpay_type": "string — national_id | phone"
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 404 | PromptPay profile not found |
| 500 | Internal server error |

**Related DB Tables:** promptpay_profiles
**Related Systems:** TRIP Backend API, PostgreSQL, soldair/node-qrcode

---

### `POST /api/bookings`

**Description:** สร้าง booking สำหรับนักท่องเที่ยว 1 คนต่อ 1 booking พร้อมบันทึกการยอมรับนโยบาย

**Auth / Permission:** Traveler or Organizer approved

**Request:**
```json
{
  "trip_id": "number — รหัสทริป",
  "trip_package_id": "number — รหัสแพ็กเกจ",
  "traveler_details": {
    "first_name": "string — ชื่อ",
    "last_name": "string — นามสกุล",
    "phone": "string — เบอร์โทร",
    "email": "string — อีเมล",
    "emergency_phone": "string — เบอร์ติดต่อฉุกเฉิน",
    "emergency_relation": "string — ความสัมพันธ์เจ้าของเบอร์",
    "medical_condition": "string — โรคประจำตัว",
    "national_id": "string|null — เลขบัตรประชาชนถ้าทริปบังคับ",
    "activity_experience": "string|null — ประสบการณ์กิจกรรมถ้าทริปบังคับ",
    "equipment_size": "string|null — ไซซ์อุปกรณ์ถ้าทริปบังคับ",
    "food_allergy": "string|null — แพ้อาหารถ้าทริปบังคับ",
    "food_preference": "string|null — รูปแบบอาหารถ้าทริปบังคับ",
    "age_years": "number — อายุปีเต็ม ณ วันที่จอง"
  },
  "accepted_consents": [
    {
      "consent_type": "string — pdpa | health_data | risk_acknowledgement | refund_policy | underage_policy",
      "consent_version": "string — เวอร์ชันข้อความ",
      "accepted_at": "string(datetime) — วันที่เวลาที่ยอมรับ"
    }
  ]
}
```

**Response (200):**
```json
{
  "booking": {
    "id": "number — รหัส booking",
    "booking_status": "string — payment_pending",
    "payment_status": "string — pending",
    "trip_id": "number — รหัสทริป",
    "trip_package_id": "number — รหัสแพ็กเกจ",
    "amount_due": "number — ยอดที่ต้องชำระเต็มจำนวน"
  },
  "payment_instructions": {
    "bank_accounts": [
      {
        "id": "number — รหัสบัญชี",
        "bank_name": "string — ธนาคาร",
        "account_name": "string — ชื่อบัญชี",
        "account_number_masked": "string — เลขบัญชีแบบปกปิดบางส่วน"
      }
    ],
    "promptpay": {
      "available": "boolean — มี PromptPay หรือไม่",
      "qr_url": "string|null — URL สำหรับเรียก QR",
      "promptpay_type": "string|null — national_id | phone"
    }
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — role not allowed |
| 404 | Trip or package not found |
| 409 | Trip closed, cancelled, or past cut-off |
| 422 | Booking validation failed เช่น อายุไม่ผ่านหรือข้อมูลไม่ครบ |
| 500 | Internal server error |

**Related DB Tables:** bookings, booking_traveler_details, user_consents, trips, trip_packages, trip_booking_requirements, trip_policies, bank_accounts, promptpay_profiles
**Related Systems:** TRIP Backend API, PostgreSQL, soldair/node-qrcode

---

### `GET /api/bookings/me`

**Description:** ดูรายการ booking ของผู้ใช้ปัจจุบัน

**Auth / Permission:** Authenticated user

**Request:**
```json
{
  "booking_status": "string|null — filter ตามสถานะ booking",
  "payment_status": "string|null — filter ตามสถานะการชำระเงิน",
  "page": "number — หน้าปัจจุบัน",
  "page_size": "number — จำนวนรายการต่อหน้า"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัส booking",
      "trip_id": "number — รหัสทริป",
      "trip_title": "string — ชื่อทริป",
      "travel_date": "string(datetime) — วันเดินทาง",
      "booking_status": "string — payment_pending | payment_submitted | approved | rejected | refunded",
      "payment_status": "string — pending | submitted | verified | rejected",
      "amount_due": "number — ยอดชำระ"
    }
  ],
  "pagination": {
    "page": "number — หน้าปัจจุบัน",
    "page_size": "number — จำนวนรายการต่อหน้า",
    "total": "number — จำนวนทั้งหมด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 500 | Internal server error |

**Related DB Tables:** bookings, trips, trip_packages
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/bookings/{id}`

**Description:** ดูรายละเอียด booking ของตนเอง

**Auth / Permission:** Booking owner, Organizer owner of trip, or Admin

**Request:**
```json
{
  "id": "number — booking id จาก path"
}
```

**Response (200):**
```json
{
  "booking": {
    "id": "number — รหัส booking",
    "booking_status": "string — สถานะ booking",
    "payment_status": "string — สถานะชำระเงิน",
    "approved_at": "string(datetime)|null — วันที่อนุมัติ",
    "rejected_at": "string(datetime)|null — วันที่ปฏิเสธ"
  },
  "trip": {
    "id": "number — รหัสทริป",
    "title": "string — ชื่อทริป",
    "travel_date": "string(datetime) — วันเดินทาง"
  },
  "package": {
    "id": "number — รหัสแพ็กเกจ",
    "name": "string — ชื่อแพ็กเกจ",
    "price_per_person": "number — ราคา"
  },
  "traveler_details": {
    "first_name": "string — ชื่อ",
    "last_name": "string — นามสกุล",
    "phone": "string — เบอร์โทร",
    "email": "string — อีเมล",
    "emergency_phone": "string — เบอร์ฉุกเฉิน",
    "emergency_relation": "string — ความสัมพันธ์",
    "medical_condition": "string — โรคประจำตัว",
    "national_id_masked": "string|null — เลขบัตรแบบปกปิด",
    "activity_experience": "string|null — ประสบการณ์",
    "equipment_size": "string|null — ไซซ์อุปกรณ์",
    "food_allergy": "string|null — การแพ้อาหาร",
    "food_preference": "string|null — รูปแบบอาหาร",
    "age_years": "number — อายุ"
  },
  "payment": {
    "amount_due": "number — ยอดชำระ",
    "latest_record": {
      "payment_method": "string|null — bank_transfer | promptpay_qr",
      "submitted_at": "string(datetime)|null — วันที่ส่งหลักฐาน",
      "verified_at": "string(datetime)|null — วันที่ยืนยัน",
      "rejected_at": "string(datetime)|null — วันที่ปฏิเสธ",
      "rejection_reason": "string|null — เหตุผลปฏิเสธ"
    }
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — ไม่มีสิทธิ์ดู booking นี้ |
| 404 | Booking not found |
| 500 | Internal server error |

**Related DB Tables:** bookings, booking_traveler_details, payment_records, trips, trip_packages
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/bookings/{id}/payment-proof`

**Description:** อัปโหลดหลักฐานการชำระเงินของ booking

**Auth / Permission:** Booking owner only

**Request:**
```json
{
  "payment_method": "string — bank_transfer | promptpay_qr",
  "proof_file_token": "string — token อ้างอิงไฟล์หลักฐานที่อัปโหลดแล้ว",
  "reference_note": "string|null — หมายเหตุหรือเลขอ้างอิงการชำระเงิน"
}
```

**Response (200):**
```json
{
  "payment_record": {
    "id": "number — รหัส payment record",
    "booking_id": "number — รหัส booking",
    "payment_method": "string — bank_transfer | promptpay_qr",
    "submitted_at": "string(datetime) — วันที่ส่งหลักฐาน",
    "status": "string — submitted"
  },
  "booking": {
    "id": "number — รหัส booking",
    "payment_status": "string — submitted",
    "booking_status": "string — payment_submitted"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของ booking |
| 404 | Booking not found |
| 409 | Booking is not in payable state |
| 422 | File validation failed |
| 500 | Internal server error |

**Related DB Tables:** payment_records, bookings, file_assets, notifications, email_notification_logs
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage, Taximail SMTP

---

### `GET /api/organizer/bookings`

**Description:** ดูรายการ booking ของทริปที่ผู้จัดเป็นเจ้าของ

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "trip_id": "number|null — กรองตามทริป",
  "booking_status": "string|null — กรองตามสถานะ booking",
  "payment_status": "string|null — กรองตามสถานะชำระเงิน",
  "page": "number — หน้าปัจจุบัน",
  "page_size": "number — จำนวนรายการต่อหน้า"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัส booking",
      "trip_id": "number — รหัสทริป",
      "trip_title": "string — ชื่อทริป",
      "traveler_name": "string — ชื่อผู้จอง",
      "booking_status": "string — สถานะ booking",
      "payment_status": "string — สถานะชำระเงิน",
      "submitted_at": "string(datetime)|null — วันที่ส่งหลักฐานล่าสุด"
    }
  ],
  "pagination": {
    "page": "number — หน้าปัจจุบัน",
    "page_size": "number — จำนวนรายการต่อหน้า",
    "total": "number — จำนวนทั้งหมด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 500 | Internal server error |

**Related DB Tables:** bookings, booking_traveler_details, payment_records, trips
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/organizer/bookings/{id}`

**Description:** ดูรายละเอียด booking ฝั่งผู้จัด รวมข้อมูลที่จำเป็นต่อการตรวจสอบและ remark ภายใน

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "id": "number — booking id จาก path"
}
```

**Response (200):**
```json
{
  "booking": {
    "id": "number — รหัส booking",
    "booking_status": "string — สถานะ booking",
    "payment_status": "string — สถานะชำระเงิน"
  },
  "traveler": {
    "user_id": "number — รหัสผู้ใช้",
    "first_name": "string — ชื่อ",
    "last_name": "string — นามสกุล",
    "phone": "string — เบอร์โทร",
    "email": "string — อีเมล",
    "emergency_phone": "string — เบอร์ฉุกเฉิน",
    "emergency_relation": "string — ความสัมพันธ์",
    "medical_condition": "string — โรคประจำตัว",
    "national_id_masked": "string|null — เลขบัตรแบบปกปิด",
    "activity_experience": "string|null — ประสบการณ์",
    "equipment_size": "string|null — ไซซ์อุปกรณ์",
    "food_allergy": "string|null — แพ้อาหาร",
    "food_preference": "string|null — อาหารที่ต้องการ"
  },
  "payment_records": [
    {
      "id": "number — รหัส payment record",
      "payment_method": "string — bank_transfer | promptpay_qr",
      "submitted_at": "string(datetime) — วันที่ส่งหลักฐาน",
      "proof_file_url": "string — URL สำหรับเปิดหลักฐานผ่าน backend",
      "status": "string — submitted | verified | rejected",
      "rejection_reason": "string|null — เหตุผลปฏิเสธ"
    }
  ],
  "booking_remarks": [
    {
      "id": "number — รหัส remark",
      "remark_text": "string — ข้อความ remark",
      "created_at": "string(datetime) — วันที่สร้าง"
    }
  ],
  "user_remarks": [
    {
      "id": "number — รหัส remark ผู้ใช้",
      "remark_text": "string — ข้อความ remark",
      "created_at": "string(datetime) — วันที่สร้าง"
    }
  ]
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Booking not found |
| 500 | Internal server error |

**Related DB Tables:** bookings, booking_traveler_details, payment_records, booking_remarks, user_remarks, trips, file_assets
**Related Systems:** TRIP Backend API, PostgreSQL, Local File Storage

---

### `POST /api/organizer/bookings/{id}/payment-verify`

**Description:** ผู้จัดยืนยันการชำระเงิน ระบบจะประเมินเงื่อนไขและอนุมัติ booking อัตโนมัติเมื่อครบ

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "payment_record_id": "number — รหัส payment record ที่จะยืนยัน",
  "verify_note": "string|null — หมายเหตุการยืนยัน"
}
```

**Response (200):**
```json
{
  "payment_record": {
    "id": "number — รหัส payment record",
    "status": "string — verified",
    "verified_at": "string(datetime) — วันที่ยืนยัน"
  },
  "booking": {
    "id": "number — รหัส booking",
    "payment_status": "string — verified",
    "booking_status": "string — approved | rejected | paid_verified",
    "auto_decision_reason": "string — approved_when_conditions_met | rejected_when_conditions_failed"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body หรือ payment record ไม่ถูกต้อง |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Booking or payment record not found |
| 409 | Payment already verified/rejected |
| 422 | Booking business rule failed |
| 500 | Internal server error |

**Related DB Tables:** payment_records, bookings, booking_traveler_details, trips, notifications, email_notification_logs
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `POST /api/organizer/bookings/{id}/payment-reject`

**Description:** ผู้จัดปฏิเสธหลักฐานการชำระเงิน

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "payment_record_id": "number — รหัส payment record",
  "rejection_reason": "string — เหตุผลปฏิเสธ เช่น จ่ายไม่ครบ"
}
```

**Response (200):**
```json
{
  "payment_record": {
    "id": "number — รหัส payment record",
    "status": "string — rejected",
    "rejected_at": "string(datetime) — วันที่ปฏิเสธ",
    "rejection_reason": "string — เหตุผลปฏิเสธ"
  },
  "booking": {
    "id": "number — รหัส booking",
    "payment_status": "string — rejected",
    "booking_status": "string — payment_pending"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Booking or payment record not found |
| 409 | Payment already verified/rejected |
| 500 | Internal server error |

**Related DB Tables:** payment_records, bookings, notifications, email_notification_logs
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `POST /api/organizer/bookings/{id}/reject`

**Description:** ปฏิเสธ booking หลังการตรวจสอบเงื่อนไข หรือกรณีธุรกิจที่ไม่ผ่าน

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "rejection_reason": "string — เหตุผลปฏิเสธ booking",
  "refund_required": "boolean — ต้องคืนเงินหรือไม่",
  "refund_amount": "number|null — จำนวนเงินที่ต้องคืน"
}
```

**Response (200):**
```json
{
  "booking": {
    "id": "number — รหัส booking",
    "booking_status": "string — rejected",
    "rejected_at": "string(datetime) — วันที่ปฏิเสธ"
  },
  "refund": {
    "created": "boolean — สร้างรายการคืนเงินหรือไม่",
    "refund_status": "string|null — pending | completed | rejected",
    "refund_amount": "number|null — จำนวนเงินคืน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Booking not found |
| 409 | Booking already finalized |
| 422 | Refund data required but incomplete |
| 500 | Internal server error |

**Related DB Tables:** bookings, refunds, notifications, email_notification_logs
**Related Systems:** TRIP Backend API, PostgreSQL, Taximail SMTP

---

### `POST /api/organizer/bookings/{id}/remarks`

**Description:** เพิ่ม remark ภายในระดับ booking

**Auth / Permission:** Organizer approved only, owner of trip

**Request:**
```json
{
  "remark_text": "string — ข้อความ remark ภายใน"
}
```

**Response (200):**
```json
{
  "remark": {
    "id": "number — รหัส remark",
    "booking_id": "number — รหัส booking",
    "remark_text": "string — ข้อความ remark",
    "created_at": "string(datetime) — วันที่สร้าง"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของทริป |
| 404 | Booking not found |
| 500 | Internal server error |

**Related DB Tables:** booking_remarks, bookings, trips
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/organizer/travelers/{userId}/remarks`

**Description:** เพิ่ม remark ภายในระดับผู้ใช้

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "remark_text": "string — ข้อความ remark ภายใน"
}
```

**Response (200):**
```json
{
  "remark": {
    "id": "number — รหัส remark",
    "target_user_id": "number — รหัสผู้ใช้ที่ถูก remark",
    "remark_text": "string — ข้อความ remark",
    "created_at": "string(datetime) — วันที่สร้าง"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 404 | Traveler not found |
| 500 | Internal server error |

**Related DB Tables:** user_remarks, users
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/notifications`

**Description:** ดูรายการแจ้งเตือนในระบบของผู้ใช้

**Auth / Permission:** Authenticated user

**Request:**
```json
{
  "is_read": "boolean|null — กรองสถานะอ่านแล้ว",
  "page": "number — หน้าปัจจุบัน",
  "page_size": "number — จำนวนรายการต่อหน้า"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "id": "number — รหัส notification",
      "event_type": "string — ประเภทเหตุการณ์",
      "title": "string — หัวข้อ",
      "message": "string — เนื้อความ",
      "is_read": "boolean — อ่านแล้วหรือไม่",
      "related_entity_type": "string|null — trip | booking | organizer_request",
      "related_entity_id": "number|null — รหัส entity ที่เกี่ยวข้อง",
      "created_at": "string(datetime) — วันที่สร้าง"
    }
  ],
  "pagination": {
    "page": "number — หน้าปัจจุบัน",
    "page_size": "number — จำนวนรายการต่อหน้า",
    "total": "number — จำนวนทั้งหมด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 500 | Internal server error |

**Related DB Tables:** notifications
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/notifications/{id}/read`

**Description:** ทำเครื่องหมายว่า notification ถูกอ่านแล้ว

**Auth / Permission:** Owner of notification

**Request:**
```json
{
  "id": "number — notification id จาก path"
}
```

**Response (200):**
```json
{
  "notification": {
    "id": "number — รหัส notification",
    "is_read": "boolean — true",
    "read_at": "string(datetime) — วันที่อ่าน"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 401 | Unauthorized |
| 403 | Forbidden — ไม่ใช่เจ้าของ notification |
| 404 | Notification not found |
| 500 | Internal server error |

**Related DB Tables:** notifications
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/reports/organizer/trips`

**Description:** รายงานฝั่งผู้จัดทัวร์สำหรับยอดจอง ที่นั่งคงเหลือ ยอดชำระ และต้นทุน/กำไรต่อทริป

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "travel_date_from": "string(date)|null — วันที่เริ่มต้น",
  "travel_date_to": "string(date)|null — วันที่สิ้นสุด"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "trip_id": "number — รหัสทริป",
      "trip_title": "string — ชื่อทริป",
      "capacity": "number — จำนวนรับรวม",
      "approved_bookings": "number — จำนวน booking ที่อนุมัติแล้ว",
      "remaining_seats": "number — จำนวนที่นั่งคงเหลือ",
      "gross_revenue": "number — รายได้รวมจาก booking",
      "total_cost": "number — ต้นทุนรวม",
      "gross_profit": "number — กำไรขั้นต้น",
      "payment_summary": {
        "pending": "number — จำนวนรอชำระ",
        "submitted": "number — จำนวนส่งหลักฐานแล้ว",
        "verified": "number — จำนวนยืนยันแล้ว",
        "rejected": "number — จำนวนปฏิเสธหลักฐาน"
      }
    }
  ]
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 500 | Internal server error |

**Related DB Tables:** trips, bookings, payment_records, trip_cost_items, trip_packages
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/reports/organizer/refunds`

**Description:** รายงาน refund ระดับรายการต่อ booking พร้อมสถานะและจำนวนเงิน

**Auth / Permission:** Organizer approved only

**Request:**
```json
{
  "refund_status": "string|null — pending | completed | rejected",
  "travel_date_from": "string(date)|null — วันที่เริ่มต้น",
  "travel_date_to": "string(date)|null — วันที่สิ้นสุด"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "refund_id": "number — รหัส refund",
      "booking_id": "number — รหัส booking",
      "trip_id": "number — รหัสทริป",
      "trip_title": "string — ชื่อทริป",
      "traveler_name": "string — ชื่อนักท่องเที่ยว",
      "refund_status": "string — pending | completed | rejected",
      "refund_amount": "number — จำนวนเงินคืน",
      "refunded_at": "string(datetime)|null — วันที่คืนเงิน"
    }
  ]
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 403 | Forbidden — organizer approved only |
| 500 | Internal server error |

**Related DB Tables:** refunds, bookings, trips, booking_traveler_details
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `GET /api/reports/admin/organizer-performance`

**Description:** รายงาน performance ของผู้จัดสำหรับ admin

**Auth / Permission:** Admin only

**Request:**
```json
{
  "page": "number — หน้าปัจจุบัน",
  "page_size": "number — จำนวนรายการต่อหน้า"
}
```

**Response (200):**
```json
{
  "items": [
    {
      "organizer_user_id": "number — รหัสผู้จัด",
      "organizer_name": "string — ชื่อผู้จัด",
      "trip_count": "number — จำนวนทริปที่สร้าง",
      "booking_count": "number — จำนวนการจองทั้งหมด",
      "gross_sales": "number — ยอดขายรวม",
      "cancellation_rate": "number — อัตราการยกเลิก",
      "review_score": "number|null — คะแนนรีวิวหรือความพึงพอใจ"
    }
  ],
  "pagination": {
    "page": "number — หน้าปัจจุบัน",
    "page_size": "number — จำนวนรายการต่อหน้า",
    "total": "number — จำนวนทั้งหมด"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid query parameters |
| 401 | Unauthorized |
| 403 | Forbidden — admin only |
| 500 | Internal server error |

**Related DB Tables:** users, trips, bookings, refunds
**Related Systems:** TRIP Backend API, PostgreSQL

---

### `POST /api/content-reports`

**Description:** ส่งรายงานเนื้อหาหรือผู้ใช้งานที่ไม่เหมาะสม

**Auth / Permission:** Authenticated user

**Request:**
```json
{
  "trip_id": "number|null — รหัสทริปที่ถูกรายงาน",
  "reason": "string — เหตุผลการรายงาน",
  "detail": "string|null — รายละเอียดเพิ่มเติม"
}
```

**Response (200):**
```json
{
  "content_report": {
    "id": "number — รหัสรายงาน",
    "reporter_user_id": "number — ผู้รายงาน",
    "trip_id": "number|null — ทริปที่ถูกรายงาน",
    "reason": "string — เหตุผล",
    "status": "string — submitted"
  }
}
```

**Error Codes:**
| Code | Meaning |
|------|---------|
| 400 | Invalid request body |
| 401 | Unauthorized |
| 404 | Referenced trip not found |
| 422 | Reason required |
| 500 | Internal server error |

**Related DB Tables:** content_reports, notifications
**Related Systems:** TRIP Backend API, PostgreSQL

---

## Changelog
| Version | Date | Change |
|---------|------|--------|
| 1.0 | 2026-05-30 | Initial draft |