import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Employee() {
  const { user, logout, tasks, updateTaskStatus } = useContext(AuthContext);

  // ดึงข้อมูลล่าสุดจาก Global State เสมอ
  const myTasks = tasks.filter(task => task.assigned_to === user.id);

  const toggleStatus = (taskId, currentStatus) => {
    const nextStatus = currentStatus === "To Do" ? "Done" : "To Do";
    updateTaskStatus(taskId, nextStatus);
  };

  return (
    <div style={{ padding: "30px", maxWidth: "800px", margin: "0 auto", fontFamily: "sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #eee", paddingBottom: "10px" }}>
        <h2>👷 My Tasks</h2>
        <div>
          <span>สวัสดีคุณ, <b>{user.name}</b> </span>
          <button onClick={logout} style={{ marginLeft: "10px", color: "red", cursor: "pointer" }}>Logout</button>
        </div>
      </header>

      <div style={{ marginTop: "20px" }}>
        <h3 style={{ textAlign: "center", color: "#444" }}>งานที่ได้รับมอบหมาย ({myTasks.length})</h3>
        
        {myTasks.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999", marginTop: "40px" }}>ยังไม่มีงานใหม่ในขณะนี้</p>
        ) : (
          <div style={{ display: "grid", gap: "15px" }}>
            {myTasks.map(task => (
              <div key={task.id} style={{ 
                border: "1px solid #ddd", 
                padding: "20px", 
                borderRadius: "12px", 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center", // ✅ จัดให้อยู่ตรงกลางแนวตั้ง
                backgroundColor: task.status === "Done" ? "#f0fff4" : "white",
                boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
                transition: "all 0.3s ease"
              }}>
                <div style={{ textAlign: "left" }}>
                  <h4 style={{ margin: "0 0 8px 0", fontSize: "18px", color: "#333" }}>{task.title}</h4>
                  <span style={{ 
                    fontSize: "15px", 
                    fontWeight: "bold",
                    color: task.status === "Done" ? "#28a745" : "#e67e22" // ✅ สีเขียวสำหรับ Done, สีส้มสำหรับ To Do
                  }}>
                    สถานะ: {task.status}
                  </span>
                </div>

                <button 
                  onClick={() => toggleStatus(task.id, task.status)}
                  style={{ 
                    padding: "10px 20px", 
                    cursor: "pointer", 
                    backgroundColor: task.status === "Done" ? "#6c757d" : "#28a745", 
                    color: "white", 
                    border: "none", 
                    borderRadius: "8px",
                    fontWeight: "bold",
                    minWidth: "140px"
                  }}
                >
                  {task.status === "To Do" ? "✔️ ทำงานเสร็จสิ้น" : "🔄 ย้อนกลับเป็น To Do"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}