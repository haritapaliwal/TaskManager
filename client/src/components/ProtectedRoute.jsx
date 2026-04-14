import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute — wraps routes that require authentication.
 * If `adminOnly` is true, also checks that the user has admin role.
 *
 * Usage:
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/dashboard" element={<Dashboard />} />
 *   </Route>
 *
 *   <Route element={<ProtectedRoute adminOnly />}>
 *     <Route path="/admin" element={<Admin />} />
 *   </Route>
 */
const ProtectedRoute = ({ adminOnly = false }) => {
  const { user, loading } = useAuth();

  // Show nothing while we're rehydrating auth state from localStorage
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Render nested child routes
  return <Outlet />;
};

export default ProtectedRoute;
