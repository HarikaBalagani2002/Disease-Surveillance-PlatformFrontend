import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import './Header.css';

const Header = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout?.();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="container header-row">
        <div className="brand">
          <Link to={user ? '/dashboard' : '/'} className="brand-link">
            <span className="brand-mark" aria-hidden="true"></span>
            <span className="brand-text">Disease Surveillance Portal</span>
          </Link>
        </div>

        {user && (
          <nav className="nav">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Dashboard
            </NavLink>

            {String(user?.role).toUpperCase() === 'ADMIN' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Admin
              </NavLink>
            )}

            <div className="user-wrap">
              <div className="user-chip">
                <span
                  className={`user-avatar ${String(user?.role || '').toLowerCase()}`}
                  title={user?.username}
                >
                  {user?.username?.[0]?.toUpperCase()}
                </span>
                <div className="user-meta">
                  <span className="user-name" title={user?.username}>
                    {user?.username}
                  </span>
                  <span className="user-role-badge">
                    {String(user?.role || '').toUpperCase()}
                  </span>
                </div>
              </div>
              <button type="button" className="btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
