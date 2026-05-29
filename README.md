<<<<<<< HEAD
# NearbyBites

A full-stack restaurant discovery and management platform built with React, Node.js, Express, and MongoDB.

## Features

- User signup/login with JWT authentication
- Live GPS-based restaurant search with OpenStreetMap map view
- Restaurant discovery cards with rating, distance, cuisine, open status, price range, and images
- Filters for top rated, veg/non-veg, open now, budget friendly, and fast food
- Favorites, reviews, bookings, directions links, and voice search support
- Dark/light mode and responsive modern UI
- Admin dashboard for restaurant, user, review, and offer management
- Restaurant owner dashboard for menu updates, status changes, bookings, and reviews

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB with Mongoose
- Maps: OpenStreetMap / Leaflet
- Auth: JWT with role-based access control

## Setup

1. Copy `.env.example` to `.env` and set your MongoDB URI and JWT secret.
2. Install dependencies:
   - `npm install`
   - `cd backend && npm install`
   - `cd ../frontend && npm install`
3. Start the app:
   - `npm run dev`

## Structure

- `backend/` — REST API, authentication, roles, restaurant management
- `frontend/` — React app, GPS detection, map view, dashboards
