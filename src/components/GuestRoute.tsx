import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import Welcome from '@/pages/Welcome';

export default function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return null; // Or a spinner
  return user ? <Navigate to="/dashboard" replace /> : <Welcome />;
} 