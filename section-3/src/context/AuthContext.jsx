import React, { createContext, useState, useEffect } from 'react';
import { mockLoginApi, mockData } from '../mockDb';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // 1. ตรวจสอบว่ามีข้อมูล User ค้างอยู่ใน localStorage ไหม ถ้ามีให้ใช้เป็นค่าเริ่มต้น
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('project_user_session');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(false);
  
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('my_project_tasks');
    return savedTasks ? JSON.parse(savedTasks) : mockData.tasks;
  });

  useEffect(() => {
    localStorage.setItem('my_project_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const login = async (username) => {
    setLoading(true);
    try {
      const res = await mockLoginApi(username);
      setUser(res.user);
      
      // 2. เมื่อ Login สำเร็จ ให้บันทึกข้อมูล User ลง localStorage
      localStorage.setItem('project_user_session', JSON.stringify(res.user));
      
      return res.user;
    } catch (error) {
      alert("ไม่พบผู้ใช้งานนี้!");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    // 3. เมื่อ Logout ให้ลบข้อมูลออกจาก localStorage
    localStorage.removeItem('project_user_session');
  };

  const addTask = (newTask) => {
    setTasks((prevTasks) => [newTask, ...prevTasks]);
  };

  const updateTaskStatus = (taskId, newStatus) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );
  };

  const assignTask = (taskId, userId) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, assigned_to: userId } : task
      )
    );
  };

  return (
    <AuthContext.Provider value={{ 
      user, login, logout, loading, 
      tasks, addTask, updateTaskStatus, assignTask 
    }}>
      {children}
    </AuthContext.Provider>
  );
};