import { FileText, Clock, Star, Share2, Plus, LogOut } from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">

      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <FileText size={22} />
        </div>

        <div>
          <h2>InkSpace</h2>
          <p>Your thoughts. Your space.</p>
        </div>
      </div>

      {/* Create Note Button */}
      <button className="create-button">
        <Plus size={18} />
        Create New
      </button>

      {/* Navigation */}
      <nav className="sidebar-navigation">

        <button className="nav-item active">
          <FileText size={18} />
          All Notes
        </button>

        <button className="nav-item">
          <Clock size={18} />
          Recently Edited
        </button>

        <button className="nav-item">
          <Star size={18} />
          Favourites
        </button>

        <button className="nav-item">
          <Share2 size={18} />
          Publicly Shared
        </button>

      </nav>

      {/* User Profile */}
      <div className="sidebar-profile">
        <div className="profile-avatar">U</div>

        <div className="profile-details">
          <h4>User</h4>
          <p>Free Account</p>
        </div>

        <button className="logout-button" title="Sign Out">
          <LogOut size={18} />
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;