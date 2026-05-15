# Section 2 Tech Stack Justification & Database Design

**ผู้สมัคร:** นายณัฐชนนท์ ใจกล้า (Natchanon Jaikla)
**รหัสนักศึกษา:** 6510742064
**สาขาวิชา:** วิศวกรรมซอฟต์แวร์ (Software Engineering) มหาวิทยาลัยธรรมศาสตร์

เอกสารส่วนนี้อธิบายถึงเหตุผลในการเลือกใช้เครื่องมือ (Tech Stack) สำหรับการพัฒนา Web Application ในส่วนที่ 3 และการออกแบบโครงสร้างฐานข้อมูล (Database Schema) เพื่อรองรับระบบ Role-based Access Control (RBAC)

---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 1. Tech Stack Justification

สำหรับการพัฒนาระบบ Project Access Control ฉันได้เลือกใช้เครื่องมือที่เน้นประสิทธิภาพ การจัดการโครงสร้างที่ชัดเจน และความปลอดภัย ดังนี้:

### Frontend (Web Implementation)
* **React.js (Vite):** เลือกใช้ React เพราะสถาปัตยกรรมแบบ Component-based ช่วยให้จัดการ UI ที่ซับซ้อนและนำกลับมาใช้ซ้ำ (Reusable) ได้ดีเยี่ยม ส่วน Vite ถูกเลือกใช้เป็น Build Tool เพื่อความรวดเร็วในการพัฒนา (Fast HMR)
* **React Router DOM:** จำเป็นอย่างยิ่งสำหรับการทำ **Role-based Routing (Route Guard)** เพื่อแยกสิทธิ์การเข้าถึงระหว่าง `/admin` และ `/employee` ป้องกันไม่ให้ผู้ใช้พิมพ์ URL ข้ามสิทธิ์ได้
* **Context API:** สำหรับโจทย์ที่ใช้ Mock Data การใช้ Context API จัดการ Global State (เช่น ข้อมูล User Session) ถือว่าเพียงพอและลดความซับซ้อน (Overengineering) เมื่อเทียบกับการตั้งค่า Redux
* **Tailwind CSS:** ช่วยให้การเขียนสไตล์ UI เป็นไปอย่างรวดเร็ว (Utility-first) และจัดการ Responsive Design ได้อย่างเป็นระบบ

### Backend & Database (อ้างอิงสำหรับข้อ 4 และระบบจริง)
* **Node.js + Express:** เป็น Framework ที่เบาและจัดการ Asynchronous Request ได้ดี เหมาะสำหรับการสร้าง RESTful API และตรวจสอบสิทธิ์การเข้าถึง (Authorization Middleware)
* **PostgreSQL:** เลือกใช้ Relational Database เพราะข้อมูลระบบนี้ (Users, Projects, Tasks) มีความสัมพันธ์กันอย่างชัดเจน การใช้ Foreign Key จะช่วยรักษา Data Integrity ของระบบได้ดีที่สุด

---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 2. Database Schema Design

โครงสร้างฐานข้อมูลถูกออกแบบโดยยึดหลัก Normalization เบื้องต้น เพื่อลดความซ้ำซ้อนของข้อมูลและรองรับการขยายตัวในอนาคต ประกอบด้วย 3 ตารางหลัก ได้แก่ `users`, `projects`, และ `tasks`

> **หมายเหตุ:** สามารถดูแผนภาพแสดงความสัมพันธ์อย่างชัดเจนได้ที่ไฟล์ `er-diagram.png` ที่แนบมาในโฟลเดอร์นี้

### โครงสร้างตาราง (Data Dictionary)

**1. Table: `users`** (จัดการบัญชีผู้ใช้งานและสิทธิ์)
* `id` (INT) - Primary Key, Auto Increment
* `username` (VARCHAR) - ชื่อผู้ใช้งาน (Unique)
* `password_hash` (VARCHAR) - รหัสผ่านที่เข้ารหัสแล้ว
* `role` (VARCHAR) - สิทธิ์การเข้าถึงระบบ (`'admin'` หรือ `'employee'`)

**2. Table: `projects`** (จัดการข้อมูลโครงการ)
* `id` (INT) - Primary Key, Auto Increment
* `name` (VARCHAR) - ชื่อโครงการ
* `description` (TEXT) - รายละเอียดของโครงการ
* `created_by` (INT) - Foreign Key อ้างอิง `users.id` (ระบุตัว Admin ผู้สร้าง)

**3. Table: `tasks`** (จัดการงานย่อยภายในโครงการ)
* `id` (INT) - Primary Key, Auto Increment
* `project_id` (INT) - Foreign Key อ้างอิง `projects.id` (ระบุว่างานนี้อยู่โครงการใด)
* `title` (VARCHAR) - หัวข้อ/ชื่องาน
* `status` (VARCHAR) - สถานะของงาน (`'To Do'`, `'Done'`)
* `assigned_to` (INT) - Foreign Key อ้างอิง `users.id` (ระบุพนักงานที่รับผิดชอบงานนี้)

### สรุปความสัมพันธ์ (Relationships)
* **One-to-Many:** `users` (ฝั่ง Admin) 1 คน สามารถสร้าง `projects` ได้หลายโครงการ
* **One-to-Many:** `projects` 1 โครงการ ประกอบด้วย `tasks` หลายงาน
* **One-to-Many:** `users` (ฝั่ง Employee) 1 คน สามารถรับผิดชอบ `tasks` ได้หลายงาน