import { useState, useEffect } from "react";

// Modal form for creating a new reminder (POST /api/reminders)
function ReminderModal({
  isOpen,
  applications,
  onClose,
  onSubmit,
  submitting,
  serverError,
}) {
  const [applicationId, setApplicationId] = useState("");
  const [message, setMessage] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setApplicationId(applications[0]?.id || "");
    setMessage("");
    setReminderAt("");
    setFormError("");
  }, [isOpen, applications]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    const trimmedMessage = message.trim();

    if (!applicationId) {
      setFormError("Please select an application.");
      return;
    }

    if (!trimmedMessage) {
      setFormError("Reminder message is required.");
      return;
    }

    if (!reminderAt) {
      setFormError("Please choose a date and time for the reminder.");
      return;
    }

    const parsedDate = new Date(reminderAt);
    if (Number.isNaN(parsedDate.getTime())) {
      setFormError("Please enter a valid reminder date and time.");
      return;
    }

    onSubmit({
      application_id: applicationId,
      message: trimmedMessage,
      reminder_at: parsedDate.toISOString(),
    });
  };

  const displayError = formError || serverError;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="reminder-modal-title" className="modal-title">
              Add Reminder
            </h3>
            <p className="modal-subtitle">
              Set a follow-up or deadline linked to one of your applications.
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {displayError && (
          <div className="alert alert-error" role="alert">
            {displayError}
          </div>
        )}

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="reminder-application" className="form-label">
              Application <span className="required-mark">*</span>
            </label>
            <select
              id="reminder-application"
              className="form-input form-select"
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value)}
              disabled={submitting}
              required
            >
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.company} — {app.role}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reminder-message" className="form-label">
              Reminder Message <span className="required-mark">*</span>
            </label>
            <textarea
              id="reminder-message"
              className="form-input form-textarea"
              rows="3"
              placeholder="e.g. Follow up with recruiter about next round"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={submitting}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="reminder-date" className="form-label">
              Remind At <span className="required-mark">*</span>
            </label>
            <input
              id="reminder-date"
              type="datetime-local"
              className="form-input"
              value={reminderAt}
              onChange={(e) => setReminderAt(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Reminder"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReminderModal;
