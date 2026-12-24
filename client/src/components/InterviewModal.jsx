import { useState, useEffect } from "react";

const RESULT_OPTIONS = ["Scheduled", "Passed", "Failed"];

// Converts an ISO timestamp from the backend to "YYYY-MM-DDTHH:mm" for <input type="datetime-local">
function toDateTimeLocalValue(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (num) => String(num).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Reusable modal for scheduling a new interview or editing an existing one
function InterviewModal({
  isOpen,
  initialData,
  applications,
  onClose,
  onSubmit,
  submitting,
  serverError,
}) {
  const isEditing = Boolean(initialData);

  const [applicationId, setApplicationId] = useState("");
  const [round, setRound] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [mode, setMode] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState("Scheduled");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setApplicationId(initialData.application_id || "");
      setRound(initialData.round || "");
      setScheduledAt(toDateTimeLocalValue(initialData.scheduled_at));
      setMode(initialData.mode || "");
      setNotes(initialData.notes || "");
      setResult(initialData.result || "Scheduled");
    } else {
      setApplicationId(applications[0]?.id || "");
      setRound("");
      setScheduledAt("");
      setMode("");
      setNotes("");
      setResult("Scheduled");
    }
    setFormError("");
  }, [isOpen, initialData, applications]);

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

    const trimmedRound = round.trim();
    const trimmedMode = mode.trim();

    if (!isEditing && !applicationId) {
      setFormError("Please select an application.");
      return;
    }

    if (!trimmedRound) {
      setFormError("Interview round is required.");
      return;
    }

    // Backend rejects empty string for `mode`, so send `null` when left blank
    const payload = {
      round: trimmedRound,
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      mode: trimmedMode || null,
      notes: notes.trim(),
    };

    if (isEditing) {
      payload.result = result;
    } else {
      payload.application_id = applicationId;
      payload.notes = notes.trim() || null;
    }

    onSubmit(payload);
  };

  const displayError = formError || serverError;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="interview-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="interview-modal-title" className="modal-title">
              {isEditing ? "Edit Interview" : "Schedule Interview"}
            </h3>
            <p className="modal-subtitle">
              {isEditing
                ? `${initialData.company} — ${initialData.role}`
                : "Link a new interview round to one of your applications."}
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
          {/* Application selector is only editable when creating a new interview */}
          {!isEditing && (
            <div className="form-group">
              <label htmlFor="interview-application" className="form-label">
                Application <span className="required-mark">*</span>
              </label>
              <select
                id="interview-application"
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
          )}

          <div className="form-group">
            <label htmlFor="interview-round" className="form-label">
              Interview Round <span className="required-mark">*</span>
            </label>
            <input
              id="interview-round"
              type="text"
              className="form-input"
              placeholder="e.g. Technical Round 1, HR Call"
              value={round}
              onChange={(e) => setRound(e.target.value)}
              disabled={submitting}
              required
              autoFocus
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="interview-date" className="form-label">
                Date &amp; Time <span className="optional-label">(optional)</span>
              </label>
              <input
                id="interview-date"
                type="datetime-local"
                className="form-input"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="interview-mode" className="form-label">
                Mode <span className="optional-label">(optional)</span>
              </label>
              <input
                id="interview-mode"
                type="text"
                className="form-input"
                placeholder="e.g. Online, Phone, Onsite"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          {isEditing && (
            <div className="form-group">
              <label htmlFor="interview-result" className="form-label">
                Result
              </label>
              <select
                id="interview-result"
                className="form-input form-select"
                value={result}
                onChange={(e) => setResult(e.target.value)}
                disabled={submitting}
              >
                {RESULT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="interview-notes" className="form-label">
              Notes <span className="optional-label">(optional)</span>
            </label>
            <textarea
              id="interview-notes"
              className="form-input form-textarea"
              rows="3"
              placeholder="Topics to prepare, interviewer name, meeting link..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={submitting}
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
              {submitting
                ? isEditing
                  ? "Saving..."
                  : "Scheduling..."
                : isEditing
                ? "Save Changes"
                : "Schedule Interview"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default InterviewModal;
