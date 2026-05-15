# Debugging & Security Review Report

จากการตรวจสอบโค้ด API Endpoint PATCH /api/tasks/:id/status พบข้อผิดพลาดและช่องโหว่ด้านความปลอดภัย (Vulnerabilities) รวม 4 จุดหลัก ดังนี้ครับ

---

### 1. Broken Access Control / Trusting Client Data
**จุดที่พบปัญหา** `const { newStatus, userId, userRole } = req.body;`

**สาเหตุและช่องโหว่**
ระบบรับค่าตัวแปรสำคัญที่ใช้ระบุตัวตนและสิทธิ์ (`userId`, `userRole`) มาจาก `req.body` โดยตรง ซึ่งเป็นข้อมูลจากฝั่ง Client ทำให้ผู้ไม่หวังดีสามารถดักจับและแก้ไข Payload ได้ (เช่น ส่ง `"userRole": "admin"`) เพื่อแอบอ้างสิทธิ์ (Privilege Escalation) และแก้ไข Task ของคนอื่นได้

**วิธีแก้ไข**
ระบบไม่ควรเชื่อข้อมูลสิทธิ์จาก Client การตรวจสอบสิทธิ์ควรใช้ข้อมูลจากฝั่ง Server-side เท่านั้น เช่น การดึงค่าจากการถอดรหัส JWT Token ใน Middleware (แก้ไขโดยสมมติการใช้ตัวแปร `req.user.role` แทน)

---

### 2. SQL Injection
**จุดที่พบปัญหา**
`SELECT * FROM tasks WHERE id = ${taskId}`
และ
`UPDATE tasks SET status = '${newStatus}' WHERE id = ${taskId}`

**สาเหตุและช่องโหว่**
มีการนำตัวแปรที่รับมาจากผู้ใช้ (`taskId`, `newStatus`) ไปต่อ String โดยตรง (String Concatenation) เพื่อสร้างคำสั่ง SQL หากผู้ใช้ส่งค่าที่มีคำสั่ง SQL แฝงมาด้วย (เช่น `newStatus = "Done'; DROP TABLE tasks; --"`) ระบบจะนำคำสั่งนั้นไปรันที่ Database ทันที ซึ่งอาจทำให้ข้อมูลถูกทำลายหรือถูกขโมยได้

**วิธีแก้ไข**
เปลี่ยนไปใช้ Parameterized Queries (เช่น การใช้ `$1`, `$2` แทนค่าตัวแปร) เพื่อให้ Database Driver ทำการแยกแยะระหว่างโครงสร้างคำสั่ง SQL กับข้อมูลดิบออกจากกัน ช่วยป้องกันการเกิด SQL Injection ได้ 100%

---

### 3. Sensitive Data Exposure
**จุดที่พบปัญหา**
`updatedBy: { id: userId, role: userRole, password: req.body.password }`

**สาเหตุและช่องโหว่**
มีการส่งคืนค่ารหัสผ่าน (`password`) กลับไปพร้อมกับ HTTP Response เมื่อการอัปเดตสำเร็จ ซึ่งถือเป็นการเปิดเผยข้อมูลที่มีความละเอียดอ่อนสูง รหัสผ่านเหล่านี้อาจถูกดักจับระหว่างทาง (Man-in-the-Middle) หรือถูกบันทึกค้างไว้ใน Network Logs ของเบราว์เซอร์

**วิธีแก้ไข**
ลบข้อมูลรหัสผ่าน และข้อมูลส่วนตัวอื่นๆ ที่ไม่จำเป็นต่อการแสดงผล ออกจาก API Response ทั้งหมด

---

### 4. Database Information Leakage (Improper Error Handling)
**จุดที่พบปัญหา**
`return res.status(500).json({ error: err.message });`

**สาเหตุและช่องโหว่**
เมื่อเกิดข้อผิดพลาดในการทำงานของระบบ (เช่น Query ผิดพลาด) การส่ง `err.message` ของ Database คืนกลับไปให้ Client อาจทำให้โครงสร้างตาราง, ชื่อฟิลด์, หรือเวอร์ชันของ Database รั่วไหลไปถึงฝั่งผู้ใช้งาน ซึ่งแฮกเกอร์สามารถนำข้อมูลเหล่านี้ไปใช้หาช่องโหว่เจาะระบบต่อได้

**วิธีแก้ไข**
ฝั่ง Server ควร Log ข้อมูล Error ไว้ดูเองใน Console หรือระบบ Log และส่งคืนข้อความแบบ Generic กลับไปให้ผู้ใช้แทน เช่น `"Internal server error"` เพื่อปกปิดโครงสร้างภายในของระบบ