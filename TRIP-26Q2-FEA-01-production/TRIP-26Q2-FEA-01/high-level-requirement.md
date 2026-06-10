---
id: TRIP-26Q2-FEA-01
type: high_level_requirement
title: Tripder
product_id: TRIP
status: draft
created_at: 2026-05-28
updated_at: 2026-05-28
---

# HLR Document: `Tripder`

## 1. Executive Summary

Tripder คือระบบจัดการทริปท่องเที่ยวแนวผจญภัยสำหรับผู้จัดทัวร์/ไกด์/บริษัททัวร์ขนาดเล็ก และนักท่องเที่ยวที่ต้องการค้นหา จอง และชำระเงินสำหรับทริป เช่น เดินป่า ปีนเขา ดำน้ำ วิ่งเทรล และกิจกรรม outdoor อื่น ๆ โดยระบบในเฟสแรกจะครอบคลุมการสมัครสมาชิก, การยกระดับเป็นผู้จัดทัวร์ผ่านการอนุมัติโดย admin, การสร้างและเปิดขายทริป, การจอง, การอัปโหลดหลักฐานการชำระเงิน, และการติดตามสถานะ booking

ปัญหาปัจจุบันคือการจัดทริปยังอาศัย Facebook event, comment, post, และ discussion ทำให้ค้นหาทริปยาก, จองไม่ได้ในระบบ, ไม่มี workflow ชำระเงินที่ติดตามได้, และผู้จัดทัวร์ไม่สามารถเก็บข้อมูลสำคัญของนักท่องเที่ยวหรือบันทึก remark ได้อย่างเป็นระบบ ส่งผลให้การปฏิบัติงานช้าและมีความเสี่ยงต่อการตกหล่นของข้อมูล

ความสำเร็จของโครงการนี้คือการทำให้ผู้จัดทัวร์สามารถจัดการทริปและ booking ได้ในระบบเดียว, นักท่องเที่ยวสามารถค้นหาและจองทริปได้ครบ flow, และเกิดฐานข้อมูลทริป/ผู้ใช้งานที่พร้อมรองรับการเก็บ service fee 3% ในอนาคต แม้เฟสแรกยังไม่เริ่มเก็บจริง

```mermaid
mindmap
  root((Tripder))
    สมาชิก
      สมัคร Gmail
      สมัคร Facebook
      สมัคร Email
      แก้ไขโปรไฟล์
      ขออัปเกรดผู้จัด
    นักท่องเที่ยว
      ค้นหาทริป
      ดูรายละเอียด
      จองทริป
      ชำระเงิน
      ติดตามสถานะ
    ผู้จัดทัวร์
      สร้างทริป
      จัดการแพ็กเกจ
      จัดการต้นทุน
      จัดการ booking
      จัดการบัญชีรับเงิน
    กำกับดูแล
      อนุมัติผู้จัด
      PDPA
      ข้อมูลสุขภาพ
      นโยบายคืนเงิน
```

แผนภาพนี้สรุปองค์ประกอบหลักของระบบในเฟสแรก ซึ่งเชื่อมโยงทั้งฝั่งสมาชิก นักท่องเที่ยว ผู้จัดทัวร์ และข้อกำกับทางธุรกิจที่ต้องรองรับพร้อมกัน

## 2. Problem Statement

ปัจจุบันผู้จัดทริปผจญภัยจำนวนมากใช้ Facebook เป็นช่องทางหลักในการประกาศทริป รับจอง และติดตามการชำระเงิน ทำให้กระบวนการกระจัดกระจายอยู่หลายจุด ทั้งโพสต์ คอมเมนต์ แชต และการโอนเงินนอกระบบ นักท่องเที่ยวจึงค้นหาทริปได้ยาก ไม่เห็นข้อมูลทริปอย่างเป็นมาตรฐาน และไม่สามารถจองได้อย่างเป็นทางการ

สาเหตุหลักคือไม่มีแพลตฟอร์มเฉพาะทางที่รวมการค้นหา trip, การจัดการ trip inventory, การเก็บข้อมูลผู้จอง, การรับชำระเงินแบบ PromptPay/โอนบัญชี, และการติดตามสถานะ booking ไว้ในระบบเดียว ส่งผลให้ผู้จัดทัวร์เสียเวลาทำงานซ้ำ, เสี่ยงพลาดข้อมูลสำคัญ เช่น โรคประจำตัวหรือเบอร์ติดต่อฉุกเฉิน, และขยายธุรกิจได้ยาก

ผลกระทบทางธุรกิจคือการสูญเสียโอกาสในการสร้าง booking, การปิดการขายต่ำ, การจัดการลูกค้าหลังการจองไม่เป็นระบบ และยังไม่สามารถวางรากฐานรายได้จาก service fee ในอนาคตได้

```mermaid
flowchart TD
    A[ผู้จัดโพสต์ทริป] --> B[Facebook Event]
    B --> C{นักท่องเที่ยวเจอทริปไหม}
    C -->|ไม่เจอ| D[พลาดโอกาสจอง]
    C -->|เจอ| E[ถามในคอมเมนต์]
    E --> F[คุยต่อในแชต]
    F --> G[โอนเงินนอกระบบ]
    G --> H{ผู้จัดตรวจสอบเจอไหม}
    H -->|ไม่เจอ| I[สถานะจ่ายไม่ชัด]
    H -->|เจอ| J[จดข้อมูลเอง]
    J --> K{ข้อมูลครบไหม}
    K -->|ไม่ครบ| L[เสี่ยงตกหล่นข้อมูล]
    K -->|ครบ| M[จัดการต่อแบบ manual]

    style D fill:#ffe5e5,stroke:#d9534f
    style I fill:#fff4cc,stroke:#f0ad4e
    style L fill:#ffe5e5,stroke:#d9534f
    style M fill:#fff4cc,stroke:#f0ad4e
```

แผนภาพแสดงกระบวนการปัจจุบันที่พึ่งพางาน manual หลายจุด โดย pain point หลักเกิดในขั้นค้นหา การยืนยันการชำระเงิน และการเก็บข้อมูลผู้เดินทาง

## 3. Goals & Objectives

- เปิดให้ผู้ใช้งานสมัครสมาชิกและแก้ไขโปรไฟล์ได้ โดยมีอัตราสมัครสำเร็จไม่น้อยกว่า 80% ของผู้ที่เริ่มสมัคร ภายใน 60 วันหลังเปิดใช้
- ทำให้ผู้จัดทัวร์ที่ผ่านการอนุมัติสามารถสร้างและเปิดขายทริปได้ครบ flow โดยมีอย่างน้อย 30 ทริปที่เผยแพร่ในระบบภายใน 90 วันหลังเปิดใช้
- ทำให้นักท่องเที่ยวค้นหาและดูรายละเอียดทริปได้จากเว็บ โดยอย่างน้อย 70% ของผู้เข้าหน้า browse/search มีการดูหน้ารายละเอียดทริปอย่างน้อย 1 รายการ ภายใน 60 วัน
- ทำให้เกิด booking สำเร็จในระบบอย่างน้อย 50 booking ภายใน 90 วันหลังเปิดใช้
- ลดการติดตามสถานะการจองแบบนอกระบบ โดยอย่างน้อย 90% ของ booking ที่เกิดขึ้นมีสถานะบันทึกในระบบครบตั้งแต่สร้าง booking ถึงอนุมัติ/ปฏิเสธ ภายใน 90 วัน
- ทำให้ผู้จัดทัวร์สามารถบันทึกต้นทุนทริปและดูต้นทุนต่อคนได้ โดยอย่างน้อย 80% ของทริปที่เปิดขายมีข้อมูลต้นทุนครบภายใน 90 วัน
- เตรียมโครงสร้างข้อมูลให้รองรับ service fee 3% ในอนาคต แม้ยังไม่เรียกเก็บจริงในเฟสแรก โดยทุก booking ต้องมีข้อมูลยอดชำระที่พร้อมใช้สำหรับการคำนวณค่าธรรมเนียมในอนาคต 100%

