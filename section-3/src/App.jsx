import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Employee from "./pages/Employee";

/**
 * App Component: ศูนย์กลางการกำหนดเส้นทาง (Routing) 
 * และการห่อหุ้มด้วย AuthProvider เพื่อให้ทุกหน้าใช้ข้อมูล User ร่วมกันได้
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* 1. หน้า Login: ใครๆ ก็เข้าถึงได้ (Public Route) */}
          <Route path="/" element={<Login />} />
          
          {/* 2. หน้า Admin: ป้องกันด้วย Route Guard (อนุญาตเฉพาะ admin) */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRole="admin">
                <Admin />
              </ProtectedRoute>
            } 
          />
          
          {/* 3. หน้า Employee: ป้องกันด้วย Route Guard (อนุญาตเฉพาะ employee) */}
          <Route 
            path="/employee" 
            element={
              <ProtectedRoute allowedRole="employee">
                <Employee />
              </ProtectedRoute>
            } 
          />

          {/* 4. กรณีพิมพ์ URL มั่ว: ให้เด้งกลับไปหน้าแรก */}
          <Route path="*" element={<Login />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;