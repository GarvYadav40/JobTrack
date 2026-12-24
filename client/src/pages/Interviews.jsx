import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import InterviewModal from "../components/InterviewModal";
import ConfirmModal from "../components/ConfirmModal";
import { formatDateTime } from "../utils/formatters";

// Maps interview results to existing StatusBadge pill classes
const RESULT_CLASS_MAP = {
  scheduled: "status-applied",
  passed: "status-offer",
  failed: "status-rejected",
};

function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Schedule / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  // Delete confirmation modal state
  const [deletingInterview, setDeletingInterview] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Fetch all interviews and up to 100 applications (for the schedule dropdown)
  const fetchInterviewsData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [interviewsRes, applicationsRes] = await Promise.all([
        api.get("/interviews"),
        api.get("/applications", { params: { page: 1, limit: 100 } }),
      ]);

      setInterviews(interviewsRes.data?.interviews || []);
      setApplications(applicationsRes.data?.applications || []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load interviews. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInterviewsData();
  }, [fetchInterviewsData]);

  const handleOpenScheduleModal = () => {
    setEditingInterview(null);
    setModalError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (interview) => {
    setEditingInterview(interview);
    setModalError("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingInterview(null);
    setModalError("");
  };

  const handleSaveInterview = async (payload) => {
    try {
      setSaving(true);
      setModalError("");
      setSuccessMessage("");

      if (editingInterview) {
        await api.patch(`/interviews/${editingInterview.id}`, payload);
        setSuccessMessage(`Updated "${payload.round}" successfully.`);
      } else {
        await api.post("/interviews", payload);
        setSuccessMessage(`Scheduled "${payload.round}" successfully.`);
      }

      handleCloseModal();
      await fetchInterviewsData();
    } catch (err) {
      setModalError(
        getErrorMessage(err, "Unable to save interview. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingInterview) return;

    try {
      setDeleting(true);
      setDeleteError("");
      setSuccessMessage("");

      const label = `${deletingInterview.round} (${deletingInterview.company})`;
      await api.delete(`/interviews/${deletingInterview.id}`);

      setDeletingInterview(null);
      setSuccessMessage(`Deleted interview "${label}".`);
      await fetchInterviewsData();
    } catch (err) {
      setDeleteError(
        getErrorMessage(err, "Unable to delete interview. Please try again.")
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="page-container">
      {/* Page Header */}
      <div className="page-header dashboard-header">
        <div>
          <h2 className="page-heading">Interviews</h2>
          <p className="page-subheading">
            {interviews.length}{" "}
            {interviews.length === 1 ? "interview" : "interviews"} tracked
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchInterviewsData}
            disabled={loading}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="btn-icon">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleOpenScheduleModal}
            disabled={loading || applications.length === 0}
            title={
              applications.length === 0
                ? "Add an application first before scheduling an interview"
                : undefined
            }
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="btn-icon">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Schedule Interview</span>
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {successMessage && (
        <div className="alert alert-success alert-with-action" role="status">
          <span>{successMessage}</span>
          <button
            type="button"
            className="alert-dismiss-btn"
            onClick={() => setSuccessMessage("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-error alert-with-action" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="alert-retry-btn"
            onClick={fetchInterviewsData}
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="card table-card">
        {loading ? (
          <div className="panel-card">
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </div>
        ) : applications.length === 0 ? (
          <div className="empty-state empty-state-lg">
            <p className="empty-state-title">Add an application first</p>
            <p className="empty-state-text">
              Every interview must be linked to an existing job application.
            </p>
            <Link to="/applications" className="btn btn-primary btn-link">
              Go to Applications
            </Link>
          </div>
        ) : interviews.length === 0 ? (
          <div className="empty-state empty-state-lg">
            <p className="empty-state-title">No interviews scheduled yet</p>
            <p className="empty-state-text">
              Schedule your upcoming rounds to keep track of dates, modes, prep
              notes, and results.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleOpenScheduleModal}
            >
              Schedule First Interview
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table applications-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Round</th>
                  <th>Scheduled</th>
                  <th>Mode</th>
                  <th>Notes</th>
                  <th>Result</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {interviews.map((interview) => {
                  const resultText = interview.result || "Scheduled";
                  const resultClass =
                    RESULT_CLASS_MAP[resultText.toLowerCase()] || "status-saved";

                  return (
                    <tr key={interview.id}>
                      <td className="cell-company">{interview.company}</td>
                      <td className="cell-role">{interview.role}</td>
                      <td className="cell-strong">{interview.round}</td>
                      <td className="cell-date">
                        {formatDateTime(interview.scheduled_at, "Not scheduled")}
                      </td>
                      <td>
                        {interview.mode ? (
                          <span className="mode-pill">{interview.mode}</span>
                        ) : (
                          <span className="muted-dash">—</span>
                        )}
                      </td>
                      <td className="cell-notes">
                        {interview.notes ? (
                          <span title={interview.notes}>{interview.notes}</span>
                        ) : (
                          <span className="muted-dash">—</span>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${resultClass}`}>
                          {resultText}
                        </span>
                      </td>
                      <td className="cell-actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="action-btn action-btn-edit"
                            onClick={() => handleOpenEditModal(interview)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="action-btn action-btn-delete"
                            onClick={() => {
                              setDeleteError("");
                              setDeletingInterview(interview);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Schedule / Edit Modal */}
      <InterviewModal
        isOpen={isModalOpen}
        initialData={editingInterview}
        applications={applications}
        onClose={handleCloseModal}
        onSubmit={handleSaveInterview}
        submitting={saving}
        serverError={modalError}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingInterview)}
        title="Delete interview?"
        message={
          deletingInterview
            ? `Are you sure you want to delete the "${deletingInterview.round}" interview for ${deletingInterview.company} — ${deletingInterview.role}?`
            : ""
        }
        confirmLabel="Delete Interview"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeletingInterview(null);
          setDeleteError("");
        }}
        loading={deleting}
        error={deleteError}
      />
    </section>
  );
}

export default Interviews;