```mermaid
radar
  title Current vs Target
  axis สมัครสมาชิก, ค้นหาทริป, สร้างทริป, จองทริป, ติดตามสถานะ, ข้อมูลต้นทุน
  curve Current, 2, 2, 1, 1, 1, 1
  curve Target, 8, 7, 8, 7, 9, 8
```

กราฟนี้สื่อให้เห็นว่าระบบใหม่มุ่งยกระดับความสามารถหลักทุกมิติจากการทำงานแบบกระจัดกระจายไปสู่ workflow กลางที่วัดผลได้

## 4. User Personas

| Persona | Description | Need | Pain Point |
| --- | --- | --- | --- |
| นักท่องเที่ยวสายผจญภัย | ผู้ใช้ที่ต้องการค้นหาและจองทริป outdoor เช่น เดินป่า ดำน้ำ วิ่งเทรล | ค้นหาทริปได้ง่าย, ดูรายละเอียดครบ, จองและชำระเงินได้, ติดตามสถานะได้ | หาทริปยาก, ไม่มีระบบจอง, ไม่มั่นใจสถานะการชำระเงิน |
| ผู้จัดทัวร์/ไกด์ | ผู้สร้างและบริหารทริปด้วยตนเองหรือทีมเล็ก | สร้างทริป, จัดการแพ็กเกจ, รับจอง, ตรวจสอบการจ่ายเงิน, เก็บข้อมูลลูกทริป | ต้องทำงานผ่านโพสต์/คอมเมนต์/แชต, ข้อมูลกระจัดกระจาย, เช็กสลิปเอง |
| บริษัททัวร์ขนาดเล็ก | ธุรกิจนำเที่ยวขนาดเล็กที่ต้องการช่องทางขายออนไลน์และจัดการลูกค้า | มีหน้าจัดการทริปหลายรายการ, ดูต้นทุน/รายได้/กำไร, เก็บข้อมูลลูกค้าอย่างเป็นระบบ | ไม่มีระบบรวมศูนย์, ติดตาม booking ยาก, ขยายจำนวนทริปยาก |
| Admin ผู้ดูแลระบบ | ผู้อนุมัติการอัปเกรดเป็นผู้จัดทัวร์และกำกับดูแลการดำเนินงาน | ตรวจเอกสาร, อนุมัติผู้จัด, มองเห็นเหตุการณ์สำคัญของระบบ | ไม่มี workflow กลางในการอนุมัติและตรวจสอบเอกสาร |

## 5. User Stories & Requirements

### R1. ระบบสมาชิกและโปรไฟล์

As a นักท่องเที่ยว, I want to register via Gmail, Facebook, or email, so that I can start using the system with a convenient signup method.  
Acceptance Criteria:
- [ ] ผู้ใช้สมัครสมาชิกได้ผ่าน Gmail, Facebook, และ email
- [ ] ผู้ใช้ต้องมีบัญชีเริ่มต้นเป็นบทบาทนักท่องเที่ยว
- [ ] ระบบส่งแจ้งเตือนสมัครสำเร็จผ่าน Email และแจ้งเตือนในระบบ
- [ ] ผู้ใช้แก้ไขข้อมูล profile ของตนเองได้
- [ ] ระบบรองรับข้อมูลพื้นฐานอย่างน้อย ชื่อ นามสกุล เบอร์โทร และอีเมล

As a สมาชิก, I want to edit my profile, so that my booking data is accurate and reusable.  
Acceptance Criteria:
- [ ] ผู้ใช้แก้ไขข้อมูลส่วนตัวได้จากหน้า profile
- [ ] ข้อมูลที่แก้ไขแล้วถูกใช้ในการจองครั้งถัดไป
- [ ] ระบบแยกข้อมูลส่วนตัวทั่วไปออกจากข้อมูลเฉพาะการจองตามแต่ละทริป

### R2. การขออัปเกรดเป็นผู้จัดทัวร์และการอนุมัติ

As a นักท่องเที่ยว, I want to request an upgrade to tour organizer, so that I can create and sell trips after approval.  
Acceptance Criteria:
- [ ] ผู้ใช้ยื่นคำขออัปเกรดบทบาทจากนักท่องเที่ยวเป็นผู้จัดทัวร์ได้
- [ ] ระบบรองรับการอัปโหลดเอกสารอย่างน้อย: บัตรประชาชน, ใบอนุญาตประกอบธุรกิจนำเที่ยวหรือใบอนุญาตมัคคุเทศก์, หน้าสมุดบัญชีธนาคาร
- [ ] ผู้ใช้ยังไม่สามารถใช้งานฝั่งผู้จัดทัวร์ได้จนกว่าจะได้รับอนุมัติ
- [ ] ระบบแจ้งเตือน admin เมื่อมีคำขอใหม่
- [ ] ระบบแจ้งเตือนผู้ขอเมื่อคำขอได้รับอนุมัติหรือปฏิเสธ

As an Admin, I want to review organizer upgrade requests, so that only verified organizers can open trips.  
Acceptance Criteria:
- [ ] Admin เห็นรายการคำขออัปเกรดที่รอพิจารณา
- [ ] Admin ตรวจสอบเอกสารแนบของผู้สมัครได้
- [ ] Admin อนุมัติหรือปฏิเสธคำขอได้
- [ ] เมื่ออนุมัติแล้ว สิทธิ์ผู้ใช้เปลี่ยนเป็นผู้จัดทัวร์
- [ ] มีการบันทึกสถานะคำขออย่างน้อย Draft/Submitted/Approved/Rejected หรือเทียบเท่า

### R3. การค้นหาและดูทริป

As a นักท่องเที่ยว, I want to browse and search trips by activity, location, and travel date, so that I can find suitable trips quickly.  
Acceptance Criteria:
- [ ] หน้าเว็บไซต์สาธารณะสามารถแสดงรายการทริปที่เปิดขาย
- [ ] ระบบค้นหา/คัดกรองอย่างน้อยตาม ประเภทกิจกรรม, สถานที่/ประเทศ, วันที่เดินทาง
- [ ] ผู้ใช้ดูรายละเอียดทริปได้โดยไม่จำเป็นต้องเป็นผู้จัดทัวร์
- [ ] รายละเอียดทริปแสดงข้อมูลอย่างน้อย ชื่อทริป, สถานที่, จุดนัดหมาย, วันเดินทาง, ราคาแพ็กเกจ, จำนวนที่เปิดรับ, รูปภาพ, ข้อมูลรวม/ไม่รวม, link Google Map
- [ ] ทริปที่ปิดหรือเกิน cut-off ต้องไม่สามารถจองใหม่ได้

