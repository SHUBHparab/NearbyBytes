import { Link, NavLink } from 'react-router-dom';

export default function Header({ theme, setTheme, user, onLogout }) {
  return (
    <header className="site-header">
      <div className="brand">
        <Link to="/">NearbyBites</Link>
      </div>
      <nav aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active-link' : '')}>Discover</NavLink>
        {user?.role === 'admin' && (
          <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active-link' : '')}>Admin</NavLink>
        )}
        {user?.role === 'owner' && (
          <NavLink to="/owner" className={({ isActive }) => (isActive ? 'active-link' : '')}>Owner</NavLink>
        )}
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active-link' : '')}>Dashboard</NavLink>
        {!user ? (
          <NavLink to="/auth" className={({ isActive }) => (isActive ? 'active-link' : '')}>Sign in</NavLink>
        ) : (
          <button className="nav-logout" onClick={onLogout}>Logout</button>
        )}
      </nav>
      <button
        className="theme-toggle"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>
    </header>
  );
}
