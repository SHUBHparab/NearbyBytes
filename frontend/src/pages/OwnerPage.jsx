import { useEffect, useState } from 'react';
import { fetchOwnerRestaurant, updateOwnerRestaurant, addOwnerMenuItem, fetchOwnerBookings } from '../services/api.js';

export default function OwnerPage({ user }) {
  const [restaurant, setRestaurant] = useState(null);
  const [bookingCount, setBookingCount] = useState(0);
  const [menuForm, setMenuForm] = useState({ name: '', category: '', price: 0, description: '', vegetarian: false });

  useEffect(() => {
    if (!user || user.role !== 'owner') return;
    fetchOwnerRestaurant().then((res) => setRestaurant(res.data)).catch(console.error);
    fetchOwnerBookings().then((res) => setBookingCount(res.data.length)).catch(console.error);
  }, [user]);

  const addMenuItem = async (event) => {
    event.preventDefault();
    await addOwnerMenuItem(menuForm);
    fetchOwnerRestaurant().then((res) => setRestaurant(res.data));
    setMenuForm({ name: '', category: '', price: 0, description: '', vegetarian: false });
  };

  if (!user || user.role !== 'owner') {
    return (
      <main className="page-shell glass-card owner-page">
        <h1>Restaurant owner access only</h1>
        <p>Please sign in with an owner account to use this dashboard.</p>
      </main>
    );
  }

  return (
    <main className="page-shell glass-card owner-page">
      <header className="page-header">
        <h1>Owner Dashboard</h1>
        <p>Update menu, manage availability, and review booking performance.</p>
      </header>
      <div className="owner-grid">
        <div className="owner-card">
          <h3>Restaurant</h3>
          <p>{restaurant?.name || 'No restaurant yet'}</p>
        </div>
        <div className="owner-card">
          <h3>Status</h3>
          <p>{restaurant?.openNow ? 'Open' : 'Closed'}</p>
        </div>
        <div className="owner-card">
          <h3>Bookings</h3>
          <p>{bookingCount}</p>
        </div>
        <div className="owner-card">
          <h3>Approval</h3>
          <p>{restaurant?.verified ? 'Verified' : 'Pending review'}</p>
        </div>
      </div>

      <section className="dashboard-panel glass-card">
        <h2>Menu management</h2>
        <p>Keep your menu fresh and easy to update for guests searching near you.</p>
        <form className="auth-form" onSubmit={addMenuItem}>
          <label>
            Item name
            <input value={menuForm.name} onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })} required />
          </label>
          <label>
            Category
            <input value={menuForm.category} onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })} required />
          </label>
          <label>
            Price
            <input type="number" value={menuForm.price} onChange={(e) => setMenuForm({ ...menuForm, price: Number(e.target.value) })} required />
          </label>
          <label>
            Description
            <textarea value={menuForm.description} onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })} />
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={menuForm.vegetarian} onChange={(e) => setMenuForm({ ...menuForm, vegetarian: e.target.checked })} /> Vegetarian
          </label>
          <button type="submit" className="btn btn-primary">Add menu item</button>
        </form>
      </section>
    </main>
  );
}
