import { NavLink, useNavigate } from "react-router-dom";

function Navbar({ isAuthenticated, onLogout }) {
  const navigate = useNavigate();

  function handleLogout() {
    onLogout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <h2>🎯 WeekAhead</h2>

      <ul className="nav-links">
        {isAuthenticated ? (
          <>
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/weekly" className={({ isActive }) => (isActive ? 'active' : '')}>
                Weekly Planner
              </NavLink>
            </li>
            <li>
              <NavLink to="/notes" className={({ isActive }) => (isActive ? 'active' : '')}>
                Daily Notes
              </NavLink>
            </li>
            <li>
              <button className="nav-logout" type="button" onClick={handleLogout}>Logout</button>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" className={({ isActive }) => (isActive ? 'active' : '')}>
              Login
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
