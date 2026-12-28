import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

export function AdminGuard() {
  const user = useAuthStore((s) => s.user);

  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
