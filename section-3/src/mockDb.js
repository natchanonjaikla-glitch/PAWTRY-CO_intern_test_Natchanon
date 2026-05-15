/**
 * Mock Data: จำลองข้อมูลใน Database
 * ประกอบด้วย Users และ Tasks เพื่อใช้ทดสอบสิทธิ์การเข้าถึง (Access Control)
 */
export const mockData = {
  users: [
    { id: 1, username: "admin", role: "admin", name: "System Admin" },
    { id: 2, username: "emp1", role: "employee", name: "Natchanon (Emp 1)" },
    { id: 3, username: "emp2", role: "employee", name: "Somsri (Emp 2)" }
  ],
  tasks: [
    { id: 1, title: "ออกแบบโครงสร้างฐานข้อมูล", status: "Done", assigned_to: 2 },
    { id: 2, title: "พัฒนาหน้า Login และ Route Guard", status: "To Do", assigned_to: 2 },
    { id: 3, title: "สร้าง Mock API สำหรับดึงข้อมูล", status: "To Do", assigned_to: 3 },
    { id: 4, title: "ทำ Technical Documentation", status: "To Do", assigned_to: null }
  ]
};

/**
 * mockLoginApi: ฟังก์ชันจำลองการเรียก API Login
 * @param {string} username - ชื่อผู้ใช้งานที่กรอกมาจากหน้าเว็บ
 * @returns {Promise} - ส่งคืน Object ของ User หากสำเร็จ หรือ Error หากไม่พบข้อมูล
 */
export const mockLoginApi = (username) => {
  return new Promise((resolve, reject) => {
    // จำลองการหน่วงเวลาของ Network จริง (Network Latency) 1 วินาที
    setTimeout(() => {
      const user = mockData.users.find((u) => u.username === username);
      if (user) {
        resolve({ status: 200, user });
      } else {
        reject({ status: 404, message: "ไม่พบชื่อผู้ใช้งานนี้ในระบบ" });
      }
    }, 1000);
  });
};