---
id: TRIP-26Q2-FEA-01
type: business_request
title: Tripder
product_id: TRIP
period: 26Q2
change_category: FEA
planning_class: planned
governance_class: project
product_scope: single_product
primary_product_id: TRIP
impacted_product_ids: []
version_id: 0.0.1
release_id: null
status: draft
priority: high
estimated_working_days: 30
has_db_migration_risk: false
requires_executive_approval: false
requires_hlr_dlr_srs: false
languages:
  - Node
databases:
  - PostgreSQL
created_by: null
created_at: 2026-05-27
updated_at: 2026-05-27
data:
  business_requirement: >-
    - มีระบบสมาชิก ของนักท่องเที่ยว / ผู้จัดทัวร์ โดยการสมัครผ่าน
    gmail/facebook/email และมีหน้า profile ให้แก้ไขได้

    - มีหน้าเว็บไซต์ให้นักท่องเที่ยวเข้ามาดูและค้นหา trip ได้

    - มีหน้าจัดการทัวร์ให้ผู้จัดทัวร์ สามารถสร้างทริป แสดงรายการ แก้ไข
    เปิดทริป/ปิดทริปได้ ใส่ข้อมูล กำหนดราคาทริปต่อคน กำหนดจำนวนคน
    แนบรูปสถานที่เที่ยวได้

    - มีหน้าจัดการ booking ให้ผู้จัดทัวร์ สามารถอนุมัตินักท่องเที่ยว
    บันทึกสถานะการจ่ายเงิน ปรับสเตตัสชำระเงิน

    - มีหน้าจัดการ cost/price ให้ผู้จัดทัวร์ สามารถกรอกข้อมูลสิ่งที่ต้องเตรียม
    เช่น ที่พัก รถโดยสาร อาหาร กรอกราคาต้นทุน เพื่อคำนวนราคาขาย/รายได้/กำไร 

    - มีหน้าจัดการ บัญชีธนาคาร ให้ผู้จัดทัวร์ สามารถกรอกข้อมูลบัญชี สร้าง Thai
    Promptpay QR Code ได้

    - มีระบบ booking ของนักท่องเที่ยว ให้ทำการจองทริปได้
    และชำระเงินให้ผู้จัดผ่าน Thai Promptpay QR Code, โอนเงินผ่านบัญชีธนาคาร
  objective: ระบบจัดการทริปท่องเที่ยวแนวผจญภัย ( เดินป่า ปีนเขา ดำน้ำ ปีหน้าผา
    วิ่ง วิ่งเทรล ไตรกีฬา) สำหรับคนจัดทริป/ไกด์/บริษัททัวร์ขนาดเล็ก
  expected_benefit: หารายได้จากการเก็บค่า service fee 3%
    เมื่อมีการจองทริปต่อคนเกิดขึ้น (ในอนาคต), เป็นแหล่งรวมคนจัดทัวร์
    รวมทริปทั่วโลก, นักท่องเที่ยวอยากเที่ยว แต่ไม่รู้จะไปไหน ก็ให้เข้ามาดู
  current_problem: ทัวร์ใช้ event facebook จัด ทำให้หายาก,
    นักท่องเที่ยวไม่สามารถจองได้, ไม่มีระบบชำระเงิน, ผู้จัดทัวร์ไม่สามารถ remark
    หรือเก็บข้อมูลนักท่องเที่ยวได้ ต้องคอยอ่านตาม comment/post/discussion
  user_persona: >-
    - คนจัดทริป/ไกด์/บริษัททัวร์ขนาดเล็ก สำหรับการเดินป่า ปีนเขา ดำน้ำ ปีหน้าผา
    วิ่ง วิ่งเทรล ไตรกีฬา

    - นักท่องเที่ยวที่รักการผจญภัย ชอบการ ชอบการ outdoor, นักกีฬา
  business_process: ผู้จัดทัวร์ทำการสร้าง trip → ระบบคำนวณราคาต้นทุน/รายได้ →
    แชร์ลิงก์ให้ลูกค้า/โพสต์โซเชี่ยล → ลูกค้าจอง+จ่ายเงิน →
    ผู้จัดทัวร์ตรวจสอบ+ปรับสถานะ
  operation_constraint: ""
  target_timeline: Q3 2026
  tech_notes: ""
  batch_job_description: _No batch job_
