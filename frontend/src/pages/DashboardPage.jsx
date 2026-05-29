import { NavLink, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchDashboardStats, fetchFavorites } from '../services/api.js';

function Overview({ user, stats, loading }) {
  return (
    <div className="dashboard-panel glass-card">
      <h2>Welcome back, {user.name}</h2>
      <p>Fast access to your upcoming bookings, favorites, and account insights.</p>
      <div className="dashboard-grid">
        <div className="stat-card"><strong>{loading ? '...' : stats?.activeBookings ?? 0}</strong><span>Active bookings</span></div>
        <div className="stat-card"><strong>{loading ? '...' : stats?.favoriteRestaurants ?? 0}</strong><span>Saved favorites</span></div>
        <div className="stat-card"><strong>{loading ? '...' : stats?.averageReviewScore ?? 0}</strong><span>Review score</span></div>
      </div>
      <div className="quick-actions">
        <NavLink className="btn btn-primary" to="bookings">View bookings</NavLink>
        <NavLink className="btn btn-secondary" to="favorites">Saved restaurants</NavLink>
      </div>
    </div>
  );
}

function Bookings({ loading, stats }) {
  return (
    <div className="dashboard-panel glass-card">
      <h2>Your bookings</h2>
      <p>{loading ? 'Loading booking details…' : `You have ${stats?.activeBookings ?? 0} upcoming booking${stats?.activeBookings === 1 ? '' : 's'}.`}</p>
      <div className="dashboard-block">
        <p>Manage reservations, review booking times, and update plans from one place.</p>
      </div>
    </div>
  );
}

function Favorites() {
  const [favoriteRestaurants, setFavoriteRestaurants] = useState(null);
  const [loadingFavorites, setLoadingFavorites] = useState(true);

  useEffect(() => {
    setLoadingFavorites(true);
    fetchFavorites()
      .then((response) => setFavoriteRestaurants(response.data))
      .catch(() => setFavoriteRestaurants([]))
      .finally(() => setLoadingFavorites(false));
  }, []);

  return (
    <div className="dashboard-panel glass-card">
      <h2>Saved favorites</h2>
      <p>{loadingFavorites ? 'Loading favorites…' : `You’ve saved ${favoriteRestaurants?.length ?? 0} restaurants to your favorites.`}</p>
      <div className="dashboard-block">
        {loadingFavorites ? (
          <p>Loading saved restaurants…</p>
        ) : favoriteRestaurants?.length > 0 ? (
          <div className="dashboard-grid">
            {favoriteRestaurants.map((restaurant) => (
              <div key={restaurant._id} className="stat-card">
                <h3>{restaurant.name}</h3>
                <p>{restaurant.cuisine}</p>
                <p>{restaurant.priceRange} · {restaurant.openNow ? 'Open' : 'Closed'}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No favorites yet. Save restaurants to see them here.</p>
        )}
      </div>
    </div>
  );
}

function Settings() {
  return (
    <div className="dashboard-panel glass-card">
      <h2>Account settings</h2>
      <p>Manage login details and notification preferences.</p>
      <div className="dashboard-block">
        <p>Update your profile, change your password, or adjust your preferred notifications.</p>
      </div>
    </div>
  );
}

export default function DashboardPage({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchDashboardStats()
      .then((response) => setStats(response.data))
      .catch(() => setStats({ activeBookings: 0, favoriteRestaurants: 0, averageReviewScore: 0 }))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <main className="page-shell glass-card dashboard-page">
        <h1>Sign in to view your dashboard</h1>
        <p>Please log in to access your bookings, favorites, and dashboard data.</p>
        <NavLink className="btn btn-primary" to="/auth">Go to sign in</NavLink>
      </main>
    );
  }

  return (
    <main className="page-shell dashboard-page">
      <aside className="dashboard-sidebar glass-card" aria-label="Dashboard navigation">
        <nav>
          <NavLink to="/dashboard" end className={({ isActive }) => (isActive ? 'active-link' : '')}>Overview</NavLink>
          <NavLink to="/dashboard/bookings" className={({ isActive }) => (isActive ? 'active-link' : '')}>Bookings</NavLink>
          <NavLink to="/dashboard/favorites" className={({ isActive }) => (isActive ? 'active-link' : '')}>Favorites</NavLink>
          <NavLink to="/dashboard/settings" className={({ isActive }) => (isActive ? 'active-link' : '')}>Settings</NavLink>
        </nav>
      </aside>
      <section className="dashboard-content">
        <Routes>
          <Route path="/" element={<Overview user={user} stats={stats} loading={loading} />} />
          <Route path="bookings" element={<Bookings loading={loading} stats={stats} />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="settings" element={<Settings />} />
        </Routes>
      </section>
    </main>
  );
}
