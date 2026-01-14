# Student Management System - Architecture

## C1: System Context Diagram

```text
┌─────────────────────────────────────────────────────┐
│                    System User                      │
│            (Admin, Staff, Lecturer)                 │
└────────────┬────────────────────────────────────────┘
             │ HTTP/JSON (CRUD Operations)
             ▼
┌─────────────────────────────────────────────────────┐
│         Student Management System                   │
│  • จัดการข้อมูลนักศึกษา (CRUD)                         │
│  • คำนวณสถิติ (GPA เฉลี่ย, จำนวนนักศึกษาตามสถานะ)        │
│  • กรองข้อมูลตาม Major และ Status                     │
└────────────┬────────────────────────────────────────┘
             │ SQL Queries
             ▼
┌─────────────────────────────────────────────────────┐
│              SQLite Database                        │
│               (students.db)                         │
└─────────────────────────────────────────────────────┘
```

### Actors
- **System User**: เจ้าหน้าที่, อาจารย์, หรือผู้ดูแลระบบที่ต้องการจัดการข้อมูลนักศึกษา

### System
- **Student Management System**: ระบบบริหารจัดการข้อมูลนักศึกษา
  - จัดการข้อมูลพื้นฐาน (เพิ่ม/ลบ/แก้ไข)
  - คำนวณสถิติภาพรวม (Statistics)
  - ตรวจสอบความถูกต้องของข้อมูล (Validation)

### External Systems
- **SQLite Database**: ฐานข้อมูลสำหรับจัดเก็บข้อมูลนักศึกษาแบบถาวร

---

## C2: Container Diagram - Layered Architecture

```text
┌────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                        │
└────────────┬───────────────────────────────────────────────────┘
             │ HTTP/JSON
             ▼
╔════════════════════════════════════════════════════════════════╗
║                  STUDENT MANAGEMENT SYSTEM                     ║
╠════════════════════════════════════════════════════════════════╣
║  ┌───────────────────────────────────────────────────────────┐ ║
║  │           📋 PRESENTATION LAYER                           │ ║
║  │  • Routes (studentRoutes.js)                              │ ║
║  │  • Controllers (studentController.js)                     │ ║
║  │  • Middlewares (errorHandler.js)                          │ ║
║  └──────────────────────┬────────────────────────────────────┘ ║
║                         │                                      ║
║                         ▼                                      ║
║  ┌───────────────────────────────────────────────────────────┐ ║
║  │           🧠 BUSINESS LOGIC LAYER                         │ ║
║  │  • Services (studentService.js)                           │ ║
║  │  • Validators (studentValidator.js)                       │ ║
║  │                                                           │ ║
║  │  Business Rules:                                          │ ║
║  │    ✓ Student Code must be 10 digits                       │ ║
║  │    ✓ Email must be valid format                           │ ║
║  │    ✓ GPA must be 0.00 - 4.00                              │ ║
║  │    ✓ Major must be in [CS, SE, IT, CE, DS]                │ ║
║  │    ✓ Calculate Statistics (Active count, Avg GPA)         │ ║
║  └──────────────────────┬────────────────────────────────────┘ ║
║                         │                                      ║
║                         ▼                                      ║
║  ┌───────────────────────────────────────────────────────────┐ ║
║  │           💾 DATA ACCESS LAYER                            │ ║
║  │  • Repositories (studentRepository.js)                    │ ║
║  │  • Database (connection.js)                               │ ║
║  │                                                           │ ║
║  │  Methods:                                                 │ ║
║  │    • findAll(major, status)                               │ ║
║  │    • findById(id)                                         │ ║
║  │    • create(studentData)                                  │ ║
║  │    • update(id, studentData)                              │ ║
║  │    • delete(id)                                           │ ║
║  └──────────────────────┬────────────────────────────────────┘ ║
╚═════════════════════════╪══════════════════════════════════════╝
                          │ SQL
                          ▼
              ┌─────────────────────────┐
              │    SQLite Database      │
              │     (students.db)       │
              │                         │
              │  Table: students        │
              │  - id                   │
              │  - student_code         │
              │  - first_name           │
              │  - last_name            │
              │  - email                │
              │  - major                │
              │  - gpa                  │
              │  - status               │
              └─────────────────────────┘
```

---

## Layer Responsibilities

### 1. Presentation Layer
**หน้าที่:**
- รับ HTTP Request จาก Client
- อ่านค่า Parameters/Body
- เรียกใช้งาน Service
- ส่ง HTTP Response กลับไป (JSON)
- จัดการ Error เบื้องต้นผ่าน Middleware

**ไฟล์:**
- `src/presentation/routes/studentRoutes.js`
- `src/presentation/controllers/studentController.js`
- `src/presentation/middlewares/errorHandler.js`

---

### 2. Business Logic Layer
**หน้าที่:**
- ตรวจสอบความถูกต้องของข้อมูล (Validation)
- ประมวลผล Business Logic (เช่น การคำนวณสถิติ, กฎการเปลี่ยนสถานะ)
- ตัดสินใจว่าจะเรียก Repository หรือไม่

**ไฟล์:**
- `src/business/services/studentService.js`
- `src/business/validators/studentValidator.js`

**Business Rules:**
- รหัสนักศึกษาต้องไม่ซ้ำและมี 10 หลัก
- เกรดเฉลี่ยต้องอยู่ระหว่าง 0.00 ถึง 4.00
- สถานะต้องถูกต้อง (active, graduated, suspended, withdrawn)
- ห้ามลบนักศึกษาที่มีสถานะ 'active'

---

### 3. Data Access Layer
**หน้าที่:**
- เชื่อมต่อกับฐานข้อมูล SQLite
- สร้างคำสั่ง SQL (SELECT, INSERT, UPDATE, DELETE)
- ส่งข้อมูลดิบกลับไปให้ Service

**ไฟล์:**
- `src/data/repositories/studentRepository.js`
- `src/data/database/connection.js`

---

## Data Flow: Create Student

```text
Client → Controller → Service → Repository → Database
         ↓ parse     ↓ validate  ↓ SQL       ↓ insert
         ← response ← ← ← ← ← ← ← ← ← ←
```

**Steps:**
1. **Client** ส่งข้อมูลนักศึกษา (JSON) ผ่าน POST Request
2. **Controller** รับข้อมูลและส่งต่อให้ Service
3. **Service** เรียก Validator เพื่อตรวจสอบข้อมูล (รหัสนักศึกษา, อีเมล, สาขา)
4. **Service** เรียก Repository หากข้อมูลถูกต้อง
5. **Repository** สร้างคำสั่ง SQL `INSERT INTO students...` และสั่งทำงาน
6. **Database** บันทึกข้อมูลและคืนค่า ID ของแถวใหม่
7. **Response** ส่งข้อมูลนักศึกษาที่สร้างสำเร็จกลับไปยัง Client

---

## Summary

### Architecture Benefits
✅ **Separation of Concerns** - แยกส่วนติดต่อผู้ใช้, ตรรกะธุรกิจ, และข้อมูลออกจากกันชัดเจน
✅ **Maintainability** - แก้ไขโค้ดได้ง่าย เพราะรู้ว่าต้องแก้ที่ Layer ไหน
✅ **Testability** - สามารถทดสอบ Business Logic ได้โดยไม่ต้องต่อ Database จริง
✅ **Scalability** - รองรับการขยายระบบหรือเปลี่ยน Database ได้ง่ายในอนาคต