// Maps each backend application status to its CSS modifier class
const STATUS_CLASS_MAP = {
  saved: "status-saved",
  applied: "status-applied",
  "online assessment": "status-oa",
  interview: "status-interview",
  offer: "status-offer",
  rejected: "status-rejected",
};

// Reusable colored pill badge for all 6 JobTrack application statuses
function StatusBadge({ status }) {
  const safeStatus = status || "Applied";
  const colorClass =
    STATUS_CLASS_MAP[safeStatus.toLowerCase()] || "status-saved";

  return <span className={`status-badge ${colorClass}`}>{safeStatus}</span>;
}

export default StatusBadge;
