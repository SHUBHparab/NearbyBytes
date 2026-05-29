import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import useLocation from '../hooks/useLocation.js';
import { fetchNearby, toggleFavoriteRestaurant } from '../services/api.js';
import RestaurantCard from '../components/RestaurantCard.jsx';

const MapView = lazy(() => import('../components/MapView.jsx'));
const defaultFilters = { topRated: false, veg: false, openNow: false, budget: false, fastFood: false };
const recommendations = [
  'Best nearby restaurant',
  'Trending street food',
  'Budget-friendly top rated'
];

export default function HomePage({ user, setUser }) {
  const location = useLocation();
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const favoriteIds = useMemo(() => new Set(user?.favorites?.map(String) || []), [user?.favorites]);

  const topSpots = useMemo(() => restaurants
    .filter((item) => item.rating)
    .sort((a, b) => (b.rating - a.rating) || ((a.distance || 999) - (b.distance || 999)))
    .slice(0, 3), [restaurants]);

  useEffect(() => {
    if (!location.error) loadNearby();
  }, [location]);

  const loadNearby = async (overrideSearch) => {
    const searchQuery = overrideSearch ?? search;
    setLoading(true);
    try {
      const params = {
        lat: location.lat,
        lng: location.lng,
        search: searchQuery,
        filters: JSON.stringify(filters),
      };
      const { data } = await fetchNearby(params);
      setRestaurants(data.map((item) => ({
        ...item,
        favorite: favoriteIds.has(String(item._id)),
      })));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFilter = (key) => setFilters((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleFavorite = async (restaurantId) => {
    if (!user) return;
    try {
      const { data } = await toggleFavoriteRestaurant(restaurantId);
      setRestaurants((prev) => prev.map((item) => (
        item._id === restaurantId ? { ...item, favorite: data.favorites.some((id) => String(id) === String(restaurantId)) } : item
      )));
      setUser((prev) => prev ? { ...prev, favorites: data.favorites } : prev);
    } catch (error) {
      console.error(error);
    }
  };

  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearch(transcript);
      loadNearby();
    };
  };

  return (
    <main className="page-shell">
      <section className="hero-panel glass-card">
        <div>
          <span className="eyebrow">Reserve with confidence</span>
          <h1>Find the best restaurants nearby and book your table in minutes.</h1>
          <p>Quickly compare top-rated dining spots, see live availability, and book the perfect nearby restaurant on mobile or desktop.</p>
          <div className="hero-actions">
            <button onClick={loadNearby} className="btn btn-primary">Discover nearby</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowMap((prev) => !prev)}>
              {showMap ? 'Hide map' : 'Show map'}
            </button>
          </div>
          <div className="hero-chips">
            <span>Instant GPS discovery</span>
            <span>Live reviews & ratings</span>
            <span>Easy table booking</span>
          </div>
        </div>
        <div className="hero-stat">
          <strong>GPS-ready search</strong>
          <p>{location.lat ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : location.error || 'Waiting for GPS... Allow location access to begin.'}</p>
        </div>
      </section>

      <section className="search-panel glass-card">
        <form className="search-bar" onSubmit={(e) => { e.preventDefault(); loadNearby(); }}>
          <label className="visually-hidden" htmlFor="restaurant-search">Search restaurants</label>
          <input
            id="restaurant-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search restaurants or dishes"
            aria-label="Search restaurants or dishes"
          />
          <button type="submit" className="btn btn-primary">Search</button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={startVoiceSearch}
            aria-label="Use voice search"
            disabled={!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)}
          >
            Voice Search
          </button>
        </form>
        <div className="recommendation-line" aria-label="Recommended searches">
          {recommendations.map((label) => (
            <button type="button" key={label} className="recommendation-pill" onClick={() => { setSearch(label); loadNearby(); }}>
              {label}
            </button>
          ))}
        </div>
        <div className="filter-grid" aria-label="Restaurant filters">
          {['topRated', 'veg', 'openNow', 'budget', 'fastFood'].map((key) => (
            <button key={key} type="button" className={filters[key] ? 'active' : ''} onClick={() => toggleFilter(key)}>
              {key === 'topRated' ? 'Top rated' : key === 'veg' ? 'Veg' : key === 'openNow' ? 'Open now' : key === 'budget' ? 'Budget friendly' : 'Fast food'}
            </button>
          ))}
        </div>
      </section>

      {showMap && (
        <section className="map-panel glass-card">
          <div className="section-heading">
            <div>
              <h2>Map view</h2>
              <p className="map-note">Live restaurant locations and your current GPS position.</p>
            </div>
            <span>Tap any marker for quick details.</span>
          </div>
          <Suspense fallback={<div className="map-loading">Loading map…</div>}>
            <MapView center={location} restaurants={restaurants} />
          </Suspense>
        </section>
      )}

      {topSpots.length > 0 && (
        <section className="spotlight-panel glass-card">
          <div className="section-heading">
            <h2>Top nearby picks</h2>
            <span>Hand-picked restaurants with the highest ratings near you.</span>
          </div>
          <div className="spotlight-cards">
            {topSpots.map((restaurant) => (
              <article key={restaurant._id} className="spotlight-card">
                <div className="spotlight-badge">{restaurant.rating.toFixed(1)} ★</div>
                <h3>{restaurant.name}</h3>
                <p>{restaurant.cuisine} · {restaurant.priceRange}</p>
                <div className="spotlight-meta">
                  <span>{restaurant.openNow ? 'Open now' : 'Closed'}</span>
                  <span>{restaurant.distance ? `${restaurant.distance} km away` : 'Nearby'}</span>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => loadNearby(restaurant.name)}>
                  Explore
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      <section id="restaurants" className="results-panel">
        <div className="section-heading">
          <h2>Nearby restaurants</h2>
          <span>{loading ? 'Loading...' : `${restaurants.length} results found`}</span>
        </div>
        {loading ? (
          <div className="loading-state">Searching restaurants near you…</div>
        ) : restaurants.length === 0 ? (
          <div className="empty-state glass-card">
            <h3>No restaurants found</h3>
            <p>Try broadening your search, clearing filters, or tapping Detect Nearby again.</p>
          </div>
        ) : (
          <div className="restaurants-grid">
            {restaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant._id}
                restaurant={restaurant}
                user={user}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
