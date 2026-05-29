import { useEffect, useState } from 'react';
import { fetchAdminStats, fetchAdminUsers, fetchAdminRestaurants, approveAdminUser, blockAdminUser, toggleAdminRestaurant } from '../services/api.js';

export default function AdminPage({ user }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    fetchAdminStats().then((res) => setStats(res.data)).catch(console.error);
    fetchAdminUsers().then((res) => setUsers(res.data)).catch(console.error);
    fetchAdminRestaurants().then((res) => setRestaurants(res.data)).catch(console.error);
  }, [user]);

  const approveUser = async (id) => {
    await approveAdminUser(id);
    setUsers((prev) => prev.map((item) => (item._id === id ? { ...item, approved: true, active: true } : item)));
  };

  const blockUser = async (id, active) => {
    await blockAdminUser(id, active);
    setUsers((prev) => prev.map((item) => (item._id === id ? { ...item, active } : item)));
  };

  const toggleRestaurant = async (id, active) => {
    await toggleAdminRestaurant(id, active);
    setRestaurants((prev) => prev.map((item) => (item._id === id ? { ...item, active } : item)));
  };

  if (!user || user.role !== 'admin') {
    return (
      <main className="page-shell glass-card admin-page">
        <h1>Authorized admins only</h1>
        <p>Please sign in with an admin account to access this panel.</p>
      </main>
    );
  }

  return (
    <main className="page-shell glass-card admin-page">
      <header className="page-header">
        <h1>Admin Control Center</h1>
        <p>Manage restaurants, users, approvals, and platform analytics.</p>
      </header>

      <div className="admin-grid">
        <div className="admin-card">
          <h3>Total restaurants</h3>
          <p>{stats?.totalRestaurants ?? '-'}</p>
        </div>
        <div className="admin-card">
          <h3>Active users</h3>
          <p>{stats?.activeUsers ?? '-'}</p>
        </div>
        <div className="admin-card">
          <h3>Pending approvals</h3>
          <p>{stats?.pendingRestaurants ?? '-'}</p>
        </div>
        <div className="admin-card">
          <h3>Top rated</h3>
          <p>{stats?.topRestaurants?.map((item) => item.name).slice(0, 3).join(', ') || '-'}</p>
        </div>
      </div>

      <section className="table-section">
        <h2>Restaurant management</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Approved</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((restaurant) => (
                <tr key={restaurant._id}>
                  <td>{restaurant.name}</td>
                  <td>{restaurant.owner?.name || 'N/A'}</td>
                  <td>{restaurant.active ? 'Active' : 'Blocked'}</td>
                  <td>{restaurant.approved ? 'Yes' : 'No'}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => toggleRestaurant(restaurant._id, !restaurant.active)}>
                      {restaurant.active ? 'Block' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="table-section">
        <h2>User management</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => (
                <tr key={account._id}>
                  <td>{account.name}</td>
                  <td>{account.email}</td>
                  <td>{account.role}</td>
                  <td>{account.active ? 'Active' : 'Blocked'}</td>
                  <td>
                    {!account.approved && <button className="btn btn-primary" onClick={() => approveUser(account._id)}>Approve</button>}
                    <button className="btn btn-secondary" onClick={() => blockUser(account._id, !account.active)}>
                      {account.active ? 'Block' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
