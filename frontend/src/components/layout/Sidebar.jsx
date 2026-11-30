
import {
  Brain,
  Plus,
  Clock3,
  Library,
  Settings,
  UserRound
} from "lucide-react";
import "../../styles/Sidebar.css";

const Sidebar = ({ onCreateNotebook, activeView, onViewChange }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Brain size={23} />
        </div>

        <div className="brand-info">
          <h2>MindVault</h2>
          <span>Your knowledge space</span>
        </div>
      </div>

      <button
        className="create-notebook-btn"
        onClick={onCreateNotebook}
      >
        <Plus size={19} />
        New notebook
      </button>

      <nav className="sidebar-nav">
        <span className="nav-heading">LIBRARY</span>

        <button
          className={`nav-link ${activeView === "all" ? "active" : ""}`}
          onClick={() => onViewChange("all")}
        >
          <Library size={19} />
          <span>All notebooks</span>
        </button>

        <button
          className={`nav-link ${activeView === "recent" ? "active" : ""}`}
          onClick={() => onViewChange("recent")}
        >
          <Clock3 size={19} />
          <span>Recent</span>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <button className="nav-link">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            <UserRound size={19} />
          </div>

          <div className="profile-info">
            <strong>My Workspace</strong>
            <span>Personal account</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
