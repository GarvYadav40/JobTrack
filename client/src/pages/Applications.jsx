import { useState, useEffect, useCallback } from "react";
import api, { getErrorMessage } from "../services/api";
import StatusBadge from "../components/StatusBadge";
import ApplicationModal from "../components/ApplicationModal";
import ConfirmModal from "../components/ConfirmModal";
import { formatDate } from "../utils/formatters";

const STATUS_OPTIONS = [
  "Saved",
  "Applied",
  "Online Assessment",
  "Interview",
  "Offer",
  "Rejected",
];

const LIMIT_OPTIONS = [5, 10, 20];

function Applications() {
  // List & pagination state returned by GET /api/applications
  const [applications, setApplications] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  // Filter state: inputs hold what the user types; `appliedFilters` holds what is sent to the API
  const [statusFilter, setStatusFilter] = useState("");
  const [companyInput, setCompanyInput] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    company: "",
    role: "",
  });

  // Loading & feedback state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Add / Edit modal state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  // Delete confirmation modal state
  const [deletingApplication, setDeletingApplication] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const hasActiveFilters = Boolean(
    statusFilter || appliedFilters.company || appliedFilters.role
  );

  // Fetches applications from GET /api/applications with current filters and pagination
  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit };

      if (statusFilter) {
        params.status = statusFilter;
      }

      if (appliedFilters.company) {
        // Backend checks exact company name (case-insensitive)
        params.company = appliedFilters.company;
      }

      if (appliedFilters.role) {
        // Backend uses SQL LIKE for role, so %...% enables partial case-insensitive matching
        params.role = `%${appliedFilters.role}%`;
      }

      const response = await api.get("/applications", { params });
      const data = response.data;

      setApplications(data.applications || []);
      setTotal(Number(data.total) || 0);
      setTotalPages(Number(data.totalPages) || 0);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load applications. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, appliedFilters]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Apply company and role filters when the user clicks Search or presses Enter
  const handleFilterSubmit = (event) => {
    event.preventDefault();
    setSuccessMessage("");
    setPage(1);
    setAppliedFilters({
      company: companyInput.trim(),
      role: roleInput.trim(),
    });
  };

  // Update status filter immediately and return to page 1
  const handleStatusChange = (event) => {
    setSuccessMessage("");
    setStatusFilter(event.target.value);
    setPage(1);
  };

  // Reset all search & filter fields
  const handleClearFilters = () => {
    setStatusFilter("");
    setCompanyInput("");
    setRoleInput("");
    setAppliedFilters({ company: "", role: "" });
    setPage(1);
    setSuccessMessage("");
  };

  // Open modal in Add mode
  const handleOpenAddModal = () => {
    setEditingApplication(null);
    setModalError("");
    setIsFormModalOpen(true);
  };

  // Open modal in Edit mode pre-filled with the selected row
  const handleOpenEditModal = (application) => {
    setEditingApplication(application);
    setModalError("");
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingApplication(null);
    setModalError("");
  };

  // Handles both POST /api/applications (create) and PATCH /api/applications/:id (edit)
  const handleSaveApplication = async (formData) => {
    try {
      setSaving(true);
      setModalError("");
      setSuccessMessage("");

      if (editingApplication) {
        await api.patch(`/applications/${editingApplication.id}`, formData);
        setSuccessMessage(
          `Updated ${formData.company} — ${formData.role} successfully.`
        );
        handleCloseFormModal();
        await fetchApplications();
      } else {
        await api.post("/applications", formData);
        setSuccessMessage(
          `Added ${formData.company} — ${formData.role} successfully.`
        );
        handleCloseFormModal();

        // Jump to page 1 so the newly created item (newest first) is visible
        if (page !== 1) {
          setPage(1);
        } else {
          await fetchApplications();
        }
      }
    } catch (err) {
      setModalError(
        getErrorMessage(err, "Unable to save application. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete confirmation handlers
  const handleOpenDeleteModal = (application) => {
    setDeletingApplication(application);
    setDeleteError("");
  };

  const handleCancelDelete = () => {
    setDeletingApplication(null);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!deletingApplication) return;

    try {
      setDeleting(true);
      setDeleteError("");
      setSuccessMessage("");

      const deletedLabel = `${deletingApplication.company} — ${deletingApplication.role}`;
      await api.delete(`/applications/${deletingApplication.id}`);

      setDeletingApplication(null);
      setSuccessMessage(`Deleted ${deletedLabel} successfully.`);

      // If we just deleted the only item on a page > 1, move back one page
      if (applications.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchApplications();
      }
    } catch (err) {
      setDeleteError(
        getErrorMessage(err, "Unable to delete application. Please try again.")
      );
    } finally {
      setDeleting(false);
    }
  };

  // Calculate visible item range for the pagination summary
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <section className="page-container">
      {/* Page Header */}
      <div className="page-header dashboard-header">
        <div>
          <h2 className="page-heading">Applications</h2>
          <p className="page-subheading">
            {total} {total === 1 ? "application" : "applications"}
            {hasActiveFilters ? " matching your filters" : " tracked in total"}
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchApplications}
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
            onClick={handleOpenAddModal}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="btn-icon">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Add Application</span>
          </button>
        </div>
      </div>

      {/* Feedback alerts */}
      {successMessage && (
        <div className="alert alert-success alert-with-action" role="status">
          <span>{successMessage}</span>
          <button
            type="button"
            className="alert-dismiss-btn"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss message"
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
            onClick={fetchApplications}
          >
            Retry
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <form className="card filter-toolbar" onSubmit={handleFilterSubmit}>
        <div className="filter-group filter-group-status">
          <label htmlFor="filter-status" className="filter-label">
            Status
          </label>
          <select
            id="filter-status"
            className="form-input form-select"
            value={statusFilter}
            onChange={handleStatusChange}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-company" className="filter-label">
            Company (exact match)
          </label>
          <input
            id="filter-company"
            type="text"
            className="form-input"
            placeholder="e.g. Google"
            value={companyInput}
            onChange={(e) => setCompanyInput(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="filter-role" className="filter-label">
            Role
          </label>
          <input
            id="filter-role"
            type="text"
            className="form-input"
            placeholder="e.g. Intern, Backend"
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value)}
          />
        </div>

        <div className="filter-actions">
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {(hasActiveFilters || companyInput || roleInput) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearFilters}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {/* Applications Table Card */}
      <div className="card table-card">
        {loading ? (
          <div className="panel-card">
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </div>
        ) : applications.length === 0 ? (
          <div className="empty-state empty-state-lg">
            <p className="empty-state-title">
              {hasActiveFilters
                ? "No matching applications found"
                : "No applications yet"}
            </p>
            <p className="empty-state-text">
              {hasActiveFilters
                ? "Try adjusting your status filter, entering the exact company name, or clearing your filters."
                : "Start tracking your job search by adding your first application."}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleOpenAddModal}
              >
                Add First Application
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="data-table applications-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Job URL</th>
                    <th>Date</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="cell-company">{app.company}</td>
                      <td className="cell-role">{app.role}</td>
                      <td>
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="cell-url">
                        {app.job_url ? (
                          <a
                            href={app.job_url}
                            target="_blank"
                            rel="noreferrer"
                            className="job-url-link"
                          >
                            <span>View link</span>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                              <path d="M15 3h6v6" />
                              <path d="M10 14 21 3" />
                            </svg>
                          </a>
                        ) : (
                          <span className="muted-dash">—</span>
                        )}
                      </td>
                      <td className="cell-date">
                        {formatDate(app.applied_at || app.created_at)}
                      </td>
                      <td className="cell-actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="action-btn action-btn-edit"
                            onClick={() => handleOpenEditModal(app)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="action-btn action-btn-delete"
                            onClick={() => handleOpenDeleteModal(app)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="pagination-bar">
              <div className="pagination-info">
                <span>
                  Showing <strong>{startItem}</strong>–<strong>{endItem}</strong>{" "}
                  of <strong>{total}</strong>
                </span>

                <label className="limit-control">
                  <span>Rows:</span>
                  <select
                    className="limit-select"
                    value={limit}
                    onChange={(e) => {
                      setLimit(Number(e.target.value));
                      setPage(1);
                    }}
                  >
                    {LIMIT_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page <= 1}
                >
                  Previous
                </button>
                <span className="page-indicator">
                  Page <strong>{page}</strong> of{" "}
                  <strong>{Math.max(1, totalPages)}</strong>
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage((prev) => prev + 1)}
                  disabled={page >= totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Application Modal */}
      <ApplicationModal
        isOpen={isFormModalOpen}
        initialData={editingApplication}
        onClose={handleCloseFormModal}
        onSubmit={handleSaveApplication}
        submitting={saving}
        serverError={modalError}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingApplication)}
        title="Delete application?"
        message={
          deletingApplication
            ? `Are you sure you want to delete "${deletingApplication.company} — ${deletingApplication.role}"? This will also remove any linked interviews, notes, reminders, and status history.`
            : ""
        }
        confirmLabel="Delete Application"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        loading={deleting}
        error={deleteError}
      />
    </section>
  );
}

export default Applications;
