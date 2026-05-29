const Restaurant = require('../models/Restaurant');
const Review = require('../models/Review');
const Booking = require('../models/Booking');

exports.listNearby = async (req, res) => {
  const { lat, lng, search, filters } = req.query;
  const query = { approved: true };
  if (search) query.name = { $regex: search, $options: 'i' };
  if (filters) {
    const parsed = JSON.parse(filters);
    if (parsed.topRated) query.rating = { $gte: 4.2 };
    if (parsed.veg) query.isVeg = true;
    if (parsed.openNow) query.openNow = true;
    if (parsed.fastFood) query.fastFood = true;
    if (parsed.budget) query.priceRange = { $in: ['$', '$$'] };
  }

  let restaurants;
  if (lat && lng) {
    restaurants = await Restaurant.find(query).lean();
    restaurants = restaurants.map((item) => {
      const distance = Math.sqrt((item.location.coordinates[1] - lat) ** 2 + (item.location.coordinates[0] - lng) ** 2) * 111;
      return { ...item, distance: Number(distance.toFixed(2)) };
    });
    restaurants.sort((a, b) => a.distance - b.distance);
  } else {
    restaurants = await Restaurant.find(query).sort({ rating: -1 }).lean();
  }

  res.json(restaurants);
};

exports.getRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'name email');
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  const reviews = await Review.find({ restaurant: restaurant._id }).populate('user', 'name');
  res.json({ restaurant, reviews });
};

exports.addReview = async (req, res) => {
  const { rating, comment } = req.body;
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  const review = await Review.create({ restaurant: restaurant._id, user: req.user._id, rating, comment });
  res.status(201).json(review);
};

exports.bookTable = async (req, res) => {
  const { time, guests } = req.body;
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  const booking = await Booking.create({ restaurant: restaurant._id, user: req.user._id, time, guests });
  res.status(201).json(booking);
};
