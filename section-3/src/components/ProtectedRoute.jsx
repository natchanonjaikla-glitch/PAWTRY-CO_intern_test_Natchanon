import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * ProtectedRoute: ส่วนประกอบสำหรับป้องกันการเข้าถึงหน้าเว็บโดยไม่ได้รับอนุญาต
 * @param {children} - หน้า (Component) ที่ต้องการแสดงผลถ้าผ่านการตรวจสอบ
 * @param {allowedRole} - สิทธิ์ที่อนุญาตให้เข้าหน้านี้ได้ (admin หรือ employee)
 */
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user } = useContext(AuthContext);

  // 1. ถ้ายังไม่ได้ Login (user เป็น null) ให้ส่งกลับไปหน้าแรกทันที
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // 2. ถ้า Login แล้ว แต่ Role ไม่ตรงกับที่กำหนดไว้ (เช่น Employee พยายามเข้าหน้า Admin)
  if (user.role !== allowedRole) {
    alert("❌ คุณไม่มีสิทธิ์เข้าถึงหน้านี้!");
    
    // ส่งกลับไปหน้าของตัวเองตามสิทธิ์ที่มี
    const redirectPath = user.role === "admin" ? "/admin" : "/employee";
    return <Navigate to={redirectPath} replace />;
  }

  // 3. ถ้าผ่านเงื่อนไขทั้งหมด ให้แสดงผลหน้าเว็บนั้นๆ (children)
  return children;
};

export default ProtectedRoute;