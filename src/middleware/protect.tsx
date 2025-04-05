
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  return user ? <Outlet /> : <Navigate to="/auth" />;
};

export const AdminRoute = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  // Check if user has admin role from metadata
  const isAdmin = user?.user_metadata?.role === 'admin';
  
  return user && isAdmin ? <Outlet /> : <Navigate to="/" />;
};

export const AuthRoute = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  return !user ? <Outlet /> : <Navigate to="/" />;
};