### R4. การสร้างและจัดการทริป

As a ผู้จัดทัวร์, I want to create, edit, open, and close a trip, so that I can control trip sales and trip information.  
Acceptance Criteria:
- [ ] ผู้จัดทัวร์สร้างทริปได้หลังได้รับอนุมัติแล้วเท่านั้น
- [ ] 1 ทริปผูกกับวันเดินทาง 1 รอบเท่านั้น
- [ ] ผู้จัดกรอกข้อมูลทริปได้อย่างน้อย ชื่อทริป, ประเภทกิจกรรม, สถานที่ท่องเที่ยว, จุดนัดหมาย, link Google Map, วันเดินทาง, จำนวนรับรวม, cut-off, รูปภาพ
- [ ] ผู้จัดเปิดทริป/ปิดทริปได้
- [ ] ผู้จัดแก้ไขรายละเอียดทริปได้ก่อนและระหว่างการเปิดขายตามสิทธิ์ที่ระบบอนุญาต
- [ ] ระบบรองรับหลายแพ็กเกจ/ตัวเลือกต่อทริป โดยแต่ละแพ็กเกจต่างกันอย่างน้อยด้านราคา และสิ่งที่รวม/ไม่รวม
- [ ] จำนวนที่นั่งจำกัดในระดับรวมทั้งทริป

### R5. การจัดการต้นทุนและราคา

As a ผู้จัดทัวร์, I want to record trip costs and see cost per person, revenue, and profit, so that I can price my trip with better visibility.  
Acceptance Criteria:
- [ ] ผู้จัดกรอกรายการต้นทุนคงที่ต่อทริปได้
- [ ] ระบบรองรับ master data สำหรับรายการต้นทุนที่ใช้ซ้ำได้
- [ ] ตัวอย่างรายการต้นทุนอย่างน้อยรวม ค่าอาหารต่อทริป, ค่ารถโดยสาร, ค่าเผื่อ, ค่าธรรมเนียมอุทยาน
- [ ] ระบบคำนวณต้นทุนรวมต่อทริป
- [ ] ระบบคำนวณต้นทุนต่อคนจากจำนวนรับของทริป
- [ ] ระบบแสดงรายได้รวมและกำไรขั้นต้นจากราคาขายที่ผู้จัดกำหนด
- [ ] เฟสแรกยังไม่หัก service fee 3% จริง แต่ต้องเตรียมข้อมูลรองรับอนาคต

### R6. การจัดการบัญชีธนาคารและ PromptPay QR

As a ผู้จัดทัวร์, I want to manage bank account details and generate Thai PromptPay QR, so that travelers can pay using supported transfer methods.  
Acceptance Criteria:
- [ ] ผู้จัดกรอกข้อมูลบัญชีธนาคารได้อย่างน้อย ชื่อบุคคล/นิติบุคคล, ธนาคาร, สาขา, ประเภทบัญชี, เลขบัญชี
- [ ] ผู้จัดกรอกข้อมูล PromptPay ได้ด้วยเลขบัตรประชาชนหรือเบอร์โทร
- [ ] ระบบสร้าง Thai PromptPay QR Code จากข้อมูลที่ผู้จัดกรอก
- [ ] ข้อมูลบัญชีรับเงินเชื่อมโยงกับขั้นตอนชำระเงินของการจอง
- [ ] ระบบแสดงข้อมูลรับเงินเฉพาะทริปของผู้จัดที่เกี่ยวข้อง

### R7. การจองทริป

As a นักท่องเที่ยว, I want to book a trip for myself, so that I can reserve a place in a selected package.  
Acceptance Criteria:
- [ ] 1 booking จองได้เฉพาะตัวเอง 1 คน
- [ ] ผู้จองต้องเลือกทริปและแพ็กเกจที่ต้องการ
- [ ] ระบบเก็บข้อมูลบังคับขั้นต่ำคือ ชื่อ, นามสกุล, เบอร์โทร, อีเมล, เบอร์ฉุกเฉิน/ความสัมพันธ์, โรคประจำตัว
- [ ] ผู้จัดกำหนดได้รายทริปว่าต้องเก็บเพิ่มหรือไม่สำหรับ เลขบัตรประชาชน, ประสบการณ์กิจกรรม, ไซซ์อุปกรณ์, แพ้อาหาร, รูปแบบอาหาร
- [ ] ระบบตรวจสอบเกณฑ์อายุขั้นต่ำกลาง 20 ปีบริบูรณ์ และเปิดให้ผู้จัดกำหนดเข้มงวดเพิ่มได้รายทริป
- [ ] ผู้ใช้ที่อายุต่ำกว่าเกณฑ์ต้องยอมรับนโยบายที่เกี่ยวข้องก่อนดำเนินการต่อ
- [ ] ระบบไม่กันที่นั่งจนกว่าผู้จัดจะยืนยันสถานะชำระเงินแล้ว

As a นักท่องเที่ยว, I want to upload payment proof after transfer, so that the organizer can verify my payment.  
Acceptance Criteria:
- [ ] ระบบรองรับช่องทางชำระเงิน Thai PromptPay QR และโอนเงินผ่านบัญชีธนาคารในเฟสแรก
- [ ] การชำระเงินเป็นแบบเต็มจำนวนเท่านั้น
- [ ] ระบบแสดงข้อมูลบัญชี/QR สำหรับการชำระเงินของผู้จัด
- [ ] นักท่องเที่ยวสามารถส่งหลักฐานการโอนหรือข้อมูลอ้างอิงการชำระเงินได้
- [ ] ระบบสร้างสถานะรอการตรวจสอบการชำระเงินหลังส่งหลักฐาน

### R8. การจัดการ booking และสถานะการจ่ายเงิน

As a ผู้จัดทัวร์, I want to review bookings, update payment status, and keep internal remarks, so that I can manage each traveler accurately.  
Acceptance Criteria:
- [ ] ผู้จัดเห็นรายการ booking ของทริปตนเองได้
- [ ] ผู้จัดอัปเดตสถานะการชำระเงินเองทั้งหมดในเฟสแรก
- [ ] ผู้จัดบันทึก remark ได้ทั้งระดับ booking และระดับผู้ใช้
- [ ] remark เป็นข้อมูลภายในและนักท่องเที่ยวมองไม่เห็น
- [ ] เมื่อครบเงื่อนไข มีที่ว่าง + ผู้จัดยืนยันชำระเงินแล้ว + ข้อมูลครบ + ผ่านเกณฑ์อายุ/ข้อจำกัด ระบบอนุมัติ booking อัตโนมัติ
- [ ] ระบบต้องรองรับการปฏิเสธ booking ในกรณีไม่ผ่านเงื่อนไขหรือผู้จัดไม่อนุมัติ

### R9. แจ้งเตือน

