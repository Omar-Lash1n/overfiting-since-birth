import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";
import "./SidebarLayout.css";

export default function SidebarLayout({ children, title }) {
  const { userProfile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const canViewAvailable = userProfile?.role === "admin" || userProfile?.role === "branch_manager" || userProfile?.canViewAvailable;

  const navLinks = [
    { path: "/dashboard", label: "Overview", icon: "📊" },
    ...(canViewAvailable ? [{ path: "/calendar", label: "Live Schedule", icon: "📅" }] : []),
    { path: "/rooms", label: "Manage Rooms", icon: "🏛️", roles: ["admin", "branch_manager", "secretary"] },
    { path: "/admin/users", label: "Manage Users", icon: "👥", adminOnly: true },
    { path: "/admin/bookings", label: "Manage Bookings", icon: "📋", roles: ["admin", "secretary", "branch_manager"] },
    { path: "/admin/delegation", label: "Delegation Core", icon: "🔑", adminOnly: true },
    { path: "/admin/settings", label: "System Config", icon: "⚙️", adminOnly: true },
    { path: "/admin/analytics", label: "Analytics", icon: "📈", adminOnly: true },
    { path: "/admin/daily-report", label: "Morning Report", icon: "📝", adminOnly: true },
    ...(userProfile?.role === "admin" ? [{ path: "/admin/search", label: "Advanced Search", icon: "🔍" }] : []),
    { path: "/bookings/new", label: "Book a Room", icon: "➕" },
    { path: "/bookings", label: "My Bookings", icon: "🗓️" },
  ];

  // Render initials for avatar
  const initials = userProfile?.fullName
    ? userProfile.fullName.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
    : "U";

  return (
    <div className="layout-container">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logo} alt="AASTMT" className="sidebar-logo" />
          <span className="sidebar-title">AASTMT <span className="gold">Booking</span></span>
        </div>

        <div style={{ padding: "0 24px", marginBottom: "16px" }}>
          <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "8px", display: "flex", alignItems: "center", padding: "8px 12px", border: "1px solid rgba(255,255,255,0.1)" }}>
            <span style={{ marginRight: "8px", fontSize: "14px", opacity: 0.5 }}>🔍</span>
            <input 
              type="text" 
              placeholder="Search rooms..." 
              style={{ background: "transparent", border: "none", color: "#fff", width: "100%", outline: "none", fontSize: "13px" }}
            />
          </div>
        </div>

        <nav className="nav-links">
          {navLinks.map((link) => {
            // Hide admin-only links from non-admins
            if (link.adminOnly && userProfile?.role !== "admin") return null;
            
            // Validate strict role definitions
            if (link.roles && !link.roles.includes(userProfile?.role)) return null;

            // Handle strict active matching for routes with same base
            let isActive = false;
            if (link.path === "/bookings") isActive = location.pathname === "/bookings";
            else isActive = location.pathname.startsWith(link.path);

            return (
              <Link 
                key={link.path} 
                to={link.path} 
                className={`nav-item ${isActive ? "active" : ""}`}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-snippet">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <p className="user-name">{userProfile?.fullName || "User"}</p>
              <p className="user-role">{userProfile?.role || "Employee"}</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="main-content">
        <header className="topbar">
          <h2>{title}</h2>
        </header>
        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
}
