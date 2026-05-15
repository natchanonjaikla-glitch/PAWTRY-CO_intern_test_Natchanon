import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const [username, setUsername] = useState("");
  const { login, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const user = await login(username);
      // แยกเส้นทางหลัง Login ตามสิทธิ์
      if (user.role === "admin") navigate("/admin");
      else navigate("/employee");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px", fontFamily: "sans-serif" }}>
      <div style={{ border: "1px solid #ddd", display: "inline-block", padding: "40px", borderRadius: "10px", boxShadow: "0 4px 8px rgba(0,0,0,0.1)" }}>
        <h2>🔐 Project Access Control</h2>
        <p style={{ color: "#666" }}>กรุณาเข้าสู่ระบบเพื่อจัดการงานของคุณ</p>
        <div style={{ backgroundColor: "#f9f9f9", padding: "10px", marginBottom: "20px", fontSize: "14px", borderRadius: "5px" }}>
           💡 <b>User สำหรับทดสอบ:</b> admin, emp1, emp2
        </div>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{ padding: "12px", width: "250px", marginBottom: "15px", borderRadius: "5px", border: "1px solid #ccc" }}
          /><br />
          <button 
            type="submit" 
            disabled={loading}
            style={{ padding: "12px 30px", cursor: "pointer", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "5px", fontSize: "16px" }}
          >
            {loading ? "กำลังเข้าระบบ..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}