---

# Business Request: Tripder

## 1. Identity

| Field | Value |
|---|---|
| Change ID | TRIP-26Q2-FEA-01 |
| Product | TRIP |
| Period | 26Q2 |
| Category | undefined (FEA) |
| Planning Class | planned |
| Governance Class | project |
| Product Scope | single_product |
| Version | 0.0.1 |
| Release | — |
| Priority | high |
| Estimated Working Days | 30 |

## 2. Business Requirement

- มีระบบสมาชิก ของนักท่องเที่ยว / ผู้จัดทัวร์ โดยการสมัครผ่าน gmail/facebook/email และมีหน้า profile ให้แก้ไขได้
- มีหน้าเว็บไซต์ให้นักท่องเที่ยวเข้ามาดูและค้นหา trip ได้
- มีหน้าจัดการทัวร์ให้ผู้จัดทัวร์ สามารถสร้างทริป แสดงรายการ แก้ไข เปิดทริป/ปิดทริปได้ ใส่ข้อมูล กำหนดราคาทริปต่อคน กำหนดจำนวนคน แนบรูปสถานที่เที่ยวได้
- มีหน้าจัดการ booking ให้ผู้จัดทัวร์ สามารถอนุมัตินักท่องเที่ยว บันทึกสถานะการจ่ายเงิน ปรับสเตตัสชำระเงิน
- มีหน้าจัดการ cost/price ให้ผู้จัดทัวร์ สามารถกรอกข้อมูลสิ่งที่ต้องเตรียม เช่น ที่พัก รถโดยสาร อาหาร กรอกราคาต้นทุน เพื่อคำนวนราคาขาย/รายได้/กำไร 
- มีหน้าจัดการ บัญชีธนาคาร ให้ผู้จัดทัวร์ สามารถกรอกข้อมูลบัญชี สร้าง Thai Promptpay QR Code ได้
- มีระบบ booking ของนักท่องเที่ยว ให้ทำการจองทริปได้ และชำระเงินให้ผู้จัดผ่าน Thai Promptpay QR Code, โอนเงินผ่านบัญชีธนาคาร

## 3. Objective

ระบบจัดการทริปท่องเที่ยวแนวผจญภัย ( เดินป่า ปีนเขา ดำน้ำ ปีหน้าผา วิ่ง วิ่งเทรล ไตรกีฬา) สำหรับคนจัดทริป/ไกด์/บริษัททัวร์ขนาดเล็ก

## 4. Expected Benefit

หารายได้จากการเก็บค่า service fee 3% เมื่อมีการจองทริปต่อคนเกิดขึ้น (ในอนาคต), เป็นแหล่งรวมคนจัดทัวร์ รวมทริปทั่วโลก, นักท่องเที่ยวอยากเที่ยว แต่ไม่รู้จะไปไหน ก็ให้เข้ามาดู

## 5. Current Problem

ทัวร์ใช้ event facebook จัด ทำให้หายาก, นักท่องเที่ยวไม่สามารถจองได้, ไม่มีระบบชำระเงิน, ผู้จัดทัวร์ไม่สามารถ remark หรือเก็บข้อมูลนักท่องเที่ยวได้ ต้องคอยอ่านตาม comment/post/discussion

## 6. User / Persona

- คนจัดทริป/ไกด์/บริษัททัวร์ขนาดเล็ก สำหรับการเดินป่า ปีนเขา ดำน้ำ ปีหน้าผา วิ่ง วิ่งเทรล ไตรกีฬา
- นักท่องเที่ยวที่รักการผจญภัย ชอบการ ชอบการ outdoor, นักกีฬา

## 7. Business Process / Journey

ผู้จัดทัวร์ทำการสร้าง trip → ระบบคำนวณราคาต้นทุน/รายได้ → แชร์ลิงก์ให้ลูกค้า/โพสต์โซเชี่ยล → ลูกค้าจอง+จ่ายเงิน → ผู้จัดทัวร์ตรวจสอบ+ปรับสถานะ

## 8. Operation Constraint

_To be filled_

## 9. Technology

- Languages: Node
- Databases: PostgreSQL
- Notes: —

## 10. Batch Job

_No batch job_

## 11. Target Timeline

Q3 2026
