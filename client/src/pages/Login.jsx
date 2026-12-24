import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

function Login() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Check if the user arrived after registering or after a 401 session expiry
  const successMessage = location.state?.message || "";
  const searchParams = new URLSearchParams(location.search);
  const sessionExpired = searchParams.get("expired") === "true";

  // Redirect back to the page they tried to visit, or /dashboard by default
  const redirectPath = location.state?.from?.pathname || "/dashboard";

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      await login(trimmedEmail, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to sign in. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Branding Panel (desktop) */}
      <aside className="auth-brand-panel">
        <div className="auth-brand-header">
          <div className="brand-logo" aria-hidden="true">
            JT
          </div>
          <div>
            <p className="brand-name">JobTrack</p>
            <p className="brand-subtitle">Application Tracker</p>
          </div>
        </div>

        <div className="auth-brand-body">
          <h1 className="auth-hero-title">
            Stay organized from first application to final offer.
          </h1>
          <p className="auth-hero-text">
            Keep every job lead, interview round, prep note, and follow-up
            reminder in one focused workspace.
          </p>

          <ul className="auth-feature-list">
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              Track statuses from Saved to Offer with automatic history
            </li>
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              Manage interview rounds, modes, notes, and outcomes
            </li>
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              Sync jobs seamlessly with the JobTrack Chrome extension
            </li>
          </ul>
        </div>

        <p className="auth-brand-footer">Built for focused job searches.</p>
      </aside>

      {/* Right Form Panel */}
      <main className="auth-form-panel">
        <div className="auth-card">
          {/* Compact brand shown only on smaller screens */}
          <div className="auth-mobile-brand">
            <div className="brand-logo" aria-hidden="true">
              JT
            </div>
            <span className="auth-mobile-brand-name">JobTrack</span>
          </div>

          <div className="auth-card-header">
            <h2 className="auth-title">Sign in to your account</h2>
            <p className="auth-subtitle">
              Welcome back. Enter your details to access your dashboard.
            </p>
          </div>

          {successMessage && (
            <div className="alert alert-success" role="status">
              {successMessage}
            </div>
          )}

          {sessionExpired && !error && (
            <div className="alert alert-warning" role="status">
              Your session expired. Please sign in again to continue.
            </div>
          )}

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="password-field">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="form-input password-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="auth-switch-text">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="auth-link">
              Create one
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;
