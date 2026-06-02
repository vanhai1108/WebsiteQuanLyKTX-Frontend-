/**
 * useAuth Hook
 * Provides current user info and logout helper from localStorage.
 */
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export function useAuth() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });



  const logout = useCallback(() => {
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Đã đăng xuất');
    navigate('/login');
  }, [navigate]);

  const isAdmin = user?.role === 'ADMIN';
  const isStudent = user?.role === 'STUDENT';

  return { user, isAdmin, isStudent, logout };
}
