import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../theme/context.js';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/chat', label: 'Chat' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/about', label: 'About' },
  { to: '/help', label: 'Help' },
  { to: '/settings', label: 'Settings' },
];

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default function Navbar({ user, onLogout }) {
  const { theme, toggleTheme } = useTheme();
  const firstName = user ? user.name.trim().split(/\s+/)[0] : '';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">✦</span>
          <span className="brand-text">
            AI Chatbot <span className="brand-amp">&amp;</span> Weather
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>

          {user ? (
            <div className="user-chip" title={user.email}>
              <span className="user-avatar" aria-hidden="true">
                {(firstName.charAt(0) || 'U').toUpperCase()}
              </span>
              <span className="user-name">{firstName}</span>
              <button type="button" className="link-btn" onClick={onLogout}>
                Sign out
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) => `btn btn-ghost btn-sm${isActive ? ' active' : ''}`}
            >
              Sign in
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}
