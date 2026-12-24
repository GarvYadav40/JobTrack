import { useState, useEffect } from "react";

// All 6 valid application statuses accepted by the backend
const STATUS_OPTIONS = [
  "Saved",
  "Applied",
  "Online Assessment",
  "Interview",
  "Offer",
  "Rejected",
];

// Validates an optional URL so links start with http:// or https://
function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// Reusable modal form used for both creating and editing an application.
// If `initialData` is provided, the modal works in Edit mode; otherwise Add mode.
function ApplicationModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
  submitting,
  serverError,
}) {
  const isEditing = Boolean(initialData);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Applied");
  const [jobUrl, setJobUrl] = useState("");
  const [formError, setFormError] = useState("");

  // Populate or reset fields whenever the modal opens or target application changes
  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setCompany(initialData.company || "");
      setRole(initialData.role || "");
      setStatus(initialData.status || "Applied");
      setJobUrl(initialData.job_url || "");
    } else {
      setCompany("");
      setRole("");
      setStatus("Applied");
      setJobUrl("");
    }
    setFormError("");
  }, [isOpen, initialData]);

  // Allow closing the modal with the Escape key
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

    const trimmedCompany = company.trim();
    const trimmedRole = role.trim();
    const trimmedUrl = jobUrl.trim();

    if (!trimmedCompany) {
      setFormError("Company name is required.");
      return;
    }

    if (!trimmedRole) {
      setFormError("Role title is required.");
      return;
    }

    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      setFormError("Please enter a valid URL starting with http:// or https://.");
      return;
    }

    onSubmit({
      company: trimmedCompany,
      role: trimmedRole,
      status,
      job_url: isEditing ? trimmedUrl : trimmedUrl || undefined,
    });
  };

  const displayError = formError || serverError;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      {/* Stop click propagation so clicking inside the card does not close the modal */}
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="application-modal-title" className="modal-title">
              {isEditing ? "Edit Application" : "Add Application"}
            </h3>
            <p className="modal-subtitle">
              {isEditing
                ? "Update the details or current stage of this application."
                : "Track a new role in your JobTrack workspace."}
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
            <label htmlFor="app-company" className="form-label">
              Company <span className="required-mark">*</span>
            </label>
            <input
              id="app-company"
              type="text"
              className="form-input"
              placeholder="e.g. Google"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              disabled={submitting}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="app-role" className="form-label">
              Role <span className="required-mark">*</span>
            </label>
            <input
              id="app-role"
              type="text"
              className="form-input"
              placeholder="e.g. SDE Intern"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="app-status" className="form-label">
              Status
            </label>
            <select
              id="app-status"
              className="form-input form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={submitting}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="app-job-url" className="form-label">
              Job URL <span className="optional-label">(optional)</span>
            </label>
            <input
              id="app-job-url"
              type="url"
              className="form-input"
              placeholder="https://careers.example.com/job/123"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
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
                  : "Adding..."
                : isEditing
                ? "Save Changes"
                : "Add Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ApplicationModal;
