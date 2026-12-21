import { NavLink, Link } from "react-router-dom";
import "./navbar.css";
import "./auth-nav.css";
import { useAuth } from "../context/AuthContext";
import LogoutButton from "./LogoutButton";

function Navbar() {
  const { user } = useAuth();
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Find<span>It</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/browse">Browse Items</NavLink>
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/matches">Suggested Matches</NavLink>
                {user && <NavLink to="/report">Report an Item</NavLink>}
      </div>

      <div className="nav-auth">
        {user ? (
          <>
            <span className="nav-user">{user.full_name}</span>
            <LogoutButton />
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <Link to="/register" className="nav-signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;