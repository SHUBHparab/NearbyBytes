import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchRestaurant, postReview, bookTable, toggleFavoriteRestaurant } from '../services/api.js';

const upcomingTimes = ['6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM'];

export default function RestaurantPage({ user, setUser }) {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [favorite, setFavorite] = useState(false);
  const [booking, setBooking] = useState({ time: upcomingTimes[0], guests: 2 });
  const [message, setMessage] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await fetchRestaurant(id);
      setRestaurant(data.restaurant);
      setFavorite(user?.favorites?.some((item) => String(item) === String(id)));
    }
    load();
  }, [id, user]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await postReview(id, review);
      setMessage('Review added!');
      setReview({ rating: 5, comment: '' });
    } catch (error) {
      setMessage('Could not send review. Login first.');
    }
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    try {
      await bookTable(id, booking);
      setBookingMessage('Your table booking is confirmed!');
      setBooking({ time: upcomingTimes[0], guests: 2 });
    } catch (error) {
      setBookingMessage('Booking failed. Please log in or try again later.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) return;
    try {
      const { data } = await toggleFavoriteRestaurant(id);
      const isFavorite = data.favorites.some((item) => String(item) === String(id));
      setFavorite(isFavorite);
      setUser((prev) => (prev ? { ...prev, favorites: data.favorites } : prev));
    } catch (error) {
      console.error(error);
    }
  };

  if (!restaurant) return <div className="page-shell">Loading restaurant details...</div>;

  return (
    <main className="restaurant-page page-shell glass-card">
      <section className="restaurant-detail-header">
        <div className="restaurant-detail__hero" style={{ backgroundImage: `url(${restaurant.image})` }} />
        <div className="restaurant-detail__summary">
          <h1>{restaurant.name}</h1>
          <p className="restaurant-detail__tagline">{restaurant.cuisine} · {restaurant.priceRange} · {restaurant.isVeg ? 'Veg' : 'Non-Veg'}</p>
          <div className="restaurant-detail__meta">
            <span>⭐ {restaurant.rating}</span>
            <span>{restaurant.openNow ? 'Open now' : 'Closed'}</span>
            <span>{restaurant.fastFood ? 'Fast food' : 'Dining experience'}</span>
          </div>
          <p className="restaurant-detail__description">{restaurant.description || 'A top local restaurant with a smart menu for every mood.'}</p>
          <div className="restaurant-actions">
            <button
              type="button"
              className={`btn btn-secondary ${favorite ? 'active' : ''}`}
              onClick={handleToggleFavorite}
              disabled={!user}
            >
              {favorite ? 'Remove favorite' : 'Add favorite'}
            </button>
            <a
              className="btn btn-primary"
              href={`https://www.google.com/maps/search/?api=1&query=${restaurant.location.coordinates[1]},${restaurant.location.coordinates[0]}`}
              target="_blank"
              rel="noreferrer"
            >
              Get Directions
            </a>
          </div>
        </div>
      </section>

      <section className="booking-panel glass-card">
        <div className="booking-intro">
          <h2>Quick booking</h2>
          <p>Reserve a table for your next meal. Choose a time and number of guests.</p>
        </div>
        <form className="booking-form" onSubmit={submitBooking}>
          <label>
            Select time
            <select
              value={booking.time}
              onChange={(e) => setBooking({ ...booking, time: e.target.value })}
              required
            >
              {upcomingTimes.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </label>
          <label>
            Guests
            <input
              type="number"
              min="1"
              max="12"
              value={booking.guests}
              onChange={(e) => setBooking({ ...booking, guests: Number(e.target.value) })}
              required
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={bookingLoading}>
            {bookingLoading ? 'Booking…' : 'Book table'}
          </button>
          {bookingMessage && <p className="form-message">{bookingMessage}</p>}
        </form>
      </section>

      <section className="review-panel glass-card">
        <h2>Customer reviews</h2>
        <ul className="review-list">
          {(restaurant.reviews || []).map((reviewItem) => (
            <li key={reviewItem._id} className="review-item">
              <div className="review-header">
                <strong>{reviewItem.user.name}</strong>
                <span>⭐ {reviewItem.rating}</span>
              </div>
              <p>{reviewItem.comment}</p>
            </li>
          ))}
        </ul>
        <form className="review-form" onSubmit={submitReview}>
          <h3>Leave a review</h3>
          <label>
            Rating
            <select
              value={review.rating}
              onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            Comment
            <textarea
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              required
            />
          </label>
          <button type="submit" className="btn btn-primary">Submit review</button>
          {message && <p className="form-message">{message}</p>}
        </form>
      </section>
    </main>
  );
}
