import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import ReminderModal from "../components/ReminderModal";
import ConfirmModal from "../components/ConfirmModal";
import { formatDateTime } from "../utils/formatters";

function isOverdue(reminder) {
  if (reminder.is_completed || !reminder.reminder_at) return false;
  return new Date(reminder.reminder_at).getTime() < Date.now();
}

function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("all"); // "all" | "pending" | "completed"

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  // Create modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState("");

  // Delete confirmation modal state
  const [deletingReminder, setDeletingReminder] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchRemindersData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [remindersRes, applicationsRes] = await Promise.all([
        api.get("/reminders"),
        api.get("/applications", { params: { page: 1, limit: 100 } }),
      ]);

      setReminders(remindersRes.data?.reminders || []);
      setApplications(applicationsRes.data?.applications || []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load reminders. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRemindersData();
  }, [fetchRemindersData]);

  // POST /api/reminders
  const handleCreateReminder = async (payload) => {
    try {
      setCreating(true);
      setModalError("");
      setSuccessMessage("");

      await api.post("/reminders", payload);
      setIsModalOpen(false);
      setSuccessMessage("Reminder created successfully.");
      await fetchRemindersData();
    } catch (err) {
      setModalError(
        getErrorMessage(err, "Unable to create reminder. Please try again.")
      );
    } finally {
      setCreating(false);
    }
  };

  // PATCH /api/reminders/:id — backend supports toggling `is_completed` only
  const handleToggleCompleted = async (reminder) => {
    const nextValue = !reminder.is_completed;

    try {
      setTogglingId(reminder.id);
      setError("");
      setSuccessMessage("");

      await api.patch(`/reminders/${reminder.id}`, {
        is_completed: nextValue,
      });

      setSuccessMessage(
        nextValue
          ? "Reminder marked as completed."
          : "Reminder moved back to pending."
      );
      await fetchRemindersData();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update reminder. Please try again.")
      );
    } finally {
      setTogglingId(null);
    }
  };

  // DELETE /api/reminders/:id
  const handleConfirmDelete = async () => {
    if (!deletingReminder) return;

    try {
      setDeleting(true);
      setDeleteError("");
      setSuccessMessage("");

      await api.delete(`/reminders/${deletingReminder.id}`);
      setDeletingReminder(null);
      setSuccessMessage("Reminder deleted successfully.");
      await fetchRemindersData();
    } catch (err) {
      setDeleteError(
        getErrorMessage(err, "Unable to delete reminder. Please try again.")
      );
    } finally {
      setDeleting(false);
    }
  };

  const pendingCount = reminders.filter((r) => !r.is_completed).length;
  const completedCount = reminders.filter((r) => r.is_completed).length;

  const visibleReminders = reminders.filter((reminder) => {
    if (filter === "pending") return !reminder.is_completed;
    if (filter === "completed") return reminder.is_completed;
    return true;
  });

  return (
    <section className="page-container">
      {/* Page Header */}
      <div className="page-header dashboard-header">
        <div>
          <h2 className="page-heading">Reminders</h2>
          <p className="page-subheading">
            {pendingCount} pending &middot; {completedCount} completed
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchRemindersData}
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
            onClick={() => {
              setModalError("");
              setIsModalOpen(true);
            }}
            disabled={loading || applications.length === 0}
            title={
              applications.length === 0
                ? "Add an application first before creating a reminder"
                : undefined
            }
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="btn-icon">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Add Reminder</span>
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
            onClick={fetchRemindersData}
          >
            Retry
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      {!loading && reminders.length > 0 && (
        <div className="filter-tabs" role="tablist" aria-label="Filter reminders">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={`filter-tab ${filter === "all" ? "filter-tab-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All ({reminders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "pending"}
            className={`filter-tab ${
              filter === "pending" ? "filter-tab-active" : ""
            }`}
            onClick={() => setFilter("pending")}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "completed"}
            className={`filter-tab ${
              filter === "completed" ? "filter-tab-active" : ""
            }`}
            onClick={() => setFilter("completed")}
          >
            Completed ({completedCount})
          </button>
        </div>
      )}

      {/* Reminders List */}
      <div className="card panel-card">
        {loading ? (
          <>
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </>
        ) : applications.length === 0 ? (
          <div className="empty-state empty-state-lg">
            <p className="empty-state-title">Add an application first</p>
            <p className="empty-state-text">
              Every reminder must be linked to an existing job application.
            </p>
            <Link to="/applications" className="btn btn-primary btn-link">
              Go to Applications
            </Link>
          </div>
        ) : reminders.length === 0 ? (
          <div className="empty-state empty-state-lg">
            <p className="empty-state-title">No reminders yet</p>
            <p className="empty-state-text">
              Create reminders for follow-ups, assessment deadlines, and
              referral check-ins.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setModalError("");
                setIsModalOpen(true);
              }}
            >
              Create First Reminder
            </button>
          </div>
        ) : visibleReminders.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">No {filter} reminders</p>
            <p className="empty-state-text">
              Switch tabs to view your other reminders.
            </p>
          </div>
        ) : (
          <div className="reminders-list">
            {visibleReminders.map((reminder) => {
              const overdue = isOverdue(reminder);
              const isBusy = togglingId === reminder.id;

              return (
                <article
                  key={reminder.id}
                  className={`reminder-item ${
                    reminder.is_completed
                      ? "reminder-item-completed"
                      : overdue
                      ? "reminder-item-overdue"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    className={`reminder-checkbox ${
                      reminder.is_completed ? "reminder-checkbox-checked" : ""
                    }`}
                    onClick={() => handleToggleCompleted(reminder)}
                    disabled={isBusy}
                    aria-label={
                      reminder.is_completed
                        ? "Mark reminder as pending"
                        : "Mark reminder as completed"
                    }
                  >
                    {reminder.is_completed && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>

                  <div className="reminder-body">
                    <p
                      className={`reminder-message ${
                        reminder.is_completed ? "reminder-message-done" : ""
                      }`}
                    >
                      {reminder.message}
                    </p>
                    <div className="reminder-meta">
                      <span className="reminder-app">
                        {reminder.company} — {reminder.role}
                      </span>
                      <span className="reminder-dot" aria-hidden="true">
                        &middot;
                      </span>
                      <span className="reminder-date">
                        {formatDateTime(reminder.reminder_at)}
                      </span>
                      {reminder.is_completed ? (
                        <span className="status-badge status-offer">
                          Completed
                        </span>
                      ) : overdue ? (
                        <span className="status-badge status-rejected">
                          Overdue
                        </span>
                      ) : (
                        <span className="status-badge status-interview">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="reminder-actions">
                    <button
                      type="button"
                      className="action-btn action-btn-edit"
                      onClick={() => handleToggleCompleted(reminder)}
                      disabled={isBusy}
                    >
                      {isBusy
                        ? "Saving..."
                        : reminder.is_completed
                        ? "Mark Pending"
                        : "Complete"}
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn-delete"
                      onClick={() => {
                        setDeleteError("");
                        setDeletingReminder(reminder);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Reminder Modal */}
      <ReminderModal
        isOpen={isModalOpen}
        applications={applications}
        onClose={() => {
          setIsModalOpen(false);
          setModalError("");
        }}
        onSubmit={handleCreateReminder}
        submitting={creating}
        serverError={modalError}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingReminder)}
        title="Delete reminder?"
        message={
          deletingReminder
            ? `Are you sure you want to delete the reminder "${deletingReminder.message}"?`
            : ""
        }
        confirmLabel="Delete Reminder"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeletingReminder(null);
          setDeleteError("");
        }}
        loading={deleting}
        error={deleteError}
      />
    </section>
  );
}

export default Reminders;
