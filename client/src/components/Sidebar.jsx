import { useState } from "react";
import { signOut } from "firebase/auth";
import { FileText, Clock, Star, Share2, Plus, LogOut } from "lucide-react";
import { auth } from "../firebase/firebase";

function Sidebar({
  user,
  onCreateNote,
  activeSection,
  onNavigate,
}) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    setIsSigningOut(true);
    setSignOutError("");

    try {
      await signOut(auth);
    } catch (error) {
      setSignOutError(error.message);
      setIsSigningOut(false);
    }
  }

  const displayName = user.displayName || user.email || "User";
  const avatarLetter = displayName.charAt(0).toUpperCase();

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
      <button
        className="create-button"
        type="button"
        onClick={onCreateNote}
      >
      <Plus size={18} />
        Create New
      </button>

      {/* Navigation */}
      <nav className="sidebar-navigation">

        <button
          className={`nav-item${activeSection === "all" ? " active" : ""}`}
          type="button"
          aria-current={activeSection === "all" ? "page" : undefined}
          onClick={() => onNavigate("all")}
        >
          <FileText size={18} />
          All Notes
        </button>

        <button
          className={`nav-item${activeSection === "recent" ? " active" : ""}`}
          type="button"
          aria-current={activeSection === "recent" ? "page" : undefined}
          onClick={() => onNavigate("recent")}
        >
          <Clock size={18} />
          Recently Edited
        </button>

        <button
          className={`nav-item${activeSection === "favorites" ? " active" : ""}`}
          type="button"
          aria-current={activeSection === "favorites" ? "page" : undefined}
          onClick={() => onNavigate("favorites")}
        >
          <Star size={18} />
          Favorites
        </button>

        <button
          className={`nav-item${activeSection === "shared" ? " active" : ""}`}
          type="button"
          aria-current={activeSection === "shared" ? "page" : undefined}
          onClick={() => onNavigate("shared")}
        >
          <Share2 size={18} />
          Publicly Shared
        </button>

      </nav>

      {/* User Profile */}
      <div className="sidebar-profile">
        <div className="profile-avatar" aria-hidden="true">
          {avatarLetter}
        </div>

        <div className="profile-details">
          <h4 title={displayName}>{displayName}</h4>
          <p title={user.email || ""}>{user.email || "Google Account"}</p>
        </div>

        <button
          className="logout-button"
          type="button"
          title="Sign Out"
          aria-label="Sign out"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          <LogOut size={18} />
        </button>
      </div>
      {signOutError && (
        <p className="sidebar-auth-error" role="alert">
          Sign-out failed: {signOutError}
        </p>
      )}

    </aside>
  );
}

export default Sidebar;