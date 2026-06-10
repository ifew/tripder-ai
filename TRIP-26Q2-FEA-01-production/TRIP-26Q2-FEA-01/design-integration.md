---
id: TRIP-26Q2-FEA-01
type: design_integration
title: Design Integration — Tripder
product_id: TRIP
status: draft
created_at: 2026-06-01
updated_at: 2026-06-01
---

# Design Integration: Tripder

## Overview
เอกสารนี้ใช้ส่งมอบความเชื่อมโยงระหว่างหน้าจอ UX/UI กับงานพัฒนา โดยแจกแจงเฉพาะ action elements ที่มีการเรียกข้อมูลหรือเปลี่ยนข้อมูลผ่าน API จริงในระบบ Tripder. ครอบคลุมหน้าใน Public Website, Member Portal, Organizer Portal และ Admin Console ตาม sitemap ใน HLR §9.1 ที่มี data action อย่างน้อย 1 จุด

## Integration Data

```design-int
{
  "pages": [
    {
      "area": "public-website",
      "page": "home",
      "name": "Home",
      "elements": [
        {
          "name": "featured-trip-grid",
          "description": "กริดรายการทริปเด่นที่โหลดเมื่อเปิดหน้า",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips",
              "logic": "ดึงรายการทริปที่เปิดขายเพื่อแสดงบนหน้าแรก",
              "tables": ["trips", "trip_images", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "trip-search-cta",
          "description": "ปุ่มหรือช่องค้นหาที่เริ่มค้นหารายการทริป",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips",
              "logic": "ค้นหารายการทริปที่เปิดขายตามเงื่อนไขที่ผู้ใช้ระบุ",
              "tables": ["trips", "trip_images", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        }
      ]
    },
    {
      "area": "public-website",
      "page": "trip-search-listing",
      "name": "Trip Search / Listing",
      "elements": [
        {
          "name": "trip-list",
          "description": "รายการทริปที่โหลดตามตัวกรองและ pagination",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips",
              "logic": "ดึงรายการทริปที่เปิดขายพร้อมข้อมูลคงเหลือสำหรับแสดงผลแบบรายการ",
              "tables": ["trips", "trip_images", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "activity-filter",
          "description": "ตัวกรองประเภทกิจกรรม",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips",
              "logic": "กรองรายการทริปตาม activity_type",
              "tables": ["trips", "trip_images", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "destination-filter",
          "description": "ตัวกรองสถานที่หรือประเทศ",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips",
              "logic": "กรองรายการทริปตาม destination_name",
              "tables": ["trips", "trip_images", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "travel-date-filter",
          "description": "ตัวกรองช่วงวันเดินทาง",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips",
              "logic": "กรองรายการทริปตามช่วง travel_date",
              "tables": ["trips", "trip_images", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "pagination",
          "description": "การเปลี่ยนหน้าในรายการค้นหา",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips",
              "logic": "ดึงข้อมูลรายการทริปตามหน้าปัจจุบันและจำนวนรายการต่อหน้า",
              "tables": ["trips", "trip_images", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        }
      ]
    },
    {
      "area": "public-website",
      "page": "trip-detail",
      "name": "Trip Detail",
      "elements": [
        {
          "name": "trip-detail-panel",
          "description": "ส่วนข้อมูลรายละเอียดทริปที่โหลดจาก trip id",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/trips/{id}",
              "logic": "ดึงรายละเอียดทริป แพ็กเกจ เงื่อนไขการจอง และนโยบายเพื่อแสดงในหน้ารายละเอียด",
              "tables": ["trips", "trip_images", "trip_packages", "trip_booking_requirements", "trip_policies", "users", "user_profiles", "bookings"],
              "services": ["Local File Storage"]
            }
          ]
        }
      ]
    },
    {
      "area": "public-website",
      "page": "login-register",
      "name": "Login / Register",
      "elements": [
        {
          "name": "email-register-form",
          "description": "ฟอร์มสมัครสมาชิกด้วย email/password",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/auth/register",
              "logic": "สร้างบัญชีผู้ใช้ใหม่ในบทบาท traveler และบันทึก consent ตอนสมัคร",
              "tables": ["users", "user_profiles", "user_consents"],
              "services": ["Taximail SMTP"]
            }
          ]
        },
        {
          "name": "login-form",
          "description": "ฟอร์มเข้าสู่ระบบด้วย email/password",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/auth/login",
              "logic": "ตรวจสอบบัญชีและออก access token สำหรับเข้าใช้งานระบบ",
              "tables": ["users"],
              "services": []
            }
          ]
        },
        {
          "name": "google-login-button",
          "description": "ปุ่มสมัครหรือเข้าสู่ระบบผ่าน Google",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/auth/google",
              "logic": "สมัครหรือเข้าสู่ระบบผ่าน Google และเชื่อมบัญชีผู้ใช้ในระบบ",
              "tables": ["users", "user_profiles"],
              "services": ["Google Login"]
            }
          ]
        },
        {
          "name": "facebook-login-button",
          "description": "ปุ่มสมัครหรือเข้าสู่ระบบผ่าน Facebook",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/auth/facebook",
              "logic": "สมัครหรือเข้าสู่ระบบผ่าน Facebook และเชื่อมบัญชีผู้ใช้ในระบบ",
              "tables": ["users", "user_profiles"],
              "services": ["Facebook Login"]
            }
          ]
        },
        {
          "name": "forgot-password-form",
          "description": "ฟอร์มขอรีเซ็ตรหัสผ่านผ่านอีเมล",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/auth/forgot-password",
              "logic": "สร้างคำขอรีเซ็ตรหัสผ่านและส่งอีเมลคำแนะนำให้ผู้ใช้",
              "tables": ["users", "email_notification_logs"],
              "services": ["Taximail SMTP"]
            }
          ]
        }
      ]
    },
    {
      "area": "member-portal",
      "page": "member-dashboard",
      "name": "Member Dashboard",
      "elements": [
        {
          "name": "booking-summary",
          "description": "บล็อกสรุปรายการ booking ล่าสุดของสมาชิก",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/bookings/me",
              "logic": "ดึงรายการ booking ของผู้ใช้ปัจจุบันเพื่อสรุปสถานะล่าสุด",
              "tables": ["bookings", "trips", "trip_packages"],
              "services": []
            }
          ]
        },
        {
          "name": "notification-summary",
          "description": "บล็อกสรุปการแจ้งเตือนล่าสุด",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/notifications",
              "logic": "ดึงรายการแจ้งเตือนของผู้ใช้เพื่อแสดงสรุปบน dashboard",
              "tables": ["notifications"],
              "services": []
            }
          ]
        },
        {
          "name": "upgrade-request-status",
          "description": "บล็อกแสดงสถานะคำขออัปเกรดเป็นผู้จัดทัวร์",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer-requests/me",
              "logic": "ดึงสถานะคำขออัปเกรดผู้จัดของผู้ใช้ล่าสุด",
              "tables": ["organizer_requests"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "member-portal",
      "page": "profile-settings",
      "name": "Profile Settings",
      "elements": [
        {
          "name": "profile-form",
          "description": "ฟอร์มข้อมูลโปรไฟล์ที่โหลดเมื่อเปิดหน้า",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/profile",
              "logic": "ดึงข้อมูลผู้ใช้และโปรไฟล์ปัจจุบันเพื่อแสดงในฟอร์มแก้ไข",
              "tables": ["users", "user_profiles"],
              "services": []
            }
          ]
        },
        {
          "name": "save-profile-button",
          "description": "ปุ่มบันทึกการแก้ไขโปรไฟล์",
          "apis": [
            {
              "method": "PUT",
              "endpoint": "PUT /api/profile",
              "logic": "อัปเดตข้อมูลโปรไฟล์ของผู้ใช้ปัจจุบัน",
              "tables": ["user_profiles"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "member-portal",
      "page": "my-bookings",
      "name": "My Bookings",
      "elements": [
        {
          "name": "booking-list",
          "description": "รายการ booking ของผู้ใช้พร้อมตัวกรองสถานะ",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/bookings/me",
              "logic": "ดึงรายการ booking ของผู้ใช้ตามสถานะ booking และ payment",
              "tables": ["bookings", "trips", "trip_packages"],
              "services": []
            }
          ]
        },
        {
          "name": "booking-status-filter",
          "description": "ตัวกรองสถานะ booking",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/bookings/me",
              "logic": "กรองรายการ booking ตาม booking_status",
              "tables": ["bookings", "trips", "trip_packages"],
              "services": []
            }
          ]
        },
        {
          "name": "payment-status-filter",
          "description": "ตัวกรองสถานะการชำระเงิน",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/bookings/me",
              "logic": "กรองรายการ booking ตาม payment_status",
              "tables": ["bookings", "trips", "trip_packages"],
              "services": []
            }
          ]
        },
        {
          "name": "pagination",
          "description": "การเปลี่ยนหน้าในรายการ booking",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/bookings/me",
              "logic": "ดึงรายการ booking ตามหน้าปัจจุบัน",
              "tables": ["bookings", "trips", "trip_packages"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "member-portal",
      "page": "booking-detail-payment",
      "name": "Booking Detail / Payment",
      "elements": [
        {
          "name": "booking-detail-panel",
          "description": "ส่วนรายละเอียด booking และสถานะการชำระเงิน",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/bookings/{id}",
              "logic": "ดึงรายละเอียด booking ทริป แพ็กเกจ ข้อมูลผู้เดินทาง และสถานะ payment",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "trips", "trip_packages"],
              "services": []
            }
          ]
        },
        {
          "name": "upload-payment-proof-form",
          "description": "ฟอร์มอัปโหลดหลักฐานการชำระเงิน",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/bookings/{id}/payment-proof",
              "logic": "บันทึกหลักฐานการชำระเงินของ booking และเปลี่ยนสถานะเป็นรอตรวจสอบ",
              "tables": ["payment_records", "bookings", "file_assets", "notifications", "email_notification_logs"],
              "services": ["Local File Storage", "Taximail SMTP"]
            }
          ]
        }
      ]
    },
    {
      "area": "member-portal",
      "page": "organizer-upgrade-request",
      "name": "Organizer Upgrade Request",
      "elements": [
        {
          "name": "request-status-panel",
          "description": "ส่วนแสดงสถานะคำขออัปเกรดล่าสุด",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer-requests/me",
              "logic": "ดึงสถานะคำขออัปเกรดล่าสุดของผู้ใช้เพื่อแสดงผลในหน้า",
              "tables": ["organizer_requests"],
              "services": []
            }
          ]
        },
        {
          "name": "submit-upgrade-request-form",
          "description": "ฟอร์มส่งคำขออัปเกรดพร้อมเอกสารประกอบ",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer-requests",
              "logic": "สร้างคำขออัปเกรดเป็นผู้จัดทัวร์และบันทึกเอกสารที่แนบ",
              "tables": ["organizer_requests", "organizer_request_documents", "file_assets", "notifications"],
              "services": ["Local File Storage", "Taximail SMTP"]
            }
          ]
        }
      ]
    },
    {
      "area": "member-portal",
      "page": "notification-center",
      "name": "Notification Center",
      "elements": [
        {
          "name": "notification-list",
          "description": "รายการแจ้งเตือนของผู้ใช้",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/notifications",
              "logic": "ดึงรายการแจ้งเตือนในระบบของผู้ใช้ตามสถานะอ่านแล้วหรือยัง",
              "tables": ["notifications"],
              "services": []
            }
          ]
        },
        {
          "name": "mark-as-read-button",
          "description": "ปุ่มทำเครื่องหมายว่าอ่านแล้ว",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/notifications/{id}/read",
              "logic": "อัปเดตสถานะ notification ให้เป็นอ่านแล้ว",
              "tables": ["notifications"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "organizer-portal",
      "page": "organizer-dashboard",
      "name": "Organizer Dashboard",
      "elements": [
        {
          "name": "trip-summary",
          "description": "บล็อกสรุปทริปของผู้จัด",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/trips",
              "logic": "ดึงรายการทริปของผู้จัดเพื่อสรุปสถานะและจำนวน booking ที่อนุมัติแล้ว",
              "tables": ["trips", "bookings"],
              "services": []
            }
          ]
        },
        {
          "name": "latest-bookings-summary",
          "description": "บล็อกสรุปรายการ booking ล่าสุดที่ต้องดำเนินการ",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bookings",
              "logic": "ดึงรายการ booking ของทริปที่ผู้จัดเป็นเจ้าของเพื่อติดตามงานล่าสุด",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "trips"],
              "services": []
            }
          ]
        },
        {
          "name": "payment-account-summary",
          "description": "บล็อกสรุปบัญชีรับเงินและ PromptPay",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bank-accounts",
              "logic": "ดึงรายการบัญชีธนาคารของผู้จัดเพื่อสรุปใน dashboard",
              "tables": ["bank_accounts"],
              "services": []
            },
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/promptpay-profile",
              "logic": "ดึงข้อมูล PromptPay profile ปัจจุบันของผู้จัด",
              "tables": ["promptpay_profiles"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "organizer-portal",
      "page": "trip-list",
      "name": "Trip List",
      "elements": [
        {
          "name": "trip-table",
          "description": "ตารางรายการทริปของผู้จัด",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/trips",
              "logic": "ดึงรายการทริปทั้งหมดของผู้จัดพร้อมสถานะและจำนวน booking ที่อนุมัติแล้ว",
              "tables": ["trips", "bookings"],
              "services": []
            }
          ]
        },
        {
          "name": "status-filter",
          "description": "ตัวกรองสถานะทริป",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/trips",
              "logic": "กรองรายการทริปตาม status",
              "tables": ["trips", "bookings"],
              "services": []
            }
          ]
        },
        {
          "name": "open-trip-button",
          "description": "ปุ่มเปิดขายทริป",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/trips/{id}/open",
              "logic": "เปลี่ยนสถานะทริปเป็น open เมื่อข้อมูลพร้อมเปิดขาย",
              "tables": ["trips"],
              "services": []
            }
          ]
        },
        {
          "name": "close-trip-button",
          "description": "ปุ่มปิดขายทริป",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/trips/{id}/close",
              "logic": "เปลี่ยนสถานะทริปเป็น closed และแจ้งผู้เกี่ยวข้องตามกติกาธุรกิจ",
              "tables": ["trips", "notifications"],
              "services": ["Taximail SMTP"]
            }
          ]
        }
      ]
    },
    {
      "area": "organizer-portal",
      "page": "trip-create-edit",
      "name": "Trip Create / Edit",
      "elements": [
        {
          "name": "create-trip-form",
          "description": "ฟอร์มสร้างทริปใหม่พร้อมแพ็กเกจ เงื่อนไข และรูปภาพ",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/trips",
              "logic": "สร้างทริปใหม่พร้อมแพ็กเกจ ข้อกำหนดการจอง นโยบาย และรูปภาพ",
              "tables": ["trips", "trip_packages", "trip_booking_requirements", "trip_policies", "trip_images", "file_assets"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "edit-trip-form",
          "description": "ฟอร์มแก้ไขรายละเอียดทริปเดิม",
          "apis": [
            {
              "method": "PUT",
              "endpoint": "PUT /api/organizer/trips/{id}",
              "logic": "อัปเดตรายละเอียดทริปตามสิทธิ์ที่อนุญาตหลังมีหรือไม่มี booking",
              "tables": ["trips", "trip_images", "bookings", "file_assets"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "open-sale-button",
          "description": "ปุ่มเปิดขายจากหน้าสร้างหรือแก้ไขทริป",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/trips/{id}/open",
              "logic": "เปิดขายทริปเมื่อข้อมูลครบและอยู่ในสถานะที่เปิดได้",
              "tables": ["trips"],
              "services": []
            }
          ]
        },
        {
          "name": "close-sale-button",
          "description": "ปุ่มปิดขายจากหน้าสร้างหรือแก้ไขทริป",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/trips/{id}/close",
              "logic": "ปิดขายทริปด้วยเหตุผลที่ผู้จัดระบุ",
              "tables": ["trips", "notifications"],
              "services": ["Taximail SMTP"]
            }
          ]
        }
      ]
    },
    {
      "area": "organizer-portal",
      "page": "cost-price-management",
      "name": "Cost & Price Management",
      "elements": [
        {
          "name": "cost-master-list",
          "description": "รายการ master cost item ที่ใช้ซ้ำได้",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/cost-masters",
              "logic": "ดึงรายการ master data ต้นทุนของผู้จัด",
              "tables": ["cost_master_items"],
              "services": []
            }
          ]
        },
        {
          "name": "add-cost-master-form",
          "description": "ฟอร์มเพิ่ม master cost item ใหม่",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/cost-masters",
              "logic": "สร้าง master cost item เพื่อใช้ซ้ำในการกรอกต้นทุนทริป",
              "tables": ["cost_master_items"],
              "services": []
            }
          ]
        },
        {
          "name": "trip-cost-form",
          "description": "ฟอร์มเพิ่มรายการต้นทุนของทริป",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/trips/{id}/cost-items",
              "logic": "เพิ่มรายการต้นทุนของทริปและคำนวณสรุปต้นทุนต่อทริปและต่อคน",
              "tables": ["trip_cost_items", "cost_master_items", "trips"],
              "services": []
            }
          ]
        },
        {
          "name": "profit-summary-panel",
          "description": "บล็อกสรุปต้นทุน รายได้ กำไรของทริป",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/reports/organizer/trips",
              "logic": "ดึงรายงานยอดจอง ต้นทุน รายได้ และกำไรต่อทริปของผู้จัด",
              "tables": ["trips", "bookings", "payment_records", "trip_cost_items", "trip_packages"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "organizer-portal",
      "page": "booking-management",
      "name": "Booking Management",
      "elements": [
        {
          "name": "booking-list",
          "description": "รายการ booking ของทริปที่ผู้จัดเป็นเจ้าของ",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bookings",
              "logic": "ดึงรายการ booking สำหรับจัดการตาม trip และสถานะต่าง ๆ",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "trips"],
              "services": []
            }
          ]
        },
        {
          "name": "trip-filter",
          "description": "ตัวกรองตามทริป",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bookings",
              "logic": "กรองรายการ booking ตาม trip_id",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "trips"],
              "services": []
            }
          ]
        },
        {
          "name": "booking-status-filter",
          "description": "ตัวกรองสถานะ booking",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bookings",
              "logic": "กรองรายการ booking ตาม booking_status",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "trips"],
              "services": []
            }
          ]
        },
        {
          "name": "payment-status-filter",
          "description": "ตัวกรองสถานะการชำระเงิน",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bookings",
              "logic": "กรองรายการ booking ตาม payment_status",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "trips"],
              "services": []
            }
          ]
        },
        {
          "name": "booking-detail-drawer",
          "description": "ส่วนแสดงรายละเอียด booking สำหรับตรวจสอบข้อมูลผู้จองและหลักฐาน",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bookings/{id}",
              "logic": "ดึงรายละเอียด booking ข้อมูลผู้เดินทาง payment records และ remarks ภายใน",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "booking_remarks", "user_remarks", "trips", "file_assets"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "verify-payment-button",
          "description": "ปุ่มยืนยันการชำระเงิน",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/bookings/{id}/payment-verify",
              "logic": "ยืนยัน payment record และให้ระบบประเมินอนุมัติหรือปฏิเสธ booking อัตโนมัติ",
              "tables": ["payment_records", "bookings", "booking_traveler_details", "trips", "notifications", "email_notification_logs"],
              "services": ["Taximail SMTP"]
            }
          ]
        },
        {
          "name": "reject-payment-button",
          "description": "ปุ่มปฏิเสธหลักฐานการชำระเงิน",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/bookings/{id}/payment-reject",
              "logic": "ปฏิเสธหลักฐานการชำระเงินและเปลี่ยน booking กลับสู่สถานะรอชำระ",
              "tables": ["payment_records", "bookings", "notifications", "email_notification_logs"],
              "services": ["Taximail SMTP"]
            }
          ]
        },
        {
          "name": "reject-booking-button",
          "description": "ปุ่มปฏิเสธ booking",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/bookings/{id}/reject",
              "logic": "ปฏิเสธ booking ตามกติกาธุรกิจและสร้างข้อมูล refund หากต้องคืนเงิน",
              "tables": ["bookings", "refunds", "notifications", "email_notification_logs"],
              "services": ["Taximail SMTP"]
            }
          ]
        },
        {
          "name": "add-booking-remark-form",
          "description": "ฟอร์มเพิ่ม remark ภายในระดับ booking",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/bookings/{id}/remarks",
              "logic": "บันทึก remark ภายในสำหรับ booking ที่ผู้จัดกำลังตรวจสอบ",
              "tables": ["booking_remarks", "bookings", "trips"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "organizer-portal",
      "page": "traveler-detail-remarks",
      "name": "Traveler Detail / Remarks",
      "elements": [
        {
          "name": "traveler-booking-detail",
          "description": "ส่วนโหลดรายละเอียด booking และข้อมูลนักท่องเที่ยวเชิงลึก",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bookings/{id}",
              "logic": "ดึงข้อมูลผู้จอง ข้อมูลสุขภาพ ประวัติการชำระเงิน และ remarks ภายในของ booking",
              "tables": ["bookings", "booking_traveler_details", "payment_records", "booking_remarks", "user_remarks", "trips", "file_assets"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "add-user-remark-form",
          "description": "ฟอร์มเพิ่ม remark ภายในระดับผู้ใช้",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/travelers/{userId}/remarks",
              "logic": "บันทึก remark ภายในระดับนักท่องเที่ยวเพื่อใช้อ้างอิงในอนาคต",
              "tables": ["user_remarks", "users"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "organizer-portal",
      "page": "bank-account-promptpay",
      "name": "Bank Account & PromptPay",
      "elements": [
        {
          "name": "bank-account-list",
          "description": "รายการบัญชีธนาคารของผู้จัด",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/bank-accounts",
              "logic": "ดึงบัญชีธนาคารของผู้จัดเพื่อแสดงและเลือกแก้ไข",
              "tables": ["bank_accounts"],
              "services": []
            }
          ]
        },
        {
          "name": "add-bank-account-form",
          "description": "ฟอร์มเพิ่มบัญชีธนาคาร",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/bank-accounts",
              "logic": "บันทึกบัญชีธนาคารใหม่สำหรับรับชำระเงิน",
              "tables": ["bank_accounts"],
              "services": []
            }
          ]
        },
        {
          "name": "edit-bank-account-form",
          "description": "ฟอร์มแก้ไขบัญชีธนาคาร",
          "apis": [
            {
              "method": "PUT",
              "endpoint": "PUT /api/organizer/bank-accounts/{id}",
              "logic": "อัปเดตข้อมูลบัญชีธนาคารของผู้จัด",
              "tables": ["bank_accounts"],
              "services": []
            }
          ]
        },
        {
          "name": "promptpay-profile-panel",
          "description": "ส่วนแสดงข้อมูล PromptPay profile ปัจจุบัน",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/promptpay-profile",
              "logic": "ดึงข้อมูล PromptPay profile ของผู้จัดเพื่อแสดงในหน้า",
              "tables": ["promptpay_profiles"],
              "services": []
            }
          ]
        },
        {
          "name": "save-promptpay-form",
          "description": "ฟอร์มบันทึกหรืออัปเดต PromptPay profile",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/organizer/promptpay-profile",
              "logic": "บันทึกหรืออัปเดตข้อมูล PromptPay สำหรับใช้สร้าง QR",
              "tables": ["promptpay_profiles"],
              "services": []
            }
          ]
        },
        {
          "name": "generate-qr-button",
          "description": "ปุ่มสร้างและแสดง PromptPay QR",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/organizer/promptpay-qr",
              "logic": "สร้าง PromptPay QR แบบ on the fly จากข้อมูล PromptPay ของผู้จัด",
              "tables": ["promptpay_profiles"],
              "services": ["soldair/node-qrcode"]
            }
          ]
        }
      ]
    },
    {
      "area": "admin-console",
      "page": "admin-dashboard",
      "name": "Admin Dashboard",
      "elements": [
        {
          "name": "pending-organizer-request-summary",
          "description": "บล็อกสรุปคำขออัปเกรดผู้จัดที่รอพิจารณา",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/admin/organizer-requests",
              "logic": "ดึงรายการคำขออัปเกรดผู้จัดเพื่อสรุปงานที่รออนุมัติ",
              "tables": ["organizer_requests", "users", "user_profiles"],
              "services": []
            }
          ]
        },
        {
          "name": "notification-summary",
          "description": "บล็อกสรุปแจ้งเตือนของ admin",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/notifications",
              "logic": "ดึงรายการแจ้งเตือนของ admin เพื่อแสดงงานสำคัญล่าสุด",
              "tables": ["notifications"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "admin-console",
      "page": "organizer-approval-queue",
      "name": "Organizer Approval Queue",
      "elements": [
        {
          "name": "request-list",
          "description": "รายการคำขออัปเกรดผู้จัด",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/admin/organizer-requests",
              "logic": "ดึงรายการคำขออัปเกรดผู้จัดตามสถานะและ pagination",
              "tables": ["organizer_requests", "users", "user_profiles"],
              "services": []
            }
          ]
        },
        {
          "name": "status-filter",
          "description": "ตัวกรองสถานะคำขอ",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/admin/organizer-requests",
              "logic": "กรองรายการคำขออัปเกรดตาม status",
              "tables": ["organizer_requests", "users", "user_profiles"],
              "services": []
            }
          ]
        },
        {
          "name": "pagination",
          "description": "การเปลี่ยนหน้าในคิวอนุมัติ",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/admin/organizer-requests",
              "logic": "ดึงรายการคำขออัปเกรดตามหน้าปัจจุบัน",
              "tables": ["organizer_requests", "users", "user_profiles"],
              "services": []
            }
          ]
        }
      ]
    },
    {
      "area": "admin-console",
      "page": "organizer-approval-detail",
      "name": "Organizer Approval Detail",
      "elements": [
        {
          "name": "request-detail-panel",
          "description": "ส่วนรายละเอียดคำขออัปเกรดและเอกสารแนบ",
          "apis": [
            {
              "method": "GET",
              "endpoint": "GET /api/admin/organizer-requests/{id}",
              "logic": "ดึงรายละเอียดคำขออัปเกรด ข้อมูลผู้สมัคร และเอกสารแนบเพื่อใช้พิจารณา",
              "tables": ["organizer_requests", "organizer_request_documents", "users", "user_profiles", "file_assets"],
              "services": ["Local File Storage"]
            }
          ]
        },
        {
          "name": "approve-button",
          "description": "ปุ่มอนุมัติคำขออัปเกรด",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/admin/organizer-requests/{id}/approve",
              "logic": "อนุมัติคำขอและอัปเดตสิทธิ์ผู้ใช้เป็น organizer",
              "tables": ["organizer_requests", "users", "notifications", "email_notification_logs"],
              "services": ["Taximail SMTP"]
            }
          ]
        },
        {
          "name": "reject-button",
          "description": "ปุ่มปฏิเสธคำขออัปเกรด",
          "apis": [
            {
              "method": "POST",
              "endpoint": "POST /api/admin/organizer-requests/{id}/reject",
              "logic": "ปฏิเสธคำขออัปเกรดและแจ้งผลให้ผู้สมัคร",
              "tables": ["organizer_requests", "notifications", "email_notification_logs"],
              "services": ["Taximail SMTP"]
            }
          ]
        }
      ]
    }
  ]
}
```

## Notes
- หน้า `trip-detail` มี CTA “จองทริป” ใน HLR แต่ไม่มี endpoint แยกสำหรับ pre-book/load booking form โดยตรง ดังนั้น integration ฝั่ง data action ของหน้าสาธารณะนี้จึงอ้างอิงเฉพาะ `GET /api/trips/{id}`; การสร้าง booking จริงเกิดใน flow หน้าสมาชิกหลัง login ผ่าน `POST /api/bookings`
- ใน HLR มีหน้า `Booking Detail / Payment` แสดงบัญชีธนาคาร/QR แต่ใน API ไม่มี endpoint public/member แยกสำหรับดึง payment instruction ซ้ำโดยตรง ข้อมูล payment instruction ถูกส่งกลับมาจาก `POST /api/bookings` และรายละเอียดติดตามสถานะใช้ `GET /api/bookings/{id}`
- ไม่รวมองค์ประกอบที่เป็น purely visual หรือ navigation-only ที่ไม่ทำ GET/POST/PUT/DELETE ตามกติกาเอกสารนี้