As a ผู้ใช้, I want to receive notifications on key events, so that I know what action to take next.  
Acceptance Criteria:
- [ ] ระบบแจ้งเตือนผ่าน Email และแจ้งเตือนในระบบ
- [ ] เหตุการณ์ขั้นต่ำที่ต้องแจ้งเตือนคือ สมัครสำเร็จ, ขออัปเกรดเป็นผู้จัดทัวร์, อนุมัติผู้จัดทัวร์, สร้าง booking, รอชำระเงิน, ผู้จัดอัปเดตสถานะชำระเงิน, booking ได้รับอนุมัติ, booking ถูกปฏิเสธ, ทริปถูกปิด/ยกเลิก
- [ ] ผู้รับการแจ้งเตือนรองรับ นักท่องเที่ยว, ผู้จัดทัวร์, admin ตามเหตุการณ์ที่เกี่ยวข้อง
- [ ] ผู้ใช้เข้าถึงประวัติแจ้งเตือนในระบบได้

### R10. นโยบายและการยอมรับเงื่อนไข

As a นักท่องเที่ยว, I want to review and accept required policies before booking, so that I understand risks and conditions.  
Acceptance Criteria:
- [ ] ระบบมีการยอมรับเงื่อนไขการยอมรับความเสี่ยงกิจกรรม
- [ ] ระบบมีการยอมรับนโยบายยกเลิก/คืนเงิน
- [ ] ระบบมีการขอความยินยอม PDPA
- [ ] ระบบมีการแจ้งว่ามีการเก็บข้อมูลสุขภาพ
- [ ] ระบบรองรับนโยบายอายุขั้นต่ำกลาง และข้อกำหนดเพิ่มเติมรายทริป
- [ ] ผู้จัดกำหนดนโยบายยกเลิกโดยนักท่องเที่ยวได้รายทริป

```mermaid
journey
    title User Journey: Tripder
    section Discover
      เข้าหน้าเว็บค้นหาทริป: 4: นักท่องเที่ยว
      กรองประเภท/สถานที่/วันที่: 4: นักท่องเที่ยว, ระบบ
      ดูรายละเอียดทริป: 5: นักท่องเที่ยว
    section Booking
      เลือกแพ็กเกจ: 4: นักท่องเที่ยว
      กรอกข้อมูลจอง: 3: นักท่องเที่ยว
      ยอมรับนโยบาย: 3: นักท่องเที่ยว
      รับข้อมูลชำระเงิน: 4: ระบบ
      อัปโหลดหลักฐานชำระเงิน: 3: นักท่องเที่ยว
    section Approval
      ผู้จัดตรวจสอบหลักฐาน: 3: ผู้จัดทัวร์
      ระบบอัปเดตสถานะ booking: 4: ระบบ
      นักท่องเที่ยวรับแจ้งผล: 5: นักท่องเที่ยว
```

แผนภาพนี้แสดง happy path หลักตั้งแต่การค้นหาทริปจนถึงรับผลการจอง โดยจุดสำคัญคือหลังการชำระเงินยังต้องผ่านการตรวจสอบโดยผู้จัดก่อน

```mermaid
flowchart TD
    A[เริ่มจอง] --> B{ทริปเปิดขายไหม}
    B -->|ไม่ใช่| C[จองไม่ได้]
    B -->|ใช่| D[กรอกข้อมูล]
    D --> E{ข้อมูลครบไหม}
    E -->|ไม่ครบ| F[แก้ไขข้อมูล]
    E -->|ครบ| G[ชำระเงิน]
    G --> H[ส่งหลักฐาน]
    H --> I[ผู้จัดตรวจสอบ]
    I --> J{ยืนยันชำระไหม}
    J -->|ไม่| K[รอ/ปฏิเสธ]
    J -->|ใช่| L{มีที่ว่างและผ่านเกณฑ์ไหม}
    L -->|ไม่| M[ปฏิเสธและคืนเงิน]
    L -->|ใช่| N[อนุมัติ booking]
```

แผนภาพทางเลือกนี้อธิบายเงื่อนไขสำคัญที่ทำให้ booking อาจไม่สำเร็จ เช่น ทริปปิดขาย ข้อมูลไม่ครบ หรือไม่ผ่านเงื่อนไขหลังตรวจสอบการชำระเงิน

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PaymentPending : สร้าง booking
    PaymentPending --> PaymentSubmitted : ส่งหลักฐานชำระ
    PaymentSubmitted --> PaymentRejected : หลักฐานไม่ถูกต้อง
    PaymentSubmitted --> PaidVerified : ผู้จัดยืนยันชำระ
    PaymentRejected --> PaymentSubmitted : ส่งใหม่
    PaidVerified --> Approved : เงื่อนไขครบ
    PaidVerified --> Rejected : ไม่ผ่านเงื่อนไข
    Approved --> Refunded : ทริปถูกยกเลิก/ปิด/เต็มภายหลัง
    Rejected --> Refunded : ชำระแล้วต้องคืนเต็ม
    Refunded --> [*]
    Approved --> [*]
```

แผนภาพสถานะนี้ช่วยกำหนด transition หลักของ booking ในเฟสแรก ซึ่งจำเป็นต่อการออกแบบหน้าจอ การแจ้งเตือน และการรายงานสถานะให้สอดคล้องกัน

## 6. Success Metrics

| Metric | Baseline | Target | Measurement Method |
| --- | --- | --- | --- |
| อัตราสมัครสมาชิกสำเร็จ | 50% | ≥ 80% ภายใน 60 วัน | จำนวนผู้สมัครสำเร็จ / จำนวนผู้เริ่มสมัคร |
| จำนวนผู้จัดทัวร์ที่อนุมัติแล้ว | 0 | ≥ 10 รายภายใน 90 วัน | นับบัญชีที่เปลี่ยนสถานะเป็น organizer approved |
| จำนวนทริปที่เปิดขาย | 0 | ≥ 30 ทริปภายใน 90 วัน | นับทริปสถานะเปิดขาย |
| อัตราผู้ใช้จากหน้า browse ไปหน้ารายละเอียดทริป | 80% | ≥ 70% ภายใน 60 วัน | session browse ที่กดเข้าดู trip detail / session browse ทั้งหมด |
| จำนวน booking ที่ถูกสร้างในระบบ | 0 | ≥ 50 booking ภายใน 90 วัน | นับ booking ที่สร้างสำเร็จ |
| สัดส่วน booking ที่มีสถานะครบในระบบ | 0% | ≥ 90% ภายใน 90 วัน | booking ที่มี state lifecycle ชัดเจน / booking ทั้งหมด |
| สัดส่วนทริปที่มีข้อมูลต้นทุนครบ | 0% | ≥ 80% ภายใน 90 วัน | ทริปเปิดขายที่มีรายการ cost ครบ / ทริปเปิดขายทั้งหมด |
| เวลาเฉลี่ยตั้งแต่ส่งหลักฐานถึงผู้จัดอัปเดตสถานะชำระเงิน | 4 วัน | ≤ 24 ชั่วโมง สำหรับ 80% ของรายการ | วัด timestamp จาก payment submitted ถึง payment status updated |

```mermaid
xychart-beta
    title "Baseline vs Target"
    x-axis ["ผู้จัดอนุมัติ", "ทริปเปิดขาย", "Booking", "ทริปมีต้นทุนครบ"]
    y-axis "Count / Percent" 0 --> 80
    bar "Baseline" [0, 0, 0, 0]
    bar "Target" [10, 30, 50, 80]
