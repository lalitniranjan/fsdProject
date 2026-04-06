import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getUser, doLogout } from '../utils';

export default function Navbar() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser();

  function handleLogout() {
    doLogout(navigate);
  }

  function isActive(path) {
    return location.pathname === path ? 'active' : '';
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo-text">UniBaa<span>zar</span></Link>

      <div
        id="hamburger"
        className="hamburger"
        onClick={() => setNavOpen(!navOpen)}
      >
        <span></span><span></span><span></span>
      </div>

      <ul className={`nav-links${navOpen ? ' open' : ''}`} id="nav-links">
        <li><Link to="/" className={isActive('/')}>Home</Link></li>
        <li><Link to="/upload" className={isActive('/upload')}>Buy&amp;Sell</Link></li>
        <li><Link to="/lost-found" className={isActive('/lost-found')}>Lost&amp;Found</Link></li>
        <li id="nav-auth">
          {user ? (
            <div className="nav-user-wrap">
              <div className="nav-username">
                <div className="avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
                {user?.name || "User"}
              </div>
              <div className="nav-dropdown">
                <button className="nav-dropdown-item logout" onClick={handleLogout}>
                  🚪 Logout
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="nav-btn">Sign In</Link>
          )}
        </li>
      </ul>
    </nav>
  );
}
