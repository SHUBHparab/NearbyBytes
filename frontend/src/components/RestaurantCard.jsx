import { Link } from 'react-router-dom';

export default function RestaurantCard({ restaurant, user, onToggleFavorite }) {
  return (
    <div className="restaurant-card glass-card">
      <div className="restaurant-card__image-wrapper">
        <img
          className="restaurant-card__image"
          src={restaurant.image}
          alt={restaurant.name}
          loading="lazy"
          decoding="async"
        />
        <div className="image-badge">{restaurant.rating ? `${restaurant.rating.toFixed(1)} ★` : 'New'}</div>
      </div>
      <div className="restaurant-card__body">
        <div className="restaurant-card__header">
          <h3>{restaurant.name}</h3>
          <span className={`badge ${restaurant.openNow ? 'open' : 'closed'}`}>{restaurant.openNow ? 'Open' : 'Closed'}</span>
        </div>
        <p className="restaurant-card__meta">{restaurant.cuisine} · {restaurant.priceRange} · {restaurant.isVeg ? 'Veg' : 'Non-Veg'}</p>
        <p className="restaurant-card__description">{restaurant.description || 'Book the best local dining experience.'}</p>
        <div className="restaurant-card__stats">
          <span aria-label={`Rating ${restaurant.rating}`}>⭐ {restaurant.rating}</span>
          <span>{restaurant.distance ? `${restaurant.distance} km` : 'Nearby'}</span>
        </div>
        <div className="restaurant-card__actions">
          <button
            type="button"
            className={`btn favorite-btn ${restaurant.favorite ? 'active' : ''}`}
            onClick={() => onToggleFavorite?.(restaurant._id)}
            disabled={!user}
            aria-label={restaurant.favorite ? `Remove ${restaurant.name} from favorites` : `Add ${restaurant.name} to favorites`}
          >
            {restaurant.favorite ? '♥ Saved' : '♡ Save'}
          </button>
          <Link to={`/restaurant/${restaurant._id}`} className="btn btn-primary">View</Link>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${restaurant.location?.coordinates?.[1]},${restaurant.location?.coordinates?.[0]}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
            aria-label={`Open directions to ${restaurant.name}`}
          >
            Directions
          </a>
        </div>
      </div>
    </div>
  );
}