```

กราฟนี้เน้นตัวชี้วัดเชิงผลลัพธ์หลักของเฟสแรก โดยเฉพาะ supply ของผู้จัด/ทริป และ demand จาก booking ที่เกิดขึ้นจริง

## 7. Scope

### 7.1 In Scope
- ระบบสมาชิกสำหรับนักท่องเที่ยวสมัครผ่าน Gmail, Facebook, email
- หน้าโปรไฟล์และการแก้ไขข้อมูลสมาชิก
- Workflow ขออัปเกรดจากนักท่องเที่ยวเป็นผู้จัดทัวร์
- หน้าจอ admin สำหรับอนุมัติ/ปฏิเสธผู้จัดทัวร์
- หน้า browse/search trip สำหรับนักท่องเที่ยว
- หน้า trip detail
- ระบบสร้าง/แก้ไข/เปิด/ปิด trip สำหรับผู้จัดทัวร์
- รองรับ 1 ทริปต่อ 1 วันเดินทาง
- รองรับหลายแพ็กเกจต่อทริป โดยแตกต่างด้านราคาและสิ่งที่รวม/ไม่รวม
- ระบบจัดการจำนวนรับรวมทั้งทริป
- ระบบ cost/price และการคำนวณต้นทุนรวม ต้นทุนต่อคน รายได้ กำไรขั้นต้น
- master data รายการต้นทุนที่ใช้ซ้ำ
- ระบบจัดการบัญชีธนาคารและ PromptPay QR ของผู้จัด
- ระบบ booking สำหรับนักท่องเที่ยวแบบ 1 booking ต่อ 1 คน
- การชำระเงินแบบโอนบัญชีและ Thai PromptPay QR
- การอัปโหลดหลักฐานชำระเงิน
- การอัปเดตสถานะชำระเงินโดยผู้จัดทัวร์
- การอนุมัติ booking อัตโนมัติเมื่อเงื่อนไขครบ
- remark ภายในระดับ booking และระดับผู้ใช้
- Email notification และ in-app notification
- การยอมรับเงื่อนไข PDPA, ความเสี่ยงกิจกรรม, การเก็บข้อมูลสุขภาพ, นโยบายยกเลิก/คืนเงิน, อายุขั้นต่ำ

### 7.2 Out of Scope
- การเก็บ service fee 3% จริงในเฟสแรก
- การชำระเงินผ่านบัตรเครดิต
- การยืนยันยอดชำระเงินอัตโนมัติจากธนาคารหรือ payment gateway
- การจองหลายคนใน booking เดียว
- waitlist เมื่อทริปเต็ม
- การรองรับหลาย departure ในทริปเดียว
- การผ่อนชำระหรือมัดจำ
- SMS หรือ LINE notification
- ระบบแนะนำทริปอัตโนมัติ
- ระบบรีวิว/เรตติ้งทริปหรือผู้จัด
- ระบบประกันภัยเชื่อมต่อภายนอก
- Mobile application native

```mermaid
quadrantChart
    title Scope Prioritization
    x-axis Low Effort --> High Effort
    y-axis Low Value --> High Value
    quadrant-1 Defer
    quadrant-2 Invest
    quadrant-3 Avoid
    quadrant-4 Quick Win
    "สมาชิกและโปรไฟล์": [0.35, 0.83]
    "ค้นหาและดูทริป": [0.45, 0.88]
    "สร้างทริปและแพ็กเกจ": [0.62, 0.9]
    "booking + payment proof": [0.7, 0.95]
    "auto payment verification": [0.9, 0.55]
    "credit card payment": [0.88, 0.7]
    "waitlist": [0.72, 0.42]
    "review system": [0.66, 0.5]
```

แผนภาพนี้แสดงว่าฟีเจอร์ที่อยู่ใน scope เน้นความสามารถที่จำเป็นต่อการเปิดใช้งานธุรกิจจริงก่อน ส่วน payment automation และ credit card ถูกเลื่อนไปเฟสถัดไป

## 8. Technical Considerations

ระบบควรออกแบบเป็นเว็บแอปพลิเคชันที่แยกชั้น presentation, application, และ data storage อย่างชัดเจน โดยใช้ Node และ PostgreSQL ตามข้อกำหนดเบื้องต้น และรองรับบทบาทผู้ใช้หลายประเภท ได้แก่ นักท่องเที่ยว, ผู้จัดทัวร์, และ admin

การเชื่อมต่อภายนอกในเฟสแรกมีอย่างน้อย social login provider, email service, และการสร้าง Thai PromptPay QR จากข้อมูลที่ผู้จัดกรอกเอง ส่วนการยืนยันการชำระเงินยังเป็น manual verification โดยผู้จัดทัวร์ ไม่ควรผูก business flow กับ payment confirmation automation ในเฟสนี้

ด้านความปลอดภัยต้องคำนึงถึงข้อมูลอ่อนไหว เช่น ข้อมูลสุขภาพ, เลขบัตรประชาชน, เอกสารยืนยันตัวตน, และข้อมูลบัญชีธนาคาร โดยต้องมีการกำหนดสิทธิ์เข้าถึงตามบทบาท, การป้องกันการเข้าถึง remark ภายใน, และการบันทึก consent ที่เกี่ยวข้องกับ PDPA และเงื่อนไขความเสี่ยง

ด้านประสิทธิภาพ ระบบค้นหาทริปควรรองรับการ filter ตาม activity, location, และ date ได้อย่างตอบสนองสม่ำเสมอ และ workflow สำคัญ เช่น การสร้าง booking, การอัปโหลดหลักฐาน, และการส่งแจ้งเตือน ต้องมีการบันทึกสถานะได้ครบแม้ภาระใช้งานเพิ่มขึ้นในช่วงเปิดขายทริป

```mermaid
sequenceDiagram
    actor Traveler
    actor Organizer
    actor Admin
    participant Frontend
    participant Backend
    participant DB as PostgreSQL
    participant Auth as SocialAuth
    participant Email

    Traveler->>Frontend: สมัครสมาชิก
    Frontend->>Auth: ขอ login/register
    Auth-->>Frontend: identity token
    Frontend->>Backend: สร้างบัญชีผู้ใช้
    Backend->>DB: บันทึก user/profile
    Backend->>Email: ส่งสมัครสำเร็จ
    Backend-->>Frontend: สมัครสำเร็จ

    Traveler->>Frontend: ขออัปเกรดผู้จัด
    Frontend->>Backend: ส่งคำขอ+เอกสาร
    Backend->>DB: บันทึก organizer request
    Backend->>Email: แจ้ง admin
    Admin->>Frontend: อนุมัติคำขอ
    Frontend->>Backend: อัปเดตสถานะ
    Backend->>DB: เปลี่ยน role/status
    Backend->>Email: แจ้งผลผู้สมัคร

    Organizer->>Frontend: สร้างทริป
    Frontend->>Backend: บันทึก trip/package/cost
    Backend->>DB: เก็บข้อมูลทริป

    Traveler->>Frontend: จองทริป
    Frontend->>Backend: สร้าง booking
    Backend->>DB: บันทึก booking
    Backend-->>Frontend: แสดงบัญชี/QR ชำระเงิน
    Traveler->>Frontend: ส่งหลักฐานชำระเงิน
    Frontend->>Backend: อัปโหลด payment proof
    Backend->>DB: บันทึก payment submitted
    Backend->>Email: แจ้ง organizer

    Organizer->>Frontend: ยืนยันชำระเงิน
    Frontend->>Backend: อัปเดต payment status
    Backend->>DB: ประเมินเงื่อนไข booking
    Backend->>DB: อนุมัติ/ปฏิเสธ booking
    Backend->>Email: แจ้ง traveler
