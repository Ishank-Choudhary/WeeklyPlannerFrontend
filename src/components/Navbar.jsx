import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <h2>🎯 MyPlanner</h2>

      <ul className="nav-links">
        <li>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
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
          <NavLink to="/summary" className={({ isActive }) => (isActive ? 'active' : '')}>
            Summary
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;