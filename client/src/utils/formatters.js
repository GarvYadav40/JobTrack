// Small shared formatting helpers used across multiple pages and shell components

// Builds 1–2 uppercase initials for user avatars (e.g. "Garv Yadav" -> "GY")
export function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Formats a date string into a readable label like "Dec 24, 2026"
export function formatDate(dateString, fallback = "—") {
  if (!dateString) return fallback;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Formats a timestamp into a readable label like "Dec 24, 2026, 2:30 PM"
export function formatDateTime(dateString, fallback = "—") {
  if (!dateString) return fallback;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
