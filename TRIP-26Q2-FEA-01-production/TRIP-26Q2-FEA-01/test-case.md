---
id: TRIP-26Q2-FEA-01
type: test_case
title: Test Cases — Tripder
product_id: TRIP
status: draft
created_at: 2026-05-30
updated_at: 2026-05-30
---

# Test Cases: Tripder

## Summary
| Total | P0 | P1 | P2 | Happy Path | Edge Case | Error | Permission |
|-------|----|----|----|-----------:|----------:|------:|----------:|
| 40 | 26 | 11 | 3 | 20 | 8 | 7 | 5 |

## Test Cases

### TC-01: สมัครสมาชิกด้วย Email สำเร็จและได้บทบาทเริ่มต้นเป็นนักท่องเที่ยว

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R1 / API endpoint: Auth Register / User Story: ระบบสมาชิกและโปรไฟล์ |
| **Test Data** | อีเมลที่ยังไม่ลงทะเบียน (ระบุตอนรันเทสต์), รหัสผ่านตามกติการะบบ (ระบุตอนรันเทสต์), ชื่อ-นามสกุล (ระบุตอนรันเทสต์), เบอร์โทร (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ทดสอบยังไม่มีบัญชีด้วยอีเมลนี้ในระบบ

**Steps:**
1. เปิดหน้า Login / Register
2. เลือกสมัครสมาชิกด้วย Email
3. กรอกอีเมล รหัสผ่าน ชื่อ นามสกุล และเบอร์โทร
4. กดยืนยันสมัครสมาชิก
5. ตรวจสอบผลลัพธ์ที่หน้า Member Dashboard หรือหน้าหลังสมัครสำเร็จ
6. ตรวจสอบ Notification Center
7. ตรวจสอบอีเมลที่ใช้สมัคร

**Expected Result:** ระบบสร้างบัญชีใหม่สำเร็จ, ผู้ใช้มีบทบาทเริ่มต้นเป็นนักท่องเที่ยว, เข้าสู่ระบบได้ทันทีหรือถูกพาไปหน้าที่กำหนด, มี in-app notification และ email แจ้งสมัครสำเร็จ

**Notes:** ใช้ทดสอบทั้ง UI flow, API register, การบันทึก user/profile และ notification

---

### TC-02: สมัครสมาชิกด้วย Google สำเร็จสำหรับผู้ใช้ใหม่

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R1 / API endpoint: Google Login / User Story: ระบบสมาชิกและโปรไฟล์ |
| **Test Data** | บัญชี Google ที่ยังไม่เคยใช้กับระบบ (ระบุตอนรันเทสต์) |

**Precondition:** มีการตั้งค่า Google Login ใน environment ทดสอบเรียบร้อย

**Steps:**
1. เปิดหน้า Login / Register
2. เลือกเข้าสู่ระบบ/สมัครด้วย Google
3. ยืนยันตัวตนกับ Google
4. ยอมรับการเชื่อมต่อกลับสู่ระบบ
5. ตรวจสอบหน้า landing หลังเข้าสู่ระบบ
6. ตรวจสอบ Notification Center และอีเมล

**Expected Result:** ระบบสร้างบัญชีใหม่จาก Google ได้สำเร็จ, role เริ่มต้นเป็นนักท่องเที่ยว, บันทึก provider เป็น google, ผู้ใช้ใช้งานระบบต่อได้, มีการแจ้งเตือนสมัครสำเร็จ

**Notes:** ครอบคลุม integration กับ social auth provider

---

### TC-03: สมัครสมาชิกด้วย Facebook สำเร็จสำหรับผู้ใช้ใหม่

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P1 |
| **Related** | HLR R1 / API endpoint: Facebook Login / User Story: ระบบสมาชิกและโปรไฟล์ |
| **Test Data** | บัญชี Facebook ที่ยังไม่เคยใช้กับระบบ (ระบุตอนรันเทสต์) |

**Precondition:** มีการตั้งค่า Facebook Login ใน environment ทดสอบเรียบร้อย

**Steps:**
1. เปิดหน้า Login / Register
2. เลือกเข้าสู่ระบบ/สมัครด้วย Facebook
3. ยืนยันตัวตนกับ Facebook
4. กลับเข้าสู่ระบบ Tripder
5. ตรวจสอบผลลัพธ์หลังสมัครสำเร็จ

**Expected Result:** ระบบสร้างบัญชีใหม่จาก Facebook ได้สำเร็จ, บทบาทเริ่มต้นเป็นนักท่องเที่ยว, ผู้ใช้เข้าถึงหน้า member ได้

**Notes:** ตรวจสอบการสร้างบัญชีใหม่ไม่ซ้ำกับ provider อื่น

---

### TC-04: เชื่อมบัญชี social login ด้วยอีเมลเดียวกันโดยให้ผู้ใช้ยืนยันการเชื่อมบัญชีเอง

| Field | Value |
|-------|-------|
| **Type** | Edge Case |
| **Priority** | P0 |
| **Related** | HLR R1 / API endpoint: Google Login, Facebook Login / User Story: ระบบสมาชิกและโปรไฟล์ |
| **Test Data** | บัญชีผู้ใช้ที่สมัครแล้วด้วย Email (ระบุตอนรันเทสต์), บัญชี social provider ที่ใช้อีเมลเดียวกัน (ระบุตอนรันเทสต์) |

**Precondition:** มีบัญชีในระบบด้วยอีเมลเดียวกันอยู่แล้ว

**Steps:**
1. เข้าหน้า Login / Register
2. เลือกเข้าสู่ระบบด้วย social provider ที่ใช้อีเมลเดียวกับบัญชีเดิม
3. สังเกตหน้าจอ/ขั้นตอนยืนยันการเชื่อมบัญชี
4. ยืนยันการเชื่อมบัญชี
5. เข้าระบบต่อ
6. ตรวจสอบว่า history/profile ยังเป็นบัญชีเดิม

**Expected Result:** ระบบไม่สร้างบัญชีซ้ำ, แจ้งให้ผู้ใช้ยืนยันการเชื่อมบัญชี, เมื่อยืนยันแล้วใช้บัญชีเดียวกันได้สำเร็จ

**Notes:** ทดสอบ business rule เรื่อง account linking

---

### TC-05: สมัครสมาชิกด้วย Email ซ้ำต้องไม่สำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Error Case |
| **Priority** | P0 |
| **Related** | HLR R1 / API endpoint: Auth Register / User Story: ระบบสมาชิกและโปรไฟล์ |
| **Test Data** | อีเมลที่มีอยู่แล้วในระบบ (ระบุตอนรันเทสต์), รหัสผ่านตามกติการะบบ (ระบุตอนรันเทสต์) |

**Precondition:** มีบัญชีด้วยอีเมลนี้อยู่แล้ว

**Steps:**
1. เปิดหน้าสมัครสมาชิกด้วย Email
2. กรอกอีเมลที่มีอยู่แล้ว
3. กรอกข้อมูลอื่นให้ครบ
4. กดยืนยันสมัครสมาชิก

**Expected Result:** ระบบไม่สร้างบัญชีซ้ำ, แสดงข้อความผิดพลาดชัดเจน, ไม่มีการสร้าง user/profile/notification ใหม่โดยไม่จำเป็น

**Notes:** ตรวจสอบทั้ง validation ฝั่ง UI และ API contract เรื่อง unique email

---

### TC-06: แก้ไขโปรไฟล์สำเร็จและข้อมูลถูกใช้ซ้ำในการจองครั้งถัดไป

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R1, R7 / API endpoint: Profile / User Story: edit profile |
| **Test Data** | บัญชีสมาชิกที่เข้าสู่ระบบได้ (ระบุตอนรันเทสต์), ชื่อ-นามสกุลใหม่ (ระบุตอนรันเทสต์), เบอร์โทรใหม่ (ระบุตอนรันเทสต์), อีเมลใหม่หรือเดิมตามสิทธิ์ระบบ (ระบุตอนรันเทสต์), ข้อมูลผู้ติดต่อฉุกเฉิน (ระบุตอนรันเทสต์), ข้อมูลโรคประจำตัว (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้เข้าสู่ระบบแล้ว

**Steps:**
1. ไปหน้า Profile Settings
2. แก้ไขข้อมูลส่วนตัวและข้อมูลใช้ซ้ำในการจอง
3. กดบันทึก
4. ออกจากหน้าแล้วกลับเข้ามาตรวจสอบอีกครั้ง
5. ไปทำ flow จองทริป
6. ตรวจสอบว่าฟอร์มจองถูกเติมจากข้อมูลล่าสุด

**Expected Result:** ระบบบันทึกโปรไฟล์สำเร็จ, แสดงค่าล่าสุดถูกต้อง, ข้อมูลถูกใช้ซ้ำในฟอร์มจองครั้งถัดไป

**Notes:** ครอบคลุมทั้ง persistence และ UI prefill

---

### TC-07: ผู้ใช้ที่ยังไม่ได้รับอนุมัติเป็นผู้จัดต้องเข้าใช้งานฝั่งผู้จัดไม่ได้

| Field | Value |
|-------|-------|
| **Type** | Permission |
| **Priority** | P0 |
| **Related** | HLR R2, R4 / API endpoint: Organizer area access / User Story: organizer approval |
| **Test Data** | บัญชีสมาชิกสถานะ traveler หรือ organizer_status ไม่ใช่ approved (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้ล็อกอินแล้วแต่ยังไม่ได้รับอนุมัติเป็นผู้จัด

**Steps:**
1. เข้าสู่ระบบด้วยบัญชีนักท่องเที่ยว
2. พยายามเข้าหน้า Organizer Dashboard โดยตรง
3. พยายามเข้าหน้า Trip List หรือ Trip Create โดยตรง
4. เรียก API สร้างทริปด้วย token เดิม

**Expected Result:** ระบบปฏิเสธการเข้าถึงทุกช่องทาง, UI redirect หรือแสดงข้อความไม่มีสิทธิ์, API ตอบกลับ unauthorized/forbidden ตามสัญญา API

**Notes:** ต้องทดสอบทั้ง UI route guard และ backend authorization

---

### TC-08: ส่งคำขออัปเกรดเป็นผู้จัดทัวร์พร้อมเอกสารขั้นต่ำครบถ้วนสำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R2 / API endpoint: Organizer request submit / User Story: request organizer upgrade |
| **Test Data** | บัญชีสมาชิกนักท่องเที่ยว (ระบุตอนรันเทสต์), ไฟล์บัตรประชาชนที่อนุญาต (ระบุตอนรันเทสต์), ไฟล์ใบอนุญาตนำเที่ยวหรือมัคคุเทศก์ที่อนุญาต (ระบุตอนรันเทสต์), ไฟล์หน้าสมุดบัญชีธนาคารที่อนุญาต (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้ล็อกอินเป็นนักท่องเที่ยว และยังไม่มีคำขอที่อยู่ระหว่างพิจารณา

**Steps:**
1. ไปหน้า Organizer Upgrade Request
2. กรอกข้อมูลคำขอ
3. อัปโหลดเอกสารขั้นต่ำครบทุกประเภท
4. กดส่งคำขอ
5. ตรวจสอบสถานะคำขอหลังส่ง
6. ตรวจสอบ Notification Center ของ admin และผู้ยื่นคำขอ

**Expected Result:** ระบบบันทึกคำขอสถานะ submitted, เก็บไฟล์เอกสารได้, ผู้ใช้ยังไม่มีสิทธิ์ organizer, มีการแจ้งเตือน admin และผู้ยื่นคำขอ

**Notes:** ครอบคลุม API upload, local file storage, notification และสถานะคำขอ

---

### TC-09: ส่งคำขออัปเกรดโดยเอกสารไม่ครบต้องไม่ผ่าน

| Field | Value |
|-------|-------|
| **Type** | Error Case |
| **Priority** | P0 |
| **Related** | HLR R2 / API endpoint: Organizer request submit / User Story: request organizer upgrade |
| **Test Data** | บัญชีสมาชิกนักท่องเที่ยว (ระบุตอนรันเทสต์), ไฟล์เอกสารไม่ครบตามขั้นต่ำ (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้ล็อกอินเป็นนักท่องเที่ยว

**Steps:**
1. เปิดหน้า Organizer Upgrade Request
2. กรอกข้อมูลคำขอ
3. อัปโหลดเอกสารเพียงบางส่วน
4. กดส่งคำขอ

**Expected Result:** ระบบไม่อนุญาตให้ส่งคำขอ, แสดงข้อผิดพลาดว่าขาดเอกสารขั้นต่ำที่จำเป็น, ไม่เปลี่ยนสถานะคำขอเป็น submitted

**Notes:** ตรวจสอบ validation ทั้งหน้าเว็บและ backend

---

### TC-10: Admin อนุมัติคำขอผู้จัดทัวร์สำเร็จและสิทธิ์เปลี่ยนทันที

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R2 / API endpoint: Admin organizer approval / User Story: review organizer requests |
| **Test Data** | บัญชี admin (ระบุตอนรันเทสต์), คำขออัปเกรดสถานะ submitted (ระบุตอนรันเทสต์) |

**Precondition:** มี organizer request สถานะ submitted และ admin เข้าสู่ระบบแล้ว

**Steps:**
1. ไปหน้า Organizer Approval Queue
2. เปิดดูรายละเอียดคำขอ
3. ตรวจสอบเอกสารแนบ
4. กดอนุมัติ
5. ตรวจสอบสถานะคำขอ
6. เข้าสู่ระบบด้วยบัญชีผู้ยื่นคำขอ
7. ตรวจสอบการเข้าถึง Organizer Dashboard

**Expected Result:** คำขอเปลี่ยนเป็น approved, user.role หรือ organizer_status เปลี่ยนตามแบบระบบ, ผู้ใช้เข้าใช้งานฝั่งผู้จัดได้, มีการแจ้งเตือนถึงผู้ขอ

**Notes:** ควรตรวจ audit log และ notification log ด้วย

---

### TC-11: Admin ปฏิเสธคำขอผู้จัดทัวร์พร้อมเหตุผลสำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P1 |
| **Related** | HLR R2 / API endpoint: Admin organizer rejection / User Story: review organizer requests |
| **Test Data** | บัญชี admin (ระบุตอนรันเทสต์), คำขออัปเกรดสถานะ submitted (ระบุตอนรันเทสต์), เหตุผลปฏิเสธตามนโยบายธุรกิจ (ระบุตอนรันเทสต์) |

**Precondition:** มีคำขออัปเกรดรอพิจารณา

**Steps:**
1. เปิดรายละเอียดคำขอในหน้า admin
2. เลือกปฏิเสธ
3. กรอกเหตุผลปฏิเสธ
4. ยืนยันการปฏิเสธ
5. ตรวจสอบสถานะคำขอ
6. ตรวจสอบการแจ้งเตือนของผู้ยื่นคำขอ

**Expected Result:** คำขอเปลี่ยนเป็น rejected, เก็บเหตุผลปฏิเสธ, ผู้ใช้ยังไม่มีสิทธิ์ organizer, มี notification และ email แจ้งผล

**Notes:** ตรวจสอบว่า admin สามารถ trace การตัดสินใจย้อนหลังได้

---

### TC-12: ผู้ใช้ทั่วไปต้องเข้าหน้าอนุมัติผู้จัดของ Admin ไม่ได้

| Field | Value |
|-------|-------|
| **Type** | Permission |
| **Priority** | P0 |
| **Related** | HLR R2 / API endpoint: Admin organizer approval / User Story: review organizer requests |
| **Test Data** | บัญชี traveler หรือ organizer ที่ไม่ใช่ admin (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้ non-admin เข้าสู่ระบบแล้ว

**Steps:**
1. พยายามเปิดหน้า Organizer Approval Queue โดยตรง
2. พยายามเปิดหน้า Organizer Approval Detail โดยตรง
3. เรียก API อนุมัติหรือปฏิเสธคำขอด้วย token non-admin

**Expected Result:** ระบบไม่อนุญาตให้เข้าถึงทั้งหน้าและ API, ไม่มีการเปลี่ยนสถานะคำขอเกิดขึ้น

**Notes:** ต้องเป็น P0 เพราะเกี่ยวกับสิทธิ์กำกับดูแล

---

### TC-13: แสดงรายการทริปสาธารณะที่เปิดขายและค้นหาตามกิจกรรม สถานที่ วันที่ได้

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R3 / API endpoint: Trip listing search / User Story: browse and search trips |
| **Test Data** | ชุดข้อมูลทริปเปิดขายหลายรายการที่ต่าง activity_type, destination_name, travel_date (ระบุตอนรันเทสต์) |

**Precondition:** มีทริปสถานะ open ในระบบมากกว่า 1 รายการ

**Steps:**
1. เปิดหน้า Trip Search / Listing
2. ดูรายการทริปทั้งหมด
3. กรองด้วยประเภทกิจกรรม
4. กรองด้วยสถานที่/ประเทศ
5. กรองด้วยวันที่เดินทาง
6. ลองใช้ตัวกรองร่วมกัน
7. เปิดดูรายละเอียดทริปจากรายการที่ค้นหาได้

**Expected Result:** ระบบแสดงเฉพาะทริปสถานะเปิดขาย, filter ทำงานถูกต้อง, กดเข้าหน้ารายละเอียดทริปได้, ผลลัพธ์สอดคล้องกับข้อมูลในฐานข้อมูล

**Notes:** ครอบคลุม API search และ UI browse flow

---

### TC-14: ทริปที่ปิดหรือเกิน cut-off ต้องไม่สามารถจองใหม่ได้

| Field | Value |
|-------|-------|
| **Type** | Edge Case |
| **Priority** | P0 |
| **Related** | HLR R3, R4, R7 / API endpoint: Trip detail, Booking create / User Story: browse and book trip |
| **Test Data** | ทริปสถานะ closed (ระบุตอนรันเทสต์), ทริปที่ booking_cutoff_at ผ่านแล้ว (ระบุตอนรันเทสต์) |

**Precondition:** มีทริป closed และ/หรือทริปที่เลย cut-off แล้ว

**Steps:**
1. เปิดหน้ารายละเอียดทริป closed
2. ตรวจสอบปุ่มจอง
3. เปิดหน้ารายละเอียดทริปที่เกิน cut-off
4. พยายามเริ่มจองผ่าน UI
5. พยายามเรียก API สร้าง booking โดยตรง

**Expected Result:** UI ไม่เปิดให้จองหรือแสดงว่าจองไม่ได้, API ปฏิเสธการสร้าง booking, ไม่มี booking ใหม่ถูกสร้าง

**Notes:** ต้องตรวจทั้ง business rule และการป้องกัน bypass หน้าเว็บ

---

### TC-15: ผู้จัดที่อนุมัติแล้วสร้างทริปพร้อมแพ็กเกจได้สำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R4 / API endpoint: Trip create / User Story: create trip |
| **Test Data** | บัญชี organizer ที่ได้รับอนุมัติแล้ว (ระบุตอนรันเทสต์), ชื่อทริป (ระบุตอนรันเทสต์), ประเภทกิจกรรม (ระบุตอนรันเทสต์), สถานที่ (ระบุตอนรันเทสต์), จุดนัดหมาย (ระบุตอนรันเทสต์), ลิงก์ Google Map (ระบุตอนรันเทสต์), วันเดินทาง (ระบุตอนรันเทสต์), cut-off (ระบุตอนรันเทสต์), จำนวนรับรวม (ระบุตอนรันเทสต์), นโยบายยกเลิก (ระบุตอนรันเทสต์), รูปทริปที่อนุญาต (ระบุตอนรันเทสต์), ข้อมูลแพ็กเกจอย่างน้อย 2 แพ็กเกจ (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้มีสิทธิ์ organizer approved

**Steps:**
1. ไปหน้า Trip Create / Edit
2. กรอกข้อมูลทริปพื้นฐานให้ครบ
3. เพิ่มแพ็กเกจอย่างน้อย 2 รายการ โดยต่างกันด้านราคาและสิ่งที่รวม/ไม่รวม
4. อัปโหลดรูปทริป
5. บันทึกเป็น draft
6. เปิดดูรายการทริปของตน

**Expected Result:** ระบบสร้างทริปสำเร็จ, สร้างแพ็กเกจและรูปภาพที่เชื่อมโยงกับทริป, ทริปปรากฏใน Trip List ของผู้จัด

**Notes:** ครอบคลุมตาราง trips, trip_packages, trip_images

---

### TC-16: ผู้จัดเปิดทริปและปิดทริปได้สำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R4 / API endpoint: Trip status update / User Story: open and close trip |
| **Test Data** | บัญชี organizer approved (ระบุตอนรันเทสต์), ทริปของผู้จัดสถานะ draft หรือ open (ระบุตอนรันเทสต์) |

**Precondition:** มีทริปของผู้จัดที่พร้อมเปิดขาย

**Steps:**
1. เปิดหน้า Trip List
2. เลือกทริปสถานะ draft
3. กดเปิดทริป
4. ตรวจสอบผลที่หน้า Trip List และ public listing
5. กลับมาปิดทริป
6. ตรวจสอบผลอีกครั้ง

**Expected Result:** ระบบเปลี่ยนสถานะทริปได้ถูกต้อง, ทริป open แสดงใน public listing, ทริป closed ไม่เปิดรับจองใหม่

**Notes:** ทดสอบ regression ร่วมกับ browse/search ได้

---

### TC-17: หลังมี booking แล้ว ผู้จัดแก้ไขได้เฉพาะรายละเอียดทั่วไปและจำนวนที่นั่งคงเหลือเชิงข้อมูล ไม่แก้ราคา/วันเดินทาง/แพ็กเกจ

| Field | Value |
|-------|-------|
| **Type** | Permission |
| **Priority** | P0 |
| **Related** | HLR R4 / API endpoint: Trip update / User Story: edit trip |
| **Test Data** | บัญชี organizer approved (ระบุตอนรันเทสต์), ทริปที่มี booking แล้ว (ระบุตอนรันเทสต์), ข้อมูลคำอธิบายหรือรูปภาพใหม่ (ระบุตอนรันเทสต์), ราคาหรือวันเดินทางใหม่สำหรับทดสอบสิทธิ์ (ระบุตอนรันเทสต์) |

**Precondition:** มีทริปที่มี booking ถูกสร้างแล้ว

**Steps:**
1. เปิดหน้าแก้ไขทริปที่มี booking แล้ว
2. แก้ไขคำอธิบายหรือรูปภาพ
3. บันทึก
4. กลับมาแก้ไขราคาแพ็กเกจ
5. พยายามบันทึก
6. กลับมาแก้ไขวันเดินทาง
7. พยายามบันทึก

**Expected Result:** ระบบอนุญาตเฉพาะฟิลด์ทั่วไปที่กำหนด เช่น คำอธิบาย รูปภาพ และจำนวนรับรวมตามสิทธิ์, ไม่อนุญาตแก้ราคา วันเดินทาง หรือแพ็กเกจหลังมี booking แล้ว

**Notes:** สำคัญต่อการป้องกันผลกระทบต่อผู้จองเดิม

---

### TC-18: ผู้จัดคนอื่นต้องแก้ไขหรือปิดทริปที่ไม่ใช่ของตนไม่ได้

| Field | Value |
|-------|-------|
| **Type** | Permission |
| **Priority** | P0 |
| **Related** | HLR R4 / API endpoint: Trip update, Trip status update / User Story: trip management |
| **Test Data** | บัญชี organizer A (ระบุตอนรันเทสต์), บัญชี organizer B (ระบุตอนรันเทสต์), ทริปของ organizer A (ระบุตอนรันเทสต์) |

**Precondition:** มีผู้จัดอย่างน้อย 2 ราย และมีทริปที่สร้างโดย organizer A

**Steps:**
1. ล็อกอินด้วย organizer B
2. พยายามเปิด URL แก้ไขทริปของ organizer A
3. พยายามเรียก API update trip ของ organizer A
4. พยายามเรียก API open/close trip ของ organizer A

**Expected Result:** ระบบไม่อนุญาตทุกกรณี, ไม่มีข้อมูลทริปถูกแก้ไข, ไม่มีสถานะทริปเปลี่ยน

**Notes:** เน้น object-level authorization

---

### TC-19: จัดการรายการต้นทุนและคำนวณต้นทุนรวม ต้นทุนต่อคน รายได้ กำไรได้ถูกต้อง

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R5 / API endpoint: Cost management / User Story: record trip costs |
| **Test Data** | บัญชี organizer approved (ระบุตอนรันเทสต์), ทริปของผู้จัดที่มีจำนวนรับและแพ็กเกจราคาแล้ว (ระบุตอนรันเทสต์), รายการต้นทุนอย่างน้อย 3 รายการพร้อมจำนวนเงิน (ระบุตอนรันเทสต์) |

**Precondition:** มีทริปที่สร้างแล้ว และมี capacity กับ package price

**Steps:**
1. เปิดหน้า Cost & Price Management ของทริป
2. เพิ่มรายการต้นทุนคงที่ต่อทริป
3. บันทึกรายการต้นทุน
4. ตรวจสอบต้นทุนรวมต่อทริป
5. ตรวจสอบต้นทุนต่อคนจากจำนวนรับของทริป
6. ตรวจสอบรายได้รวมและกำไรขั้นต้น

**Expected Result:** ระบบรวมต้นทุนถูกต้อง, คำนวณต้นทุนต่อคน = ต้นทุนรวม/จำนวนรับ, แสดงรายได้รวมและกำไรขั้นต้นถูกต้องจากราคาขายที่กำหนด, ยังไม่หัก service fee 3%

**Notes:** ควรตรวจเทียบกับการคำนวณมือ

---

### TC-20: ใช้ master cost item ซ้ำในทริปใหม่ได้

| Field | Value |
|-------|-------|
| **Type** | Regression |
| **Priority** | P1 |
| **Related** | HLR R5 / API endpoint: Cost master item / User Story: reusable cost items |
| **Test Data** | บัญชี organizer approved (ระบุตอนรันเทสต์), master cost item ที่สร้างไว้แล้ว (ระบุตอนรันเทสต์), ทริปอีก 1 รายการของผู้จัด (ระบุตอนรันเทสต์) |

**Precondition:** ผู้จัดมี master cost item อยู่แล้ว

**Steps:**
1. เปิดหน้า Cost & Price Management ของทริปใหม่
2. เลือกใช้รายการต้นทุนจาก master
3. เพิ่มเข้าทริป
4. บันทึก
5. ตรวจสอบว่ารายการถูกสร้างเป็น trip_cost_item ใหม่และอ้างอิง master ได้

**Expected Result:** ผู้จัด reuse master cost item ได้สำเร็จ, ลดการกรอกซ้ำ, ข้อมูลยังคำนวณต้นทุนได้ตามปกติ

**Notes:** ทดสอบ integration ระหว่าง cost_master_items และ trip_cost_items

---

### TC-21: บันทึกบัญชีธนาคารและ PromptPay ของผู้จัด พร้อมแสดง QR ได้สำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R6 / API endpoint: Bank account, PromptPay profile / User Story: manage payment destination |
| **Test Data** | บัญชี organizer approved (ระบุตอนรันเทสต์), ชื่อบัญชี (ระบุตอนรันเทสต์), ธนาคาร (ระบุตอนรันเทสต์), สาขา (ระบุตอนรันเทสต์), ประเภทบัญชี (ระบุตอนรันเทสต์), เลขบัญชี (ระบุตอนรันเทสต์), ประเภท PromptPay phone หรือ national_id (ระบุตอนรันเทสต์), ค่า PromptPay identifier (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้เป็น organizer approved

**Steps:**
1. ไปหน้า Bank Account & PromptPay
2. กรอกข้อมูลบัญชีธนาคาร
3. บันทึก
4. กรอกข้อมูล PromptPay
5. บันทึก
6. เปิดดู QR preview

**Expected Result:** ระบบบันทึก bank account และ promptpay profile ได้, แสดง QR ได้จากข้อมูลที่กรอก, ข้อมูลพร้อมนำไปใช้ในขั้นตอนชำระเงินของ booking

**Notes:** ทดสอบ on-the-fly QR generation ไม่เก็บไฟล์ถาวร

---

### TC-22: PromptPay identifier ไม่ถูกต้องต้องไม่ให้บันทึกหรือสร้าง QR

| Field | Value |
|-------|-------|
| **Type** | Error Case |
| **Priority** | P1 |
| **Related** | HLR R6 / API endpoint: PromptPay profile / User Story: manage payment destination |
| **Test Data** | บัญชี organizer approved (ระบุตอนรันเทสต์), ข้อมูล PromptPay รูปแบบไม่ถูกต้องตามประเภทที่เลือก (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้เข้าสู่ระบบเป็น organizer approved

**Steps:**
1. ไปหน้า Bank Account & PromptPay
2. เลือกประเภท PromptPay
3. กรอกค่า identifier ที่รูปแบบไม่ถูกต้อง
4. กดบันทึกหรือกดแสดง QR

**Expected Result:** ระบบแสดง validation error, ไม่บันทึกข้อมูล invalid, ไม่สร้าง QR

**Notes:** ตรวจสอบทั้ง client-side และ server-side validation

---

### TC-23: นักท่องเที่ยวสร้าง booking ได้สำเร็จสำหรับตนเอง 1 คน พร้อมข้อมูลบังคับครบ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R7 / API endpoint: Booking create / User Story: book a trip for myself |
| **Test Data** | บัญชีนักท่องเที่ยวที่ล็อกอินแล้ว (ระบุตอนรันเทสต์), ทริปเปิดขายที่ยังไม่เกิน cut-off (ระบุตอนรันเทสต์), แพ็กเกจที่เปิดใช้งาน (ระบุตอนรันเทสต์), ชื่อ-นามสกุลผู้เดินทาง (ระบุตอนรันเทสต์), เบอร์โทร (ระบุตอนรันเทสต์), อีเมล (ระบุตอนรันเทสต์), ผู้ติดต่อฉุกเฉินและความสัมพันธ์ (ระบุตอนรันเทสต์), โรคประจำตัว (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้ล็อกอินแล้วและมีทริปเปิดขายให้จอง

**Steps:**
1. เปิดหน้ารายละเอียดทริป
2. เลือกแพ็กเกจ
3. กดจองทริป
4. กรอกข้อมูลบังคับขั้นต่ำให้ครบ
5. ยอมรับ policy ที่จำเป็น
6. ส่งฟอร์มจอง
7. ตรวจสอบหน้า Booking Detail / Payment

**Expected Result:** ระบบสร้าง booking ได้สำเร็จ 1 รายการสำหรับผู้ใช้คนเดียว, booking_status เริ่มต้นสอดคล้องกับ flow, แสดงข้อมูลชำระเงินของผู้จัด, ไม่กันที่นั่งถาวรจนกว่าจะตรวจชำระเงินผ่าน

**Notes:** ต้องตรวจว่าราคา booking ตรงกับแพ็กเกจที่เลือก

---

### TC-24: ทริปที่ตั้งค่า field เพิ่มเป็น required ต้องบังคับกรอกใน booking

| Field | Value |
|-------|-------|
| **Type** | Edge Case |
| **Priority** | P0 |
| **Related** | HLR R7 / API endpoint: Booking create, Trip booking field settings / User Story: trip-specific booking data |
| **Test Data** | ทริปที่กำหนด field เพิ่มเป็น required เช่น national_id, activity_experience, equipment_size, food_allergies, meal_preference (ระบุตอนรันเทสต์), ข้อมูลผู้จองตาม field ที่ตั้งค่า (ระบุตอนรันเทสต์) |

**Precondition:** ผู้จัดตั้งค่า trip_booking_field_settings เป็น required แล้ว

**Steps:**
1. เปิดฟอร์มจองของทริปดังกล่าว
2. กรอกเฉพาะข้อมูลขั้นต่ำ ไม่กรอก field เพิ่มที่กำหนด
3. กดส่งฟอร์ม
4. กรอก field เพิ่มให้ครบ
5. ส่งฟอร์มอีกครั้ง

**Expected Result:** ครั้งแรกระบบไม่ยอมให้จองและชี้ชัดฟิลด์ที่ขาด, ครั้งที่สองเมื่อกรอกครบแล้ว booking ถูกสร้างได้สำเร็จ

**Notes:** ครอบคลุม dynamic form และ validation ตาม trip setting

---

### TC-25: ผู้ใช้อายุต่ำกว่า 20 ปีต้องยอมรับนโยบายผู้เยาว์ก่อนดำเนินการต่อ

| Field | Value |
|-------|-------|
| **Type** | Edge Case |
| **Priority** | P0 |
| **Related** | HLR R7, R10 / API endpoint: Booking create / User Story: booking with age policy |
| **Test Data** | บัญชีผู้ใช้ที่วันเกิดทำให้อายุต่ำกว่า 20 ปี (ระบุตอนรันเทสต์), ทริปเปิดขาย (ระบุตอนรันเทสต์), ข้อมูลการจองขั้นต่ำ (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้หรือข้อมูล booking ทำให้ traveler_age < 20

**Steps:**
1. เปิดฟอร์มจองทริป
2. กรอกข้อมูลผู้เดินทางให้ครบ
3. ไม่ติ๊กยอมรับนโยบายผู้เยาว์
4. กดส่งฟอร์ม
5. ติ๊กยอมรับนโยบายผู้เยาว์
6. ส่งฟอร์มอีกครั้ง

**Expected Result:** หากไม่ยอมรับนโยบายผู้เยาว์ ระบบไม่ให้ดำเนินการต่อ, เมื่อยอมรับแล้วจึงสร้าง booking ได้ตามกติกาอื่น

**Notes:** ทดสอบทั้ง UI, API, และการบันทึก accepted_minor_consent / policy_consents

---

### TC-26: ทริปที่ผู้จัดกำหนดอายุขั้นต่ำเพิ่ม ระบบต้องบล็อกผู้ที่อายุต่ำกว่าเกณฑ์นั้น

| Field | Value |
|-------|-------|
| **Type** | Edge Case |
| **Priority** | P1 |
| **Related** | HLR R7, R10 / API endpoint: Booking create / User Story: age restriction by trip |
| **Test Data** | ทริปที่มี min_age_override มากกว่า 20 (ระบุตอนรันเทสต์), บัญชีหรือข้อมูลผู้เดินทางที่อายุต่ำกว่าเกณฑ์ดังกล่าว (ระบุตอนรันเทสต์) |

**Precondition:** มีทริปที่ตั้ง min_age_override แล้ว

**Steps:**
1. เปิดฟอร์มจองทริปดังกล่าว
2. กรอกข้อมูลผู้เดินทางที่อายุต่ำกว่าเกณฑ์ override
3. ยอมรับ policy ต่าง ๆ ให้ครบ
4. กดส่งฟอร์ม

**Expected Result:** ระบบไม่อนุญาตให้จองหรือไม่อนุมัติ booking ตามกติกา, แสดงเหตุผลเรื่องอายุไม่ผ่านเงื่อนไขทริป

**Notes:** ตรวจสอบว่ากฎ override มีผลมากกว่ากฎขั้นต่ำกลาง

---

### TC-27: นักท่องเที่ยวอัปโหลดหลักฐานการชำระเงินด้วย PromptPay หรือโอนบัญชีได้สำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R7 / API endpoint: Payment submit proof / User Story: upload payment proof |
| **Test Data** | booking ที่สถานะพร้อมชำระเงิน (ระบุตอนรันเทสต์), วิธีชำระ promptpay_qr หรือ bank_transfer (ระบุตอนรันเทสต์), จำนวนเงินที่ชำระ (ระบุตอนรันเทสต์), เลขอ้างอิงการชำระเงินถ้ามี (ระบุตอนรันเทสต์), ไฟล์หลักฐานการชำระเงินที่อนุญาต (ระบุตอนรันเทสต์) |

**Precondition:** มี booking ที่สร้างแล้วและยังไม่ได้ส่งหลักฐานชำระเงิน

**Steps:**
1. ไปหน้า Booking Detail / Payment
2. ตรวจสอบข้อมูลบัญชีธนาคารหรือ QR ของผู้จัด
3. เลือกวิธีชำระเงิน
4. กรอกยอดชำระและเลขอ้างอิงถ้ามี
5. อัปโหลดหลักฐานชำระเงิน
6. กดยืนยันส่งหลักฐาน
7. ตรวจสอบสถานะ booking/payment หลังส่ง

**Expected Result:** ระบบสร้าง payment record สถานะ submitted, booking/payment status เปลี่ยนเป็นรอตรวจสอบ, ผู้จัดได้รับการแจ้งเตือน

**Notes:** ครอบคลุม file upload, payment_records และ notification

---

### TC-28: อัปโหลดไฟล์หลักฐานการชำระเงินที่ไม่อนุญาตต้องถูกปฏิเสธ

| Field | Value |
|-------|-------|
| **Type** | Error Case |
| **Priority** | P0 |
| **Related** | HLR R7 / API endpoint: Payment submit proof / User Story: upload payment proof |
| **Test Data** | booking ที่พร้อมชำระเงิน (ระบุตอนรันเทสต์), ไฟล์นามสกุลไม่อนุญาตหรือ MIME type ไม่ตรง (ระบุตอนรันเทสต์), ไฟล์เกินขนาดที่ระบบอนุญาต (ระบุตอนรันเทสต์) |

**Precondition:** มี booking ที่ยังส่งหลักฐานไม่ได้

**Steps:**
1. เปิดหน้าอัปโหลดหลักฐานชำระเงิน
2. เลือกไฟล์ที่นามสกุลไม่อนุญาต
3. กดอัปโหลด
4. เลือกไฟล์ที่ MIME type ไม่ตรง
5. กดอัปโหลด
6. เลือกไฟล์เกินขนาดที่กำหนด
7. กดอัปโหลด

**Expected Result:** ระบบปฏิเสธทุกไฟล์ที่ไม่ผ่านนโยบาย, แสดงข้อความชัดเจน, ไม่บันทึกไฟล์ลงระบบ, ไม่สร้าง payment record ที่ไม่สมบูรณ์

**Notes:** ตรวจมาตรการ security file upload ตาม requirement

---

### TC-29: ผู้จัดยืนยันชำระเงินแล้วและเมื่อเงื่อนไขครบ booking ต้องอนุมัติอัตโนมัติ

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R8 / API endpoint: Payment verification / User Story: review bookings and update payment status |
| **Test Data** | บัญชี organizer เจ้าของทริป (ระบุตอนรันเทสต์), booking ที่ payment submitted แล้วและข้อมูลครบ (ระบุตอนรันเทสต์) |

**Precondition:** booking มีที่ว่าง, ข้อมูลครบ, ผ่านเกณฑ์อายุ/ข้อจำกัด และมี payment record สถานะ submitted

**Steps:**
1. ล็อกอินด้วย organizer เจ้าของทริป
2. ไปหน้า Booking Management
3. เปิด booking ที่รอตรวจสอบการชำระเงิน
4. ตรวจสอบข้อมูลผู้จองและหลักฐาน
5. กดอนุมัติ/ยืนยันชำระเงิน
6. รีเฟรชหน้ารายการ booking
7. ตรวจสอบฝั่งนักท่องเที่ยวและการแจ้งเตือน

**Expected Result:** payment_status เปลี่ยนเป็น verified, ระบบประเมินเงื่อนไขแล้วเปลี่ยน booking_status เป็น approved อัตโนมัติ, approved_at ถูกบันทึก, นักท่องเที่ยวได้รับแจ้งผล

**Notes:** สำคัญมากต่อ flow หลัก end-to-end

---

### TC-30: ผู้จัดปฏิเสธหลักฐานการชำระเงินไม่ถูกต้องและผู้ใช้ส่งใหม่ได้

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P1 |
| **Related** | HLR R8 / API endpoint: Payment verification, Payment submit proof / User Story: review bookings and update payment status |
| **Test Data** | booking ที่มี payment submitted (ระบุตอนรันเทสต์), เหตุผลปฏิเสธการชำระเงิน (ระบุตอนรันเทสต์), ไฟล์หลักฐานใหม่ที่ถูกต้อง (ระบุตอนรันเทสต์) |

**Precondition:** มี booking รอตรวจสอบการชำระเงิน

**Steps:**
1. ผู้จัดเปิด booking ที่รอตรวจสอบ
2. ปฏิเสธหลักฐานชำระเงินพร้อมเหตุผล
3. ตรวจสอบฝั่งนักท่องเที่ยวว่าเห็นสถานะถูกปฏิเสธ
4. นักท่องเที่ยวอัปโหลดหลักฐานใหม่
5. ผู้จัดตรวจสอบอีกครั้ง

**Expected Result:** ระบบบันทึกสถานะ payment rejected พร้อมเหตุผล, นักท่องเที่ยวส่งหลักฐานใหม่ได้, workflow เดินต่อได้โดยไม่ต้องสร้าง booking ใหม่

**Notes:** ครอบคลุม state transition PaymentRejected -> PaymentSubmitted

---

### TC-31: กรณีชำระเงินแล้วแต่ทริปเต็มหรือไม่ผ่านเงื่อนไข ต้องถูกปฏิเสธและติดตาม refund ได้

| Field | Value |
|-------|-------|
| **Type** | Edge Case |
| **Priority** | P0 |
| **Related** | HLR R8 / API endpoint: Payment verification, Booking status update / User Story: booking and refund exception |
| **Test Data** | booking ที่ payment submitted แล้ว (ระบุตอนรันเทสต์), ทริปที่ capacity เต็มหรือข้อมูล booking ไม่ผ่านเงื่อนไข (ระบุตอนรันเทสต์), จำนวนเงินคืน (ระบุตอนรันเทสต์), วันที่คืนเงิน (ระบุตอนรันเทสต์) |

**Precondition:** มี booking ที่ชำระเงินแล้วแต่ไม่ผ่านเงื่อนไขอนุมัติ

**Steps:**
1. ให้ผู้จัดยืนยันชำระเงินของ booking ดังกล่าว
2. ทำให้เงื่อนไขอนุมัติไม่ครบ เช่น ที่ว่างเต็มหรือข้อมูลไม่ผ่านข้อกำหนด
3. ตรวจสอบผลลัพธ์สถานะ booking
4. บันทึกข้อมูล refund status วันที่คืนเงิน และจำนวนเงิน
5. ตรวจสอบหน้ารายการหรือรายละเอียด refund

**Expected Result:** booking ถูกเปลี่ยนเป็น rejected ตามกติกา, มีการติดตาม refund อย่างน้อยสถานะ วันที่ จำนวนเงิน, นักท่องเที่ยวได้รับแจ้งผลการปฏิเสธ/คืนเงิน

**Notes:** ตามกติกาธุรกิจช่องทางโอนและ ThaiQR ต้องคืนเต็มจำนวน

---

### TC-32: ผู้จัดเพิ่ม remark ระดับ booking และระดับผู้ใช้ได้ แต่นักท่องเที่ยวมองไม่เห็น

| Field | Value |
|-------|-------|
| **Type** | Permission |
| **Priority** | P0 |
| **Related** | HLR R8 / API endpoint: Booking remarks, User remarks / User Story: keep internal remarks |
| **Test Data** | บัญชี organizer เจ้าของทริป (ระบุตอนรันเทสต์), booking ของทริปตนเอง (ระบุตอนรันเทสต์), ข้อความ remark ภายใน (ระบุตอนรันเทสต์) |

**Precondition:** มี booking ในทริปของผู้จัด

**Steps:**
1. ผู้จัดเปิดหน้า Booking Management
2. เพิ่ม remark ระดับ booking
3. เปิดหน้า Traveler Detail / Remarks
4. เพิ่ม remark ระดับผู้ใช้
5. บันทึกทั้งสองรายการ
6. ล็อกอินด้วยบัญชีนักท่องเที่ยวเจ้าของ booking
7. เปิดหน้า My Bookings และ Booking Detail

**Expected Result:** ผู้จัดเห็น remark ทั้งสองระดับได้, remark ถูกบันทึกเป็น internal, นักท่องเที่ยวไม่เห็น remark ใด ๆ

**Notes:** ทดสอบ privacy และ authorization พร้อมกัน

---

### TC-33: ผู้จัดคนอื่นต้องมองไม่เห็น booking และข้อมูลสุขภาพของทริปที่ไม่ใช่ของตน

| Field | Value |
|-------|-------|
| **Type** | Permission |
| **Priority** | P0 |
| **Related** | HLR R8, Technical Considerations / API endpoint: Booking management, Traveler detail / User Story: manage own bookings only |
| **Test Data** | organizer A (ระบุตอนรันเทสต์), organizer B (ระบุตอนรันเทสต์), booking ของทริป organizer A (ระบุตอนรันเทสต์) |

**Precondition:** มี booking จริงในทริปของ organizer A

**Steps:**
1. ล็อกอินด้วย organizer B
2. พยายามเข้าหน้า Booking Management ของทริป organizer A
3. พยายามเปิดหน้า Traveler Detail ของ booking นั้น
4. เรียก API รายละเอียด booking โดยตรงด้วย token ของ organizer B

**Expected Result:** organizer B ไม่สามารถเห็น booking, remark, หรือข้อมูลอ่อนไหวของนักท่องเที่ยวในทริปที่ไม่ใช่ของตนได้

**Notes:** เป็น P0 ด้าน data protection และ role-based access

---

### TC-34: Notification Center แสดงประวัติแจ้งเตือนและทำเครื่องหมายว่าอ่านแล้วได้

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P1 |
| **Related** | HLR R9 / API endpoint: Notifications list, mark as read / User Story: receive notifications |
| **Test Data** | บัญชีผู้ใช้ที่มีแจ้งเตือนในระบบแล้ว (ระบุตอนรันเทสต์) |

**Precondition:** มี notification อย่างน้อย 1 รายการในบัญชีผู้ใช้

**Steps:**
1. เข้าหน้า Notification Center
2. ตรวจสอบรายการแจ้งเตือนล่าสุด
3. เปิดดูแจ้งเตือน 1 รายการ
4. กดทำเครื่องหมายว่าอ่านแล้วหรือเปิดจนระบบ mark as read
5. รีเฟรชหน้า

**Expected Result:** ระบบแสดงประวัติแจ้งเตือนครบ, สถานะอ่านแล้วเปลี่ยนถูกต้อง, read_at ถูกบันทึก, ผู้ใช้เข้าถึงรายการย้อนหลังได้

**Notes:** ครอบคลุม notifications table และ UI flow

---

### TC-35: ระบบส่ง email และ in-app notification สำหรับเหตุการณ์สำคัญขั้นต่ำได้ครบ

| Field | Value |
|-------|-------|
| **Type** | Regression |
| **Priority** | P0 |
| **Related** | HLR R9 / API endpoint: Notification / User Story: receive notifications |
| **Test Data** | บัญชีผู้ใช้แต่ละบทบาทที่เกี่ยวข้อง (ระบุตอนรันเทสต์), ชุดเหตุการณ์ทดสอบ เช่น สมัครสำเร็จ, ขออัปเกรด, อนุมัติผู้จัด, สร้าง booking, รอชำระเงิน, อัปเดตสถานะชำระเงิน, booking approved, booking rejected, ทริปปิด/ยกเลิก (ระบุตอนรันเทสต์) |

**Precondition:** ระบบ email service ใช้งานได้ใน environment ทดสอบ

**Steps:**
1. กระตุ้นแต่ละเหตุการณ์ตามรายการขั้นต่ำ
2. ตรวจสอบ Notification Center ของผู้รับที่เกี่ยวข้อง
3. ตรวจสอบกล่องอีเมลของผู้รับ
4. ตรวจสอบ email log ในระบบหรือฐานข้อมูล
5. ตรวจสอบว่า event ไม่ส่งให้ผู้ที่ไม่เกี่ยวข้อง

**Expected Result:** ระบบส่งทั้ง email และ in-app ตามเหตุการณ์ที่กำหนด, ผู้รับถูกต้องตามบทบาท traveler/organizer/admin, มี log การส่งอีเมล

**Notes:** ใช้เป็น regression สำคัญก่อน UAT sign-off

---

### TC-36: การจองต้องบังคับยอมรับ PDPA ความเสี่ยงกิจกรรม การเก็บข้อมูลสุขภาพ และนโยบายยกเลิก/คืนเงิน

| Field | Value |
|-------|-------|
| **Type** | Error Case |
| **Priority** | P0 |
| **Related** | HLR R10 / API endpoint: Booking create, Policy consents / User Story: accept required policies |
| **Test Data** | บัญชีนักท่องเที่ยว (ระบุตอนรันเทสต์), ทริปเปิดขาย (ระบุตอนรันเทสต์), ข้อมูล booking ขั้นต่ำ (ระบุตอนรันเทสต์) |

**Precondition:** ผู้ใช้เตรียมจองทริปได้

**Steps:**
1. เปิดฟอร์มจอง
2. กรอกข้อมูลให้ครบ
3. ไม่ติ๊ก consent บางรายการ เช่น PDPA หรือ Risk
4. กดส่งฟอร์ม
5. ติ๊ก consent ให้ครบทุกข้อที่บังคับ
6. ส่งฟอร์มอีกครั้ง
7. ตรวจสอบหลักฐานการบันทึก consent

**Expected Result:** ระบบไม่ยอมให้สร้าง booking หาก consent ไม่ครบ, เมื่อยอมรับครบแล้วจึงสร้าง booking ได้, มีการบันทึก consent ตามประเภทและเวลา

**Notes:** ควรตรวจทั้ง boolean fields ใน booking และ policy_consents

---

### TC-37: Scheduled job ปิดรับจองอัตโนมัติเมื่อถึง cut-off และส่งแจ้งเตือน

| Field | Value |
|-------|-------|
| **Type** | Happy Path |
| **Priority** | P0 |
| **Related** | HLR R3, R9 / API endpoint: Trip status update by scheduler / User Story: cut-off handling |
| **Test Data** | ทริปสถานะ open ที่ตั้ง booking_cutoff_at ใกล้เวลาทดสอบ (ระบุตอนรันเทสต์), บัญชี organizer เจ้าของทริป (ระบุตอนรันเทสต์) |

**Precondition:** มี scheduled task ทำงานใน environment ทดสอบ และมีทริปที่ใกล้ถึง cut-off

**Steps:**
1. สร้างหรือเตรียมทริป open ที่กำลังจะถึง cut-off
2. รอให้ job รอบ scheduled ทำงาน หรือ trigger ตามวิธีทดสอบที่กำหนด
3. ตรวจสอบสถานะทริปหลังเวลาผ่าน cut-off
4. ตรวจสอบ Notification Center และ email ของผู้จัด
5. พยายามสร้าง booking ใหม่กับทริปนี้

**Expected Result:** ระบบปิดรับจองอัตโนมัติทันทีเมื่อถึง cut-off, ส่งแจ้งเตือนผู้จัด, booking ใหม่ถูกปฏิเสธ

**Notes:** ตาม requirement job รันทุก 1 ชั่วโมง

---

### TC-38: หน้า browse/search trip ต้องตอบสนองได้สม่ำเสมอภายใต้ข้อมูลจำนวนมาก

| Field | Value |
|-------|-------|
| **Type** | Performance |
| **Priority** | P2 |
| **Related** | HLR Technical Considerations / API endpoint: Trip listing search / User Story: browse and search trips |
| **Test Data** | ชุดข้อมูลทริปเปิดขายจำนวนมากใน environment ทดสอบ (ระบุตอนรันเทสต์), เงื่อนไขค้นหาหลายรูปแบบ (ระบุตอนรันเทสต์) |

**Precondition:** มีข้อมูลทริปจำนวนมากพอสำหรับวัดผล และมีเครื่องมือวัด response time

**Steps:**
1. เรียกหน้า browse/search โดยไม่ใส่ filter
2. เรียกด้วย filter activity
3. เรียกด้วย filter destination
4. เรียกด้วย filter travel date
5. เรียกด้วย filter ผสมหลายเงื่อนไข
6. บันทึก response time และผลลัพธ์ที่ได้

**Expected Result:** ระบบตอบสนองได้สม่ำเสมอ, ไม่เกิด error ภายใต้โหลดข้อมูลที่ใช้ทดสอบ, ผลลัพธ์ยังถูกต้อง

**Notes:** ค่าเกณฑ์เวลาเชิงตัวเลขไม่ได้ระบุใน HLR ให้บันทึกผลเทียบ baseline ทดสอบ

---

### TC-39: API Contract ของ Booking Create ต้องคืนโครงสร้างข้อมูลและสถานะตามสัญญาเมื่อสำเร็จ

| Field | Value |
|-------|-------|
| **Type** | Regression |
| **Priority** | P0 |
| **Related** | HLR R7 / API endpoint: Booking create / User Story: book a trip for myself |
| **Test Data** | access token ของนักท่องเที่ยว (ระบุตอนรันเทสต์), trip_id ที่จองได้ (ระบุตอนรันเทสต์), trip_package_id ที่ใช้งานได้ (ระบุตอนรันเทสต์), payload ข้อมูลจองครบถ้วน (ระบุตอนรันเทสต์) |

**Precondition:** มี trip/package พร้อมจองและผู้ใช้มีสิทธิ์ถูกต้อง

**Steps:**
1. เรียก API สร้าง booking ด้วย payload ที่ถูกต้อง
2. ตรวจสอบ HTTP status
3. ตรวจสอบ response body
4. ตรวจสอบว่าฟิลด์สำคัญ เช่น booking id, booking_status, payment_status, price_amount ถูกส่งกลับครบ
5. ตรวจสอบข้อมูลในฐานข้อมูล

**Expected Result:** API ตอบกลับตาม contract, status code ถูกต้อง, โครงสร้าง response ใช้งานต่อใน frontend ได้, ข้อมูลที่บันทึกตรงกับ response

**Notes:** ใช้ยืนยันสัญญาระหว่าง Frontend ↔ Backend

---

### TC-40: API Contract ของ Payment Verification ต้องคืนผลอัปเดต payment/booking สอดคล้องกับ state transition

| Field | Value |
|-------|-------|
| **Type** | Regression |
| **Priority** | P0 |
| **Related** | HLR R8 / API endpoint: Payment verification / User Story: update payment status |
| **Test Data** | access token ของ organizer เจ้าของทริป (ระบุตอนรันเทสต์), payment_record หรือ booking ที่รอตรวจสอบ (ระบุตอนรันเทสต์), action verify หรือ reject (ระบุตอนรันเทสต์), เหตุผลปฏิเสธถ้าทดสอบ reject (ระบุตอนรันเทสต์) |

**Precondition:** มี payment submitted ที่พร้อมให้ตรวจสอบ

**Steps:**
1. เรียก API ยืนยันชำระเงิน
2. ตรวจสอบ HTTP status และ response body
3. ตรวจสอบว่าฟิลด์ payment_status, booking_status, verified_at, approved_at หรือ rejection_reason ถูกส่งกลับถูกต้อง
4. ทำซ้ำในกรณี reject
5. ตรวจสอบข้อมูลในฐานข้อมูลและ notification ที่ตามมา

**Expected Result:** API ส่งผลลัพธ์สอดคล้องกับ state transition จริง, ข้อมูลสำคัญถูกอัปเดตครบ, frontend สามารถใช้ response ไปอัปเดตหน้าจอได้ทันที

**Notes:** ครอบคลุม endpoint สำคัญของ payment/booking integration

---

## UAT Acceptance Criteria
Key pass/fail criteria the PO must confirm before sign-off:
- [ ] ผู้ใช้สมัครสมาชิกด้วย Email, Google, Facebook ได้ครบตาม scope และได้บทบาทเริ่มต้นเป็นนักท่องเที่ยว
- [ ] ผู้ใช้แก้ไขโปรไฟล์ได้ และข้อมูลถูกนำไปใช้ซ้ำในขั้นตอนจอง
- [ ] ผู้ใช้ที่ยังไม่ผ่านอนุมัติเป็นผู้จัดทัวร์ไม่สามารถเข้าหน้าหรือ API ฝั่งผู้จัดได้
- [ ] นักท่องเที่ยวส่งคำขออัปเกรดเป็นผู้จัดทัวร์พร้อมเอกสารขั้นต่ำได้ และ admin อนุมัติ/ปฏิเสธได้พร้อมแจ้งผล
- [ ] หน้า browse/search แสดงเฉพาะทริปที่เปิดขาย และค้นหาตามประเภทกิจกรรม สถานที่/ประเทศ วันที่เดินทางได้
- [ ] ผู้จัดที่อนุมัติแล้วสามารถสร้าง แก้ไข เปิด ปิดทริป และจัดการหลายแพ็กเกจได้ตามกติกา
- [ ] ระบบคำนวณต้นทุนรวม ต้นทุนต่อคน รายได้ และกำไรขั้นต้นได้ถูกต้อง โดยยังไม่หัก service fee 3%
- [ ] ผู้จัดบันทึกบัญชีธนาคารและ PromptPay ได้ และระบบแสดง QR สำหรับชำระเงินได้
- [ ] นักท่องเที่ยวสร้าง booking สำหรับตัวเอง 1 คนต่อ booking ได้ พร้อมบังคับข้อมูลขั้นต่ำและข้อมูลเพิ่มรายทริป
- [ ] ระบบบังคับ consent ด้าน PDPA, ความเสี่ยงกิจกรรม, ข้อมูลสุขภาพ, นโยบายยกเลิก/คืนเงิน และนโยบายผู้เยาว์ตามเงื่อนไข
- [ ] นักท่องเที่ยวอัปโหลดหลักฐานการชำระเงินได้ และผู้จัดอัปเดตสถานะการชำระเงินเองได้
- [ ] เมื่อครบเงื่อนไข ระบบอนุมัติ booking อัตโนมัติ และเมื่อไม่ครบเงื่อนไขสามารถปฏิเสธพร้อมติดตาม refund ได้
- [ ] remark ภายในระดับ booking และระดับผู้ใช้มีเฉพาะผู้จัดที่เกี่ยวข้องเห็นได้ นักท่องเที่ยวและผู้จัดอื่นต้องไม่เห็น
- [ ] ระบบส่ง Email และ in-app notification สำหรับเหตุการณ์ขั้นต่ำครบถึงผู้รับที่ถูกต้อง
- [ ] ระบบปิดรับจองอัตโนมัติเมื่อถึง cut-off และไม่ยอมรับ booking ใหม่หลังจากนั้น
- [ ] API หลักระหว่าง Frontend ↔ Backend สำหรับ Auth, Profile, Organizer Approval, Trip, Booking, Payment, Notification ทำงานสอดคล้องกับ contract ที่ตกลงไว้