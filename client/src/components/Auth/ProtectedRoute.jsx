import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute — wraps any route that requires authentication.
 *
 * Behaviour:
 *   - While checking token on first load → shows a spinner
 *   - If user is authenticated          → renders children
 *   - If user is NOT authenticated      → redirects to /login
 *                                          and saves the intended URL
 *                                          so we can redirect back after login
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-4 border-brand-400 border-t-transparent
                          rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Save the page they were trying to visit so we can redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}