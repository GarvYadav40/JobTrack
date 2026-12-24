import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wraps private routes so only authenticated users can view them.
// Unauthenticated visitors are redirected to /login.
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Wait until AuthContext finishes reading localStorage
  if (loading) {
    return (
      <div className="full-page-loader" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Checking session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Pass the attempted route in state so Login can redirect back after sign-in
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;
