import { Link, useLocation } from "react-router-dom";
import "./EmployeeSidebar.css";

export default function EmployeeSidebar() {
  const location = useLocation();

  const menuItems = [
    { path: "/employee/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/employee/request-certificate", label: "Request Certificate", icon: "📝" },
    { path: "/employee/my-requests", label: "My Requests", icon: "📋" },
    { path: "/employee/search-certificate", label: "Search Certificate", icon: "🔍" }
  ];

  return (
    <div className="employee-sidebar">
      <div className="sidebar-header">
        <h2>Employer Portal</h2>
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
            localStorage.removeItem("employeeToken");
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
