import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../utils/formatters";

// Default zeroed stats shape matching GET /api/dashboard/stats
const INITIAL_STATS = {
  total: 0,
  saved: 0,
  applied: 0,
  online_assessment: 0,
  interviews: 0,
  offers: 0,
  rejected: 0,
};

// Converts PostgreSQL COUNT strings (e.g. "4") into safe numbers
function normalizeStats(rawStats = {}) {
  return {
    total: Number(rawStats.total) || 0,
    saved: Number(rawStats.saved) || 0,
    applied: Number(rawStats.applied) || 0,
    online_assessment: Number(rawStats.online_assessment) || 0,
    interviews: Number(rawStats.interviews) || 0,
    offers: Number(rawStats.offers) || 0,
    rejected: Number(rawStats.rejected) || 0,
  };
}

// Small inline icons for each stat card
const icons = {
  total: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  ),
  saved: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  ),
  applied: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4 20-7z" />
    </svg>
  ),
  oa: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m16 18 6-6-6-6" />
      <path d="m8 6-6 6 6 6" />
    </svg>
  ),
  interviews: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  offers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  ),
  rejected: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6M9 9l6 6" />
    </svg>
  ),
};

function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard stats and latest 5 applications in parallel
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, applicationsResponse] = await Promise.all([
        api.get("/dashboard/stats"),
        api.get("/applications", { params: { page: 1, limit: 5 } }),
      ]);

      setStats(normalizeStats(statsResponse.data?.stats));
      setRecentApplications(applicationsResponse.data?.applications || []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load dashboard data. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // First name for a friendly welcome header
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : "there";

  // Rows used to render the status distribution bars
  const statusBreakdown = [
    { key: "saved", label: "Saved", count: stats.saved, colorClass: "bar-saved" },
    { key: "applied", label: "Applied", count: stats.applied, colorClass: "bar-applied" },
    {
      key: "online_assessment",
      label: "Online Assessment",
      count: stats.online_assessment,
      colorClass: "bar-oa",
    },
    {
      key: "interviews",
      label: "Interview",
      count: stats.interviews,
      colorClass: "bar-interview",
    },
    { key: "offers", label: "Offer", count: stats.offers, colorClass: "bar-offer" },
    {
      key: "rejected",
      label: "Rejected",
      count: stats.rejected,
      colorClass: "bar-rejected",
    },
  ];

  // Derived strictly from the real counts returned by the backend
  const activeCount =
    stats.applied + stats.online_assessment + stats.interviews;

  return (
    <section className="page-container">
      {/* Welcome header */}
      <div className="page-header dashboard-header">
        <div>
          <h2 className="page-heading">Welcome back, {firstName}</h2>
          <p className="page-subheading">
            Here is a live snapshot of your job application pipeline.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="btn-icon">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>

          <Link to="/applications" className="btn btn-primary btn-link">
            <span>Manage Applications</span>
          </Link>
        </div>
      </div>

      {/* Error alert with retry button */}
      {error && (
        <div className="alert alert-error alert-with-action" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="alert-retry-btn"
            onClick={fetchDashboardData}
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading skeleton while initial request is in flight */}
      {loading && (
        <div className="dashboard-loading">
          <div className="stats-grid">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="stat-card stat-skeleton" aria-hidden="true">
                <div className="skeleton-line skeleton-short" />
                <div className="skeleton-line skeleton-value" />
              </div>
            ))}
          </div>

          <div className="dashboard-grid">
            <div className="card panel-card">
              <div className="skeleton-line skeleton-title" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
            </div>
            <div className="card panel-card">
              <div className="skeleton-line skeleton-title" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
            </div>
          </div>
        </div>
      )}

      {/* Real dashboard content */}
      {!loading && !error && (
        <>
          {/* Stat cards for all 7 metrics from GET /api/dashboard/stats */}
          <div className="stats-grid">
            <StatCard
              label="Total Applications"
              value={stats.total}
              accent="primary"
              icon={icons.total}
            />
            <StatCard
              label="Saved"
              value={stats.saved}
              accent="saved"
              icon={icons.saved}
            />
            <StatCard
              label="Applied"
              value={stats.applied}
              accent="applied"
              icon={icons.applied}
            />
            <StatCard
              label="Online Assessments"
              value={stats.online_assessment}
              accent="oa"
              icon={icons.oa}
            />
            <StatCard
              label="Interviews"
              value={stats.interviews}
              accent="interview"
              icon={icons.interviews}
            />
            <StatCard
              label="Offers"
              value={stats.offers}
              accent="offer"
              icon={icons.offers}
            />
            <StatCard
              label="Rejected"
              value={stats.rejected}
              accent="rejected"
              icon={icons.rejected}
            />
          </div>

          {/* Two-column row: Recent Applications + Status Distribution */}
          <div className="dashboard-grid">
            {/* Recent Applications */}
            <div className="card panel-card">
              <div className="panel-header">
                <div>
                  <h3 className="panel-title">Recent Applications</h3>
                  <p className="panel-subtitle">
                    Your 5 most recently added roles
                  </p>
                </div>
                <Link to="/applications" className="panel-link">
                  View all
                </Link>
              </div>

              {recentApplications.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">No applications yet</p>
                  <p className="empty-state-text">
                    Once you add an application or save a job with the Chrome
                    extension, it will appear here.
                  </p>
                  <Link to="/applications" className="btn btn-primary btn-link">
                    Go to Applications
                  </Link>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentApplications.map((app) => (
                        <tr key={app.id}>
                          <td className="cell-company">
                            <span className="company-cell-inner">
                              <span>{app.company}</span>
                              {app.job_url && (
                                <a
                                  href={app.job_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="external-link-icon"
                                  title="Open job posting"
                                  aria-label={`Open job posting for ${app.company} ${app.role}`}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                    <path d="M15 3h6v6" />
                                    <path d="M10 14 21 3" />
                                  </svg>
                                </a>
                              )}
                            </span>
                          </td>
                          <td className="cell-role">{app.role}</td>
                          <td>
                            <StatusBadge status={app.status} />
                          </td>
                          <td className="cell-date">
                            {formatDate(app.applied_at || app.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Status Distribution */}
            <div className="card panel-card">
              <div className="panel-header">
                <div>
                  <h3 className="panel-title">Status Distribution</h3>
                  <p className="panel-subtitle">
                    Breakdown across {stats.total}{" "}
                    {stats.total === 1 ? "application" : "applications"}
                  </p>
                </div>
              </div>

              {stats.total === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">Nothing to visualize yet</p>
                  <p className="empty-state-text">
                    Status percentages will appear automatically as you track
                    your applications.
                  </p>
                </div>
              ) : (
                <>
                  <div className="distribution-list">
                    {statusBreakdown.map((item) => {
                      const percentage = Math.round(
                        (item.count / stats.total) * 100
                      );

                      return (
                        <div key={item.key} className="distribution-item">
                          <div className="distribution-meta">
                            <span className="distribution-label">
                              {item.label}
                            </span>
                            <span className="distribution-values">
                              <strong>{item.count}</strong>{" "}
                              <span className="distribution-percent">
                                ({percentage}%)
                              </span>
                            </span>
                          </div>
                          <div
                            className="distribution-track"
                            role="progressbar"
                            aria-valuenow={percentage}
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-label={`${item.label}: ${percentage}%`}
                          >
                            <div
                              className={`distribution-fill ${item.colorClass}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="distribution-summary">
                    <div>
                      <p className="summary-label">Active Pipeline</p>
                      <p className="summary-hint">
                        Applied, OA &amp; Interview
                      </p>
                    </div>
                    <span className="summary-value">{activeCount}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default Dashboard;
