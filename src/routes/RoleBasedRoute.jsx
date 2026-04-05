import { Navigate, useLocation } from "react-router";
import LoaderDotted from "../components/common/LoaderDotted";
import useAuth from "../hooks/useAuth";

/**
 * @param {Array} allowedRoles - e.g., ['admin'], ['teacher', 'admin'], ['student']
 */
export default function RoleBasedRoute({ children, allowedRoles = [] }) {
  const { user, isUserLoading } = useAuth();
  const location = useLocation();

  // 1. Wait for Auth state + Firestore Role to sync
  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoaderDotted />
      </div>
    );
  }

  // 2. Not logged in? Send to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // 3. Logged in but wrong role? Send to Unauthorized
  // This prevents students from peek-a-booing into the Admin panel
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" state={{ from: location.pathname }} replace />;
  }

  // 4. Authorized! Render the dashboard/page
  return children;
}