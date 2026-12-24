import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import { formatDateTime } from "../utils/formatters";

function Notes() {
  const [applications, setApplications] = useState([]);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [notes, setNotes] = useState([]);

  const [appsLoading, setAppsLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Add note form state
  const [newNoteContent, setNewNoteContent] = useState("");
  const [addingNote, setAddingNote] = useState(false);

  // Inline edit note state
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingContent, setEditingContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [deletingNote, setDeletingNote] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const selectedApplication =
    applications.find((app) => app.id === selectedAppId) || null;

  // Fetch applications first because notes are scoped per application in the backend
  const fetchApplications = useCallback(async () => {
    try {
      setAppsLoading(true);
      setError("");

      const response = await api.get("/applications", {
        params: { page: 1, limit: 100 },
      });
      const fetchedApps = response.data?.applications || [];
      setApplications(fetchedApps);

      setSelectedAppId((currentId) => {
        if (currentId && fetchedApps.some((app) => app.id === currentId)) {
          return currentId;
        }
        return fetchedApps[0]?.id || "";
      });
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load applications. Please try again.")
      );
    } finally {
      setAppsLoading(false);
    }
  }, []);

  // Fetch notes whenever the selected application changes
  const fetchNotes = useCallback(async (applicationId) => {
    if (!applicationId) {
      setNotes([]);
      return;
    }

    try {
      setNotesLoading(true);
      setError("");

      const response = await api.get(`/applications/${applicationId}/notes`);
      setNotes(response.data?.notes || []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load notes. Please try again."));
    } finally {
      setNotesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    setEditingNoteId(null);
    setEditingContent("");
    setNewNoteContent("");
    setFormError("");
    fetchNotes(selectedAppId);
  }, [selectedAppId, fetchNotes]);

  // POST /api/applications/:id/notes
  const handleAddNote = async (event) => {
    event.preventDefault();
    if (!selectedAppId) return;

    const trimmedContent = newNoteContent.trim();
    if (!trimmedContent) {
      setFormError("Please enter some text before adding a note.");
      return;
    }

    try {
      setAddingNote(true);
      setError("");
      setFormError("");
      setSuccessMessage("");

      await api.post(`/applications/${selectedAppId}/notes`, {
        content: trimmedContent,
      });

      setNewNoteContent("");
      setSuccessMessage("Note added successfully.");
      await fetchNotes(selectedAppId);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to add note. Please try again."));
    } finally {
      setAddingNote(false);
    }
  };

  // Start editing a note inline
  const handleStartEdit = (note) => {
    setEditingNoteId(note.id);
    setEditingContent(note.content);
    setError("");
    setFormError("");
    setSuccessMessage("");
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setEditingContent("");
  };

  // PATCH /api/applications/:id/notes/:noteId
  const handleSaveEdit = async (noteId) => {
    const trimmedContent = editingContent.trim();
    if (!trimmedContent) {
      setFormError("Note content cannot be empty.");
      return;
    }

    try {
      setSavingEdit(true);
      setError("");
      setFormError("");
      setSuccessMessage("");

      await api.patch(`/applications/${selectedAppId}/notes/${noteId}`, {
        content: trimmedContent,
      });

      setEditingNoteId(null);
      setEditingContent("");
      setSuccessMessage("Note updated successfully.");
      await fetchNotes(selectedAppId);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update note. Please try again.")
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // DELETE /api/applications/:id/notes/:noteId
  const handleConfirmDelete = async () => {
    if (!deletingNote || !selectedAppId) return;

    try {
      setDeleting(true);
      setDeleteError("");
      setSuccessMessage("");

      await api.delete(
        `/applications/${selectedAppId}/notes/${deletingNote.id}`
      );

      setDeletingNote(null);
      setSuccessMessage("Note deleted successfully.");
      await fetchNotes(selectedAppId);
    } catch (err) {
      setDeleteError(
        getErrorMessage(err, "Unable to delete note. Please try again.")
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
          <h2 className="page-heading">Notes</h2>
          <p className="page-subheading">
            Select an application to view, add, edit, and organize its notes.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              fetchApplications();
              if (selectedAppId) fetchNotes(selectedAppId);
            }}
            disabled={appsLoading || notesLoading}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="btn-icon">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            <span>
              {appsLoading || notesLoading ? "Refreshing..." : "Refresh"}
            </span>
          </button>
        </div>
      </div>

      {/* Alerts */}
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

      {formError && (
        <div className="alert alert-warning alert-with-action" role="alert">
          <span>{formError}</span>
          <button
            type="button"
            className="alert-dismiss-btn"
            onClick={() => setFormError("")}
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
            onClick={() => {
              if (selectedAppId) fetchNotes(selectedAppId);
              else fetchApplications();
            }}
          >
            Retry
          </button>
        </div>
      )}

      {appsLoading ? (
        <div className="card panel-card">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
        </div>
      ) : applications.length === 0 ? (
        <div className="card empty-state empty-state-lg">
          <p className="empty-state-title">No applications yet</p>
          <p className="empty-state-text">
            Notes are linked to individual applications. Add your first
            application to start taking notes.
          </p>
          <Link to="/applications" className="btn btn-primary btn-link">
            Go to Applications
          </Link>
        </div>
      ) : (
        <div className="notes-layout">
          {/* Desktop Application Selector Sidebar */}
          <aside className="card notes-app-list-card">
            <div className="notes-list-header">
              <h3 className="panel-title">Applications</h3>
              <span className="notes-count-pill">{applications.length}</span>
            </div>

            {/* Compact dropdown shown on smaller mobile screens */}
            <div className="notes-mobile-select">
              <label htmlFor="notes-app-select" className="filter-label">
                Select application
              </label>
              <select
                id="notes-app-select"
                className="form-input form-select"
                value={selectedAppId}
                onChange={(e) => {
                  setSuccessMessage("");
                  setSelectedAppId(e.target.value);
                }}
              >
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.company} — {app.role}
                  </option>
                ))}
              </select>
            </div>

            {/* Clickable list shown on desktop/tablet */}
            <ul className="notes-app-list">
              {applications.map((app) => {
                const isSelected = app.id === selectedAppId;
                return (
                  <li key={app.id}>
                    <button
                      type="button"
                      className={`notes-app-item ${
                        isSelected ? "notes-app-item-active" : ""
                      }`}
                      onClick={() => {
                        setSuccessMessage("");
                        setSelectedAppId(app.id);
                      }}
                    >
                      <span className="notes-app-company">{app.company}</span>
                      <span className="notes-app-role">{app.role}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Notes Content Panel */}
          <div className="card panel-card notes-panel">
            {selectedApplication && (
              <div className="notes-panel-header">
                <div>
                  <h3 className="panel-title">{selectedApplication.company}</h3>
                  <p className="panel-subtitle">{selectedApplication.role}</p>
                </div>
                <StatusBadge status={selectedApplication.status} />
              </div>
            )}

            {/* Add Note Form */}
            <form className="note-add-form" onSubmit={handleAddNote}>
              <label htmlFor="new-note-input" className="form-label">
                Add a note
              </label>
              <textarea
                id="new-note-input"
                className="form-input form-textarea"
                rows="3"
                placeholder="Write recruiter feedback, prep topics, referral details, or follow-up notes..."
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                disabled={addingNote}
              />
              <div className="note-add-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={addingNote}
                >
                  {addingNote ? "Adding..." : "Add Note"}
                </button>
              </div>
            </form>

            {/* Notes List */}
            <div className="notes-feed">
              {notesLoading ? (
                <>
                  <div className="skeleton-line" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line" />
                </>
              ) : notes.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">No notes for this role yet</p>
                  <p className="empty-state-text">
                    Add your first note above to remember important details for{" "}
                    {selectedApplication?.company}.
                  </p>
                </div>
              ) : (
                notes.map((note) => {
                  const isEditingThis = editingNoteId === note.id;
                  const wasUpdated =
                    note.updated_at && note.updated_at !== note.created_at;

                  return (
                    <article key={note.id} className="note-item">
                      {isEditingThis ? (
                        <div className="note-edit-box">
                          <textarea
                            className="form-input form-textarea"
                            rows="3"
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            disabled={savingEdit}
                            autoFocus
                          />
                          <div className="note-edit-actions">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={handleCancelEdit}
                              disabled={savingEdit}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleSaveEdit(note.id)}
                              disabled={savingEdit}
                            >
                              {savingEdit ? "Saving..." : "Save Note"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="note-content">{note.content}</p>
                          <div className="note-footer">
                            <span className="note-timestamp">
                              {wasUpdated
                                ? `Updated ${formatDateTime(note.updated_at)}`
                                : `Added ${formatDateTime(note.created_at)}`}
                            </span>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="action-btn action-btn-edit"
                                onClick={() => handleStartEdit(note)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="action-btn action-btn-delete"
                                onClick={() => {
                                  setDeleteError("");
                                  setDeletingNote(note);
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingNote)}
        title="Delete note?"
        message="Are you sure you want to delete this note? This action cannot be undone."
        confirmLabel="Delete Note"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeletingNote(null);
          setDeleteError("");
        }}
        loading={deleting}
        error={deleteError}
      />
    </section>
  );
}

export default Notes;
