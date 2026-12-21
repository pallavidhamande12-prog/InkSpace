import { Search, Plus, Bell } from "lucide-react";

function Header({ onCreateNote }) {
  return (
    <header className="dashboard-header">

      <div className="header-title">
        <h1>My Workspace</h1>
        <p>Manage all your thoughts in one place.</p>
      </div>

      <div className="header-actions">

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search your notes..."
          />
        </div>

        <button className="notification-button">
          <Bell size={19} />
        </button>

        <button
          className="header-create-button"
          onClick={onCreateNote}
        >
          <Plus size={18} />
          New Note
        </button>

      </div>

    </header>
  );
}

export default Header;