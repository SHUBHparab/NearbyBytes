import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function MapView({ center, restaurants }) {
  const mapRef = useRef(null);

  useEffect(() => {
    if (!center.lat || !center.lng) return;
    if (!mapRef.current) {
      mapRef.current = L.map('map-view', { zoomControl: false }).setView([center.lat, center.lng], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current);
      mapRef.current.restaurantLayer = L.layerGroup().addTo(mapRef.current);
    } else {
      mapRef.current.setView([center.lat, center.lng], 13);
      mapRef.current.restaurantLayer.clearLayers();
    }

    L.circleMarker([center.lat, center.lng], {
      radius: 11,
      color: '#ffb470',
      fillColor: '#ff7a18',
      fillOpacity: 0.35,
      weight: 2,
    }).addTo(mapRef.current.restaurantLayer).bindPopup('Your current location');

    restaurants.forEach((restaurant) => {
      if (!restaurant.location?.coordinates) return;
      const [lng, lat] = restaurant.location.coordinates;
      L.circleMarker([lat, lng], {
        radius: 9,
        color: '#8d8eff',
        fillColor: '#6f7dff',
        fillOpacity: 0.85,
        weight: 1.6,
      }).addTo(mapRef.current.restaurantLayer)
        .bindPopup(`<strong>${restaurant.name}</strong><br/>${restaurant.cuisine}${restaurant.openNow ? ' · Open' : ''}`);
    });
  }, [center, restaurants]);

  return <div id="map-view" className="map-view" />;
}
