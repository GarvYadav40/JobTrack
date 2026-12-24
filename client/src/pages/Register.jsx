import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

function Register() {
  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      await register(trimmedName, trimmedEmail, password);

      // The register endpoint does not issue a JWT, so send the user to login
      navigate("/login", {
        replace: true,
        state: {
          message: "Account created successfully! Please sign in.",
        },
      });
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to create your account. Please try again.")
      );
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
            Build momentum in your internship &amp; job search.
          </h1>
          <p className="auth-hero-text">
            Create your free JobTrack workspace to organize applications, track
            online assessments, prepare for interviews, and never miss a
            follow-up.
          </p>

          <ul className="auth-feature-list">
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              Private account with encrypted passwords and JWT security
            </li>
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              Live dashboard statistics across all 6 application stages
            </li>
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              Works alongside the JobTrack Manifest V3 Chrome extension
            </li>
          </ul>
        </div>

        <p className="auth-brand-footer">Your data stays private to your account.</p>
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
            <h2 className="auth-title">Create your account</h2>
            <p className="auth-subtitle">
              Start tracking your applications in less than a minute.
            </p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="register-name" className="form-label">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                className="form-input"
                placeholder="Garv Yadav"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-email" className="form-label">
                Email address
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <div className="password-field">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  className="form-input password-input"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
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

            <div className="form-group">
              <label htmlFor="register-confirm-password" className="form-label">
                Confirm password
              </label>
              <input
                id="register-confirm-password"
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                disabled={submitting}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?{" "}
            <Link to="/login" className="auth-link">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Register;
