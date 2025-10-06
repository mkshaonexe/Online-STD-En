
import { useState, useEffect } from 'react';

export const useAdminAuth = () => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const adminAuth = localStorage.getItem('admin_authenticated');
    setIsAdmin(adminAuth === 'true');
  }, []);

  const login = () => {
    localStorage.setItem('admin_authenticated', 'true');
    setIsAdmin(true);
  };

  const logout = () => {
    localStorage.removeItem('admin_authenticated');
    setIsAdmin(false);
  };

  return { isAdmin, login, logout };
};
