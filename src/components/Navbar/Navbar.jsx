import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">

        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">⬡</span>
          <span className="logo-text">
            GAME<span className="logo-accent">SHELF</span>
          </span>
        </Link>

        {/* Nav links — only show when logged in */}
        {user && (
          <div className="navbar-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Discover
            </NavLink>
            <NavLink to="/shelf" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              My Shelf
            </NavLink>
            <NavLink to="/stats" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Stats
            </NavLink>
          </div>
        )}

        {/* Right section */}
        <div className="navbar-right">
          {user ? (
            <div className="user-menu">
              <img src={user.photoURL} alt={user.displayName} className="user-avatar" />
              <span className="user-name">{user.displayName?.split(' ')[0]}</span>
              <button className="btn-logout" onClick={handleLogout}>Sign out</button>
            </div>
          ) : (
            <Link to="/login" className="btn-signin">Sign In</Link>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
