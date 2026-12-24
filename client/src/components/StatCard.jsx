// Reusable KPI card used on the Dashboard to display a single metric
function StatCard({ label, value, accent = "blue", icon }) {
  return (
    <article className={`stat-card stat-accent-${accent}`}>
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {icon && (
          <span className="stat-card-icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <p className="stat-card-value">{value}</p>
    </article>
  );
}

export default StatCard;
