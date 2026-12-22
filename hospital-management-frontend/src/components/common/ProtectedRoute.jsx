import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export default function ProtectedRoute({ roles }) {
  const auth = useAuth();

  if (!auth?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles?.length && !roles.includes(auth.user?.role)) {
    return <Navigate to={auth.dashboardUrl || '/login'} replace />;
  }

  return <Outlet />;
}