```

แผนภาพนี้แสดง technical flow ระดับสูงของ interaction หลัก ตั้งแต่สมัครสมาชิก อนุมัติผู้จัด สร้างทริป จนถึง booking และการยืนยันการชำระเงิน

```mermaid
erDiagram
    USER ||--o{ ORGANIZER_REQUEST : submits
    USER ||--o{ TRIP : creates
    USER ||--o{ BOOKING : makes
    USER ||--o{ USER_REMARK : has
    TRIP ||--o{ TRIP_PACKAGE : contains
    TRIP ||--o{ TRIP_COST : has
    TRIP ||--o{ BOOKING : receives
    BOOKING ||--o{ PAYMENT_RECORD : includes
    BOOKING ||--o{ BOOKING_REMARK : has
    USER ||--o{ BANK_ACCOUNT : owns
    USER ||--o{ PROMPTPAY_PROFILE : owns
```

แผนภาพนี้ช่วยชี้ให้เห็น entity หลักที่ต้องมีในโดเมนข้อมูลของระบบ โดยเฉพาะความสัมพันธ์ระหว่างผู้ใช้ ทริป แพ็กเกจ การจอง และการชำระเงิน

## 9. Design & UX Requirements

- ต้องรองรับ responsive web อย่างน้อย desktop และ mobile web
- หน้า browse/search และ trip detail ต้องอ่านข้อมูลสำคัญได้ง่ายบนมือถือ
- หน้า form จองต้องแสดง clearly ว่าฟิลด์ใดบังคับจากระบบกลาง และฟิลด์ใดบังคับเฉพาะทริป
- หน้า upload หลักฐานชำระเงินต้องแสดงขั้นตอนถัดไปและสถานะปัจจุบันชัดเจน
- หน้าจัดการ booking ของผู้จัดต้องมองเห็นสถานะและ action ถัดไปต่อ booking ได้ชัด
- remark ภายในต้องถูกแยกออกจากข้อมูลที่นักท่องเที่ยวมองเห็น
- หน้าที่ยอมรับนโยบายต้องอ่านได้ก่อนกดยินยอม และมีหลักฐานการยอมรับ
- การออกแบบต้องรองรับ accessibility พื้นฐาน เช่น label ชัดเจน, contrast เพียงพอ, keyboard navigation สำหรับฟอร์มหลัก, ข้อความ error ที่ระบุตำแหน่งปัญหาได้ชัด
- ทุกหน้าสำคัญควรมีสถานะ empty/loading/error ที่ชัดเจน
- notification center ในระบบควรเข้าถึงได้ง่ายจากหลังบ้านสมาชิก

### 9.1 System Sitemap

| System Area | Page / Screen | Purpose | Details | Call to Action | Accessible By |
| --- | --- | --- | --- | --- | --- |
| Public Website | Home | หน้าแรกของระบบและจุดเริ่มต้นการค้นหาทริป | - แนะนำแพลตฟอร์ม<br>- ลิงก์ค้นหาทริป<br>- แสดงทริปเด่น | ค้นหาทริป, สมัครสมาชิก, เข้าสู่ระบบ | All |
| Public Website | Trip Search / Listing* | แสดงรายการทริปที่เปิดขายและค้นหาได้ | - filter ประเภทกิจกรรม<br>- filter สถานที่/ประเทศ<br>- filter วันที่เดินทาง<br>- รายการทริป | ดูรายละเอียดทริป, ล้างตัวกรอง | All |
| Public Website | Trip Detail* | แสดงรายละเอียดทริปและแพ็กเกจ | - รายละเอียดทริป<br>- รูปภาพ<br>- จุดนัดหมายและ map link<br>- ราคาแพ็กเกจ<br>- ข้อมูลรวม/ไม่รวม | จองทริป, เข้าสู่ระบบ | All |
| Public Website | Login / Register* | ใช้เข้าสู่ระบบและสมัครสมาชิก | - Gmail login<br>- Facebook login<br>- email signup<br>- ลิงก์ลืมรหัสผ่าน | สมัครสมาชิก, เข้าสู่ระบบ | Guest |
| Member Portal | Member Dashboard* | หน้า landing หลังเข้าสู่ระบบของสมาชิก | - สรุป booking<br>- สถานะล่าสุด<br>- notification summary | ดูโปรไฟล์, ดู booking, ขออัปเกรดผู้จัด | นักท่องเที่ยว, ผู้จัดทัวร์ |
| Member Portal | Profile Settings* | จัดการข้อมูลสมาชิก | - ข้อมูลส่วนตัว<br>- เบอร์ติดต่อ<br>- อีเมล<br>- ข้อมูลใช้ซ้ำสำหรับ booking | บันทึกข้อมูล | นักท่องเที่ยว, ผู้จัดทัวร์ |
| Member Portal | My Bookings* | ติดตามรายการ booking ของตนเอง | - รายการ booking<br>- สถานะชำระเงิน<br>- สถานะอนุมัติ<br>- รายละเอียดแต่ละ booking | ดูรายละเอียด, อัปโหลดหลักฐานชำระ | นักท่องเที่ยว |
| Member Portal | Booking Detail / Payment* | แสดงข้อมูลการจองและการชำระเงิน | - ข้อมูลทริป<br>- ข้อมูลแพ็กเกจ<br>- บัญชีธนาคาร/QR<br>- สถานะ payment | อัปโหลดหลักฐาน, ดูนโยบาย, กลับรายการจอง | นักท่องเที่ยว |
| Member Portal | Organizer Upgrade Request* | ยื่นคำขอเป็นผู้จัดทัวร์ | - ข้อมูลคำขอ<br>- อัปโหลดเอกสาร<br>- สถานะคำขอ | ส่งคำขอ, บันทึกฉบับร่าง | นักท่องเที่ยว |
| Member Portal | Notification Center* | ดูแจ้งเตือนภายในระบบ | - รายการแจ้งเตือน<br>- สถานะอ่านแล้ว<br>- ลิงก์ไปหน้าที่เกี่ยวข้อง | เปิดดูรายการ, ทำเครื่องหมายว่าอ่านแล้ว | นักท่องเที่ยว, ผู้จัดทัวร์, Admin |
| Organizer Portal | Organizer Dashboard* | สรุปภาพรวมการขายและการจัดการทริป | - ทริปของฉัน<br>- booking ล่าสุด<br>- สถานะต้องดำเนินการ<br>- shortcut ไปหน้าจัดการ | สร้างทริป, ดู booking, จัดการบัญชีรับเงิน | ผู้จัดทัวร์ |
| Organizer Portal | Trip List* | แสดงรายการทริปที่ผู้จัดสร้าง | - ตารางรายการทริป<br>- สถานะเปิด/ปิด<br>- วันเดินทาง<br>- จำนวนที่เปิดรับ | สร้างทริป, แก้ไข, เปิดทริป, ปิดทริป | ผู้จัดทัวร์ |
| Organizer Portal | Trip Create / Edit* | สร้างและแก้ไขข้อมูลทริป | - ข้อมูลหลักทริป<br>- แพ็กเกจ<br>- รูปภาพ<br>- cut-off<br>- map link | บันทึก, เปิดขาย, ปิดขาย | ผู้จัดทัวร์ |
| Organizer Portal | Cost & Price Management* | จัดการต้นทุน ราคา รายได้ กำไร | - รายการต้นทุน<br>- master cost item<br>- ต้นทุนรวม<br>- ต้นทุนต่อคน<br>- กำไรขั้นต้น | เพิ่มต้นทุน, ใช้รายการเดิม, บันทึก | ผู้จัดทัวร์ |
| Organizer Portal | Booking Management* | จัดการ booking ของแต่ละทริป | - รายการผู้จอง<br>- สถานะ payment<br>- สถานะ booking<br>- remark ภายใน<br>- ข้อมูลผู้เดินทาง | ยืนยันชำระเงิน, ปฏิเสธ, เพิ่ม remark | ผู้จัดทัวร์ |
| Organizer Portal | Traveler Detail / Remarks* | ดูข้อมูลเชิงลึกของนักท่องเที่ยวและ remark ภายใน | - โปรไฟล์ผู้จอง<br>- ข้อมูลสุขภาพ<br>- remark ระดับผู้ใช้<br>- ประวัติ booking | บันทึก remark, กลับไป booking | ผู้จัดทัวร์ |
| Organizer Portal | Bank Account & PromptPay* | จัดการข้อมูลรับเงินของผู้จัด | - บัญชีธนาคาร<br>- PromptPay identifier<br>- QR preview | บันทึกบัญชี, สร้าง QR | ผู้จัดทัวร์ |
| Admin Console | Admin Dashboard* | สรุปงานกำกับดูแลระบบ | - คำขอรออนุมัติ<br>- กิจกรรมล่าสุด<br>- แจ้งเตือนสำคัญ | ดูคำขอผู้จัด, ดูแจ้งเตือน | Admin |
| Admin Console | Organizer Approval Queue* | จัดการคำขออัปเกรดเป็นผู้จัด | - รายการคำขอ<br>- เอกสารแนบ<br>- สถานะอนุมัติ | อนุมัติ, ปฏิเสธ, ดูรายละเอียด | Admin |
| Admin Console | Organizer Approval Detail* | ตรวจรายละเอียดผู้สมัครเป็นผู้จัด | - ข้อมูลผู้สมัคร<br>- เอกสารยืนยันตัวตน<br>- เอกสารใบอนุญาต<br>- สมุดบัญชี | อนุมัติ, ปฏิเสธ, กลับรายการ | Admin |

```mermaid
flowchart LR
    classDef highlight fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;

    subgraph Public["🌐 Public Website"]
        Home["Home*"]:::highlight
        Search["Trip Search / Listing*"]:::highlight
        Detail["Trip Detail*"]:::highlight
        Login["Login / Register*"]:::highlight
    end

    subgraph Member["👤 Member Portal"]
        MDash["Member Dashboard*"]:::highlight
        Profile["Profile Settings*"]:::highlight
        MyBookings["My Bookings*"]:::highlight
        BookingPay["Booking Detail / Payment*"]:::highlight
        Upgrade["Organizer Upgrade Request*"]:::highlight
        Notice["Notification Center*"]:::highlight
    end

    subgraph Organizer["🧭 Organizer Portal"]
        ODash["Organizer Dashboard*"]:::highlight
        TripList["Trip List*"]:::highlight
        TripEdit["Trip Create / Edit*"]:::highlight
        Cost["Cost & Price Management*"]:::highlight
        BookMng["Booking Management*"]:::highlight
        Traveler["Traveler Detail / Remarks*"]:::highlight
        Bank["Bank Account & PromptPay*"]:::highlight
    end

    subgraph Admin["⚙️ Admin Console"]
        ADash["Admin Dashboard*"]:::highlight
        Queue["Organizer Approval Queue*"]:::highlight
        AppDetail["Organizer Approval Detail*"]:::highlight
    end

    Home --> Search
    Home --> Detail
    Home --> Login
    Search --> Detail
    Detail --> Login
    Login --> MDash
    MDash --> Profile
    MDash --> MyBookings
    MDash --> Upgrade
    MDash --> Notice
    MyBookings --> BookingPay
    Upgrade --> Notice

    MDash --> ODash
    ODash --> TripList
    ODash --> BookMng
    ODash --> Bank
    TripList --> TripEdit
    TripEdit --> Cost
    BookMng --> Traveler
    BookMng --> Notice
    Bank --> Notice

    ADash --> Queue
    Queue --> AppDetail
    AppDetail --> Queue
    ADash --> Notice
```

เส้นทางหลักที่สำคัญคือ Public Search → Trip Detail → Login/Register → Booking/Payment สำหรับนักท่องเที่ยว และ Member Dashboard → Organizer Upgrade → Organizer Dashboard → Trip/Booking Management สำหรับผู้จัดทัวร์ ส่วน Notification Center เป็นจุดเชื่อมจาก email หรือ event ในระบบกลับเข้ามายังหน้าที่เกี่ยวข้อง

## 10. Timeline & Milestones

| Phase | Estimated Date | Output |
| --- | --- | --- |
| Requirements Finalization | 2026-06-01 to 2026-06-07 | HLR พร้อมขอบเขตฟังก์ชันและนโยบายธุรกิจที่ยืนยันแล้ว |
| UX/UI Design | 2026-06-08 to 2026-06-18 | Sitemap, user flow, wireframe, UI design |
| Development Sprint 1 | 2026-06-19 to 2026-07-02 | สมาชิก, โปรไฟล์, ขออัปเกรดผู้จัด, admin approval |
| Development Sprint 2 | 2026-07-03 to 2026-07-16 | browse/search trip, trip detail, trip create/edit, bank & PromptPay |
| Development Sprint 3 | 2026-07-17 to 2026-07-30 | booking, payment proof, booking management, notification |
| QA / UAT | 2026-07-31 to 2026-08-10 | test result, defect fix, UAT sign-off |
| Release Preparation | 2026-08-11 to 2026-08-15 | deployment checklist, training, go-live readiness |
| Target Release | 2026-08-15 | เปิดใช้งานใน Q3 2026 |

```mermaid
gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Discovery
        Requirements Finalization : 2026-06-01, 7d
    section Design
        UX/UI Design : 2026-06-08, 11d
    section Development
        Sprint 1 - Membership & Approval : 2026-06-19, 14d
        Sprint 2 - Trip & Payment Setup : 2026-07-03, 14d
        Sprint 3 - Booking & Notification : 2026-07-17, 14d
    section Testing
        QA / UAT : 2026-07-31, 11d
    section Release
        Release Preparation : 2026-08-11, 5d
        Target Release : milestone, 2026-08-15, 0d
```

แผนงานนี้สอดคล้องกับเป้าหมาย Q3 2026 และข้อจำกัด estimated working days 30 โดยแบ่ง development ออกเป็น 3 ชุดความสามารถหลักที่สามารถติดตามความคืบหน้าได้ชัดเจน

## 11. Risks & Mitigation

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| เอกสารอนุมัติผู้จัดทัวร์ไม่ครบหรือเกณฑ์อนุมัติไม่สม่ำเสมอ | Medium | High | กำหนด checklist เอกสารขั้นต่ำและสถานะคำขอให้ชัดเจนใน admin flow |
| ผู้จัดทัวร์อัปเดตสถานะการชำระเงินล่าช้า ทำให้นักท่องเที่ยวไม่มั่นใจ | High | High | มี notification เตือน, dashboard แสดงงานค้าง, และตั้ง KPI เวลาอัปเดตสถานะ |
| ข้อมูลอ่อนไหว เช่น สุขภาพหรือเลขบัตรประชาชน ถูกเข้าถึงเกินสิทธิ์ | Medium | High | ใช้ role-based access control, แยกข้อมูลอ่อนไหว, บันทึก consent และ audit log |
| ทริปเต็ม/ปิด/ยกเลิกหลังรับชำระแล้ว เกิดข้อพิพาทเรื่องการคืนเงิน | Medium | High | แสดงนโยบายคืนเงินชัดเจน, บันทึกสถานะและเวลา, รองรับการบันทึก refund status |
| ข้อมูลสถานที่ไม่เป็นมาตรฐานเพราะผู้จัดกรอกเอง | Medium | Medium | กำหนดโครงสร้างฟิลด์ขั้นต่ำและ validation สำหรับชื่อสถานที่/Google Map link |
| Adoption ช่วงแรกต่ำ ทั้งฝั่งผู้จัดและนักท่องเที่ยว | Medium | High | เปิด onboarding ชัดเจน, เน้น core flow ใช้ง่าย, ติดตาม funnel สมัคร→สร้างทริป→จอง |
| การคำนวณต้นทุน/กำไรถูกใช้ผิดความหมายทางบัญชี | Low | Medium | ระบุชัดว่าเป็น gross estimate เพื่อช่วยตั้งราคา ไม่ใช่รายงานบัญชีอย่างเป็นทางการ |

```mermaid
quadrantChart
    title Risk Matrix
    x-axis Low Likelihood --> High Likelihood
    y-axis Low Impact --> High Impact
    quadrant-1 Monitor
    quadrant-2 Critical
    quadrant-3 Low
    quadrant-4 Manage
    "สถานะชำระล่าช้า": [0.82, 0.9]
    "ข้อมูลอ่อนไหวรั่วไหล": [0.58, 0.95]
    "ข้อพิพาทคืนเงิน": [0.55, 0.88]
    "adoption ต่ำ": [0.6, 0.86]
    "สถานที่ไม่เป็นมาตรฐาน": [0.52, 0.55]
    "ต้นทุนตีความผิด": [0.3, 0.42]
```

แผนภาพนี้ชี้ว่าความเสี่ยงสำคัญที่สุดในเฟสแรกอยู่ที่ operation manual ของการชำระเงิน, การกำกับข้อมูลอ่อนไหว, และการทำให้ผู้ใช้เริ่มใช้งานระบบได้จริง

## 12. Dependencies & Assumptions

- Dependencies:
  - Social login providers สำหรับ Gmail และ Facebook
  - Email service สำหรับส่ง notification
  - ความพร้อมของ admin ในการตรวจเอกสารและอนุมัติผู้จัดทัวร์
  - การตัดสินใจข้อความนโยบาย PDPA, ความเสี่ยงกิจกรรม, และนโยบายคืนเงินที่ใช้จริงใน production
  - ความพร้อมของผู้จัดทัวร์ในการเตรียมข้อมูลบัญชีรับเงินและเอกสารยืนยันตน
  - ความพร้อมของ asset ด้าน UX/UI สำหรับ public site, member portal, organizer portal, admin console

- Assumptions:
  - เฟสแรกเป็น single product และยังไม่ต้องเชื่อม payment gateway อัตโนมัติ
  - ผู้จัดทัวร์เป็นผู้ตรวจสอบและอัปเดตสถานะการชำระเงินเองทั้งหมด
  - service fee 3% ยังไม่ถูกเรียกเก็บจริง แต่ข้อมูล booking จะพร้อมรองรับในอนาคต
  - นักท่องเที่ยว 1 คนจองได้เพียง 1 ที่นั่งต่อ booking
  - จำนวนที่นั่งจำกัดในระดับรวมทั้งทริป ไม่แยกตามแพ็กเกจ
  - ผู้จัดเป็นผู้กรอกสถานที่ จุดนัดหมาย และ Google Map link เอง
  - Q3 2026 ยังเป็น target release ที่ใช้งานได้ หากไม่มีการขยาย scope เพิ่มเติม

```mermaid
flowchart LR
    A[ข้อความ policy พร้อมใช้] --> B[ออกแบบฟอร์มและ consent]
    C[Social login พร้อม] --> D[ระบบสมัครสมาชิก]
    E[Admin process พร้อม] --> F[อนุมัติผู้จัด]
    F --> G[ผู้จัดสร้างทริปได้]
    H[Email service พร้อม] --> I[notification ใช้งานได้]
    G --> J[booking flow พร้อมใช้งาน]
    D --> J
    I --> J
```

แผนภาพนี้แสดงลำดับ dependency สำคัญที่มีผลต่อการเปิดใช้งาน end-to-end โดยเฉพาะ approval flow, policy text และ notification service

## 13. Open Questions

- ต้องมี checkbox ยินยอมเก็บและใช้ข้อมูลสุขภาพ/โรคประจำตัว, ต้องมี checkbox รับทราบความเสี่ยงของกิจกรรมผจญภัย, ต้องมี disclaimer ว่าผู้จัดทริปเป็นผู้รับผิดชอบกิจกรรม ไม่ใช่แพลตฟอร์ม, ต้องมีเงื่อนไขยกเลิก/คืนเงิน
- ข้อมูลชื่อ-นามสกุลหรือข้อมูลบริษัทไม่ตรงกับเอกสาร, ข้อมูลติดต่อไม่ครบหรือยืนยันตัวตนไม่ได้, บัญชีธนาคาร/PromptPay ไม่ถูกต้องหรือไม่ตรงชื่อ, มีประวัติร้องเรียน/ทุจริต/blacklist
- ยังไม่มี baseline ใดเลย ต้องเริ่มเก็บใหม่ทั้งหมด
- ติดตามสถานะ + วันที่คืนเงิน + จำนวนเงิน
- แก้ไขรายละเอียดทั่วไป เช่น คำอธิบาย รูปภาพ สิ่งที่เตรียม, แก้ไขจำนวนที่นั่งคงเหลือได้
- ใช้เวลาไทย (ICT, UTC+7) ทั้งการคำนวณและการแสดงผลทุกกรณี
- ยอดจองแยกตามทริป, จำนวนผู้จอง/จำนวนที่นั่งคงเหลือ, ยอดชำระเงินและสถานะการชำระเงิน, ต้นทุน/รายได้/กำไรต่อทริป, รายการ refund และสถานะคืนเงิน, รายงาน performance ของผู้จัดทัวร์สำหรับ admin

```mermaid
mindmap
  root((Open Questions))
    Policy
      PDPA text
      Health consent
      Risk disclaimer
    Operation
      Refund tracking
      Trip edit after booking
      Cut-off timezone
    Governance
      Reject criteria
    Metrics
      Baseline data
    Reporting
      Organizer reports
      Admin reports
```

แผนภาพนี้จัดกลุ่ม known-unknowns ที่ยังไม่กระทบการนิยาม scope หลัก แต่ควรได้รับการยืนยันก่อนออกแบบรายละเอียดระดับถัดไป