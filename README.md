# Student Management System - Layered Architecture

## 📋 Project Information
- **Student Name:** ปวริศ คูณศรี
- **Student ID:** 67543210037-7
- **Course:** ENGSE207 Software Architecture

## 🏗️ Architecture Style
**Layered Architecture (3-tier)**
ระบบได้รับการ Refactor จาก Monolithic เดิม ให้มีการแยก Layer ชัดเจนตามหลักการ Separation of Concerns:
1. **Presentation Layer:** (Controllers, Routes) จัดการ HTTP Request/Response และ User Interface
2. **Business Layer:** (Services, Validators) จัดการ Logic, Validation และกฎทางธุรกิจ
3. **Data Layer:** (Repositories, Database) จัดการการเชื่อมต่อและ Query ข้อมูลจากฐานข้อมูล

## 📂 Project Structure
```text
midterm-individual/
├── src/
│   ├── presentation/          # Layer 1: Presentation
│   │   ├── controllers/       # Handle HTTP requests
│   │   ├── routes/            # Define endpoints
│   │   └── middlewares/       # Error handling
│   │
│   ├── business/              # Layer 2: Business Logic
│   │   ├── services/          # Core logic & rules
│   │   └── validators/        # Input validation
│   │
│   └── data/                  # Layer 3: Data Access
│       ├── repositories/      # Database queries
│       └── database/          # Connection setup
│
├── public/                    # Frontend UI (HTML/CSS/JS)
├── server.js                  # Entry Point
├── package.json               # Dependencies
└── README.md                  # Project Documentation
└── ARCHITECTURE.md                  # Architecture Designs
```

## 🎯 Refactoring Summary

### 🔴 ปัญหาของ Monolithic (เดิม):
- **Code ยุ่งเหยิง:** Logic ทุกอย่างรวมอยู่ใน `server.js` ไฟล์เดียว ยากต่อการไล่โค้ด
- **แก้ไขยาก:** การแก้ส่วนหนึ่งอาจกระทบส่วนอื่นโดยไม่รู้ตัว (Tight Coupling)
- **ทำงานร่วมกันลำบาก:** ทีมงานต้องแก้ไฟล์เดียวกันตลอดเวลา ทำให้เกิด Merge Conflict บ่อย
- **Testing ยาก:** ไม่สามารถทดสอบแยกส่วนได้

### ✅ วิธีแก้ไขด้วย Layered Architecture:
- **Separation of Concerns:** แยกหน้าที่ชัดเจน (Controller รับ request, Service คิด logic, Repository คุย DB)
- **Modularity:** โค้ดถูกแบ่งเป็นไฟล์ย่อยๆ จัดหมวดหมู่ชัดเจน
- **Standardized Error Handling:** มี Middleware กลางสำหรับจัดการ Error

### ✨ ประโยชน์ที่ได้รับ:
- **Maintainability:** บำรุงรักษาง่ายขึ้น เพราะโค้ดเป็นระเบียบ
- **Scalability:** รองรับการขยายระบบในอนาคตได้ดีกว่า
- **Testability:** สามารถทดสอบแต่ละส่วนแยกกันได้ง่าย
- **Team Collaboration:** ทีมงานแบ่งงานกันทำตาม Layer ได้สะดวกขึ้น

## 🚀 How to Run

```bash
# 1. Clone repository
git clone [your-repo-url]

# 2. Install dependencies
npm install

# 3. Run server
npm start

# 4. Access Application
# Frontend: http://localhost:3000
# API: http://localhost:3000/api/students
```

## 📝 API Endpoints

### Students API
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/students` | ดึงข้อมูลนักศึกษาทั้งหมด (รองรับ query params: `major`, `status`) |
| `GET` | `/api/students/:id` | ดึงข้อมูลนักศึกษาตาม ID (เช่น `/api/students/1`) |
| `POST` | `/api/students` | เพิ่มข้อมูลนักศึกษาใหม่ (Body: `student_code`, `first_name`, `last_name`, `email`, `major`) |
| `PUT` | `/api/students/:id` | อัปเดตข้อมูลนักศึกษาทั้งหมด (แก้ไขชื่อ, คณะ, อีเมล) |
| `PATCH` | `/api/students/:id/gpa` | อัปเดตเฉพาะเกรดเฉลี่ย (Body: `gpa`) |
| `PATCH` | `/api/students/:id/status` | อัปเดตเฉพาะสถานะ (Body: `status`) |
| `DELETE` | `/api/students/:id` | ลบข้อมูลนักศึกษา (เฉพาะสถานะที่ไม่ใช่ active) || `PATCH` | `/api/students/:id/gpa` | อัปเดตเฉพาะเกรดเฉลี่ย (Body: `gpa`) |
| `PATCH` | `/api/students/:id/status` | อัปเดตเฉพาะสถานะ (Body: `status`) |
| `DELETE` | `/api/students/:id` | ลบข้อมูลนักศึกษา (เฉพาะสถานะที่ไม่ใช่ active) |
