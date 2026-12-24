import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/formatters";

// Maps each route path to the title displayed in the top navbar
const pageTitles = {
  "/dashboard": "Dashboard",
  "/applications": "Applications",
  "/interviews": "Interviews",
  "/notes": "Notes",
  "/reminders": "Reminders",
};

function Navbar({ onMenuClick }) {
  const location = useLocation();
  const { user } = useAuth();
  const currentTitle = pageTitles[location.pathname] || "JobTrack";

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Hamburger button visible only on mobile/tablet screens */}
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <h1 className="navbar-title">{currentTitle}</h1>
      </div>

      <div className="navbar-right">
        <div className="navbar-user-chip">
          <span className="navbar-avatar" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <span className="navbar-user-name">{user?.name || "Account"}</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
