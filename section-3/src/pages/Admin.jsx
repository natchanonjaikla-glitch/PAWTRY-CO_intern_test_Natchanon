import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { mockData } from "../mockDb";

export default function Admin() {
  // ดึงทั้ง tasks, addTask และ assignTask มาจาก Global Context
  const { user, logout, tasks, addTask, assignTask } = useContext(AuthContext);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [assignTo, setAssignTo] = useState("");

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle) return alert("กรุณากรอกชื่องาน");

    const newTask = {
      id: Date.now(),
      title: newTaskTitle,
      status: "To Do",
      // ถ้าเลือกพนักงานให้แปลงเป็นตัวเลข ถ้าไม่เลือกให้เป็น null
      assigned_to: assignTo ? parseInt(assignTo) : null 
    };

    addTask(newTask);
    setNewTaskTitle("");
    setAssignTo("");
    alert("เพิ่มงานสำเร็จ!");
  };

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "0 auto", fontFamily: "sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #eee", paddingBottom: "10px" }}>
        <h2>👨‍💼 Admin Dashboard</h2>
        <div>
          <span>ยินดีต้อนรับ, <b>{user.name}</b> </span>
          <button onClick={logout} style={{ marginLeft: "10px", color: "red", cursor: "pointer" }}>Logout</button>
        </div>
      </header>

      {/* --- ส่วนที่หายไป: เมนูสำหรับเพิ่มงานใหม่ --- */}
      <section style={{ marginTop: "20px", backgroundColor: "#f4f4f4", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
        <h3 style={{ marginTop: 0, textAlign: "center" }}>➕ สร้าง Task ใหม่</h3>
        <form onSubmit={handleCreateTask} style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <input 
            type="text" 
            placeholder="ชื่องานที่ต้องการมอบหมาย..." 
            value={newTaskTitle} 
            onChange={(e) => setNewTaskTitle(e.target.value)}
            style={{ flex: 2, padding: "12px", borderRadius: "8px", border: "1px solid #ccc" }}
          />
          <select 
            value={assignTo} 
            onChange={(e) => setAssignTo(e.target.value)} 
            style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "1px solid #ccc" }}
          >
            <option value="">เลือกพนักงาน (ถ้ามี)...</option>
            {mockData.users.filter(u => u.role === 'employee').map(emp => (
              <option key={emp.id} value={emp.id}>{emp.name}</option>
            ))}
          </select>
          <button type="submit" style={{ padding: "12px 25px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>เพิ่มงาน</button>
        </form>
      </section>

      {/* --- รายการงานทั้งหมด --- */}
      <section style={{ marginTop: "30px" }}>
        <h3 style={{ textAlign: "center" }}>รายการงานทั้งหมดในระบบ ({tasks.length})</h3>
        <table style={{ width: "100%", borderCollapse: "collapse", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", borderRadius: "10px", overflow: "hidden" }}>
          <thead>
            <tr style={{ backgroundColor: "#333", color: "white", textAlign: "center" }}>
              <th style={{ padding: "15px" }}>ชื่องาน</th>
              <th style={{ padding: "15px" }}>ผู้รับผิดชอบ</th>
              <th style={{ padding: "15px" }}>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => (
              <tr key={task.id} style={{ backgroundColor: "white", borderBottom: "1px solid #eee", textAlign: "center" }}>
                <td style={{ padding: "15px" }}>{task.title}</td>
                <td style={{ padding: "15px" }}>
                  {task.assigned_to ? (
                    // แสดงชื่อพนักงานถ้ามีการมอบหมายแล้ว
                    mockData.users.find(u => u.id === task.assigned_to)?.name
                  ) : (
                    // ถ้ายังไม่มีคนรับผิดชอบ ให้แสดง Dropdown เพื่อมอบหมายได้ทันที
                    <select 
                      defaultValue="" 
                      onChange={(e) => assignTask(task.id, parseInt(e.target.value))}
                      style={{ padding: "8px", borderRadius: "6px", border: "1px solid #e67e22", cursor: "pointer", backgroundColor: "#fffaf0" }}
                    >
                      <option value="" disabled>-- มอบหมายงาน --</option>
                      {mockData.users.filter(u => u.role === 'employee').map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td style={{ padding: "15px" }}>
                  <span style={{ 
                    color: task.status === "Done" ? "#28a745" : "#e67e22", 
                    fontWeight: "bold",
                    padding: "5px 10px",
                    borderRadius: "20px",
                    backgroundColor: task.status === "Done" ? "#f0fff4" : "#fff5e6"
                  }}>
                    {task.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}