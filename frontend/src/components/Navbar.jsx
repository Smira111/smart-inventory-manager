import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { path: "/",          label: "Dashboard",     icon: "📊" },
  { path: "/inventory", label: "Inventory",     icon: "📦" },
  { path: "/shopping",  label: "Shopping List", icon: "🛒" },
  { path: "/alerts",    label: "Alerts",        icon: "🔔" },
  { path: "/add-item",  label: "Add Item",      icon: "➕" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname }     = useLocation();
  const navigate         = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🛒</span>
        <span className="brand-name">SmartGrocery</span>
      </div>

      <ul className="navbar-links">
        {NAV.map((n) => (
          <li key={n.path}>
            <Link
              to={n.path}
              className={`nav-link ${pathname === n.path ? "active" : ""}`}
            >
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-label">{n.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="navbar-user">
        <span className="user-name">👤 {user?.name}</span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
