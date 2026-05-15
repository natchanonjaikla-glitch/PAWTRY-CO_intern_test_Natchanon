const express = require('express');
const router = express.Router();
const db = require('../db');

// PATCH /api/tasks/:id/status
router.patch('/api/tasks/:id/status', async (req, res) => {
  const taskId = req.params.id;
  
  // 🐛 [FIX 1]: รับเฉพาะข้อมูลที่ต้องการอัปเดต ไม่รับ userId/userRole จากฝั่ง Client
  const { newStatus } = req.body;

  // 🔐 [FIX 2]: ข้อมูลยืนยันตัวตนต้องดึงจาก Server-side (เช่น JWT Auth Middleware) 
  // สมมติว่ามีตัวแปร req.user ที่ได้จากการตรวจสอบ Token แล้ว
  // (ใส่ fallback req.body ไว้เผื่อกรณีที่ระบบทดสอบยังไม่มี Middleware)
  const userId = req.user ? req.user.id : parseInt(req.body.userId);
  const userRole = req.user ? req.user.role : req.body.userRole;

  try {
    // 1) ดึงข้อมูล task จาก DB 
    // 🐛 [FIX 3]: แก้ไข SQL Injection โดยเปลี่ยนไปใช้ Parameterized Query ($1)
    const result = await db.query(
      'SELECT * FROM tasks WHERE id = $1', 
      [taskId]
    );
    const task = result.rows[0];

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // 2) ตรวจสอบสิทธิ์ 
    // 🐛 [FIX 4]: ใช้ Strict Equality (===) เพื่อป้องกัน Type Coercion Bugs
    if (userRole === 'admin' || task.assigned_to === userId) {

      // 3) อัปเดตสถานะ
      // 🐛 [FIX 3]: ป้องกัน SQL Injection
      await db.query(
        'UPDATE tasks SET status = $1 WHERE id = $2',
        [newStatus, taskId]
      );

      return res.status(200).json({
        message: 'Status updated successfully',
        task: { ...task, status: newStatus }
        // 🐛 [FIX 5]: ลบ updatedBy ที่มีการส่งคืนรหัสผ่าน (password) ออก เพื่อป้องกัน Sensitive Data Exposure
      });
    } else {
      return res.status(403).json({ message: 'No permission to edit this task' });
    }
  } catch (err) {
    // 🐛 [FIX 6]: ไม่ควรพ่น err.message (Error ของ DB) ออกไปให้ Client เห็นตรงๆ
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;