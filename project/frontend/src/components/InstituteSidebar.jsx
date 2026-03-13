import { Link, useLocation } from "react-router-dom";
import "./InstituteSidebar.css";

export default function InstituteSidebar() {
  const location = useLocation();

  const menuItems = [
    { path: "/institute/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/institute/students", label: "Total Students", icon: "👥" },
    { path: "/institute/search-students", label: "Search Students", icon: "🔍" },
    { path: "/institute/add-student", label: "Add New Student", icon: "➕" },
    { path: "/institute/manage-requests", label: "Certificate Requests", icon: "📬" },
    { path: "/institute/analytics", label: "Analytics", icon: "📈" }
  ];

  return (
    <div className="institute-sidebar">
      <div className="sidebar-header">
        <h2>SRIT Admin</h2>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button
          onClick={() => {
            localStorage.removeItem("instituteToken");
            localStorage.removeItem("instituteRole");
            window.location.href = "/";
          }}
          className="logout-btn"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
