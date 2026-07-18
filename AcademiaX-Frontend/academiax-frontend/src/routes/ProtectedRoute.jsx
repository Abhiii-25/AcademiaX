import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Spinner from '../components/common/Spinner';

/**
 * Guards a route subtree:
 *  - Redirects to /login if not authenticated.
 *  - Redirects to the user's own dashboard if their role isn't
 *    in `allowedRoles` (e.g. a Student hitting /admin/* URLs).
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div style={{ minHeight: '100vh' }} className="d-flex align-items-center justify-content-center">
        <Spinner label="Checking your session…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === 'ROLE_ADMIN' ? '/admin/dashboard' :
      user.role === 'ROLE_FACULTY' ? '/faculty/dashboard' :
      '/student/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
