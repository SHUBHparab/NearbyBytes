const Restaurant = require('../models/Restaurant');
const Booking = require('../models/Booking');

exports.createRestaurant = async (req, res) => {
  const data = { ...req.body, owner: req.user._id, approved: false, verified: false, active: true };
  const restaurant = await Restaurant.create(data);
  res.status(201).json(restaurant);
};

exports.myRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (!restaurant) return res.status(404).json({ message: 'No restaurant assigned' });
  res.json(restaurant);
};

exports.updateMyRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (!restaurant) return res.status(404).json({ message: 'No restaurant assigned' });
  const allowed = ['name', 'description', 'cuisine', 'rating', 'priceRange', 'isVeg', 'openNow', 'fastFood', 'address', 'image', 'deliveryLink', 'menuItems', 'verified', 'active'];
  Object.keys(req.body).forEach((key) => {
    if (allowed.includes(key)) restaurant[key] = req.body[key];
  });
  await restaurant.save();
  res.json(restaurant);
};

exports.addMenuItem = async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (!restaurant) return res.status(404).json({ message: 'No restaurant assigned' });
  restaurant.menuItems.push(req.body);
  await restaurant.save();
  res.json(restaurant);
};

exports.bookings = async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (!restaurant) return res.status(404).json({ message: 'No restaurant assigned' });
  const bookings = await Booking.find({ restaurant: restaurant._id }).populate('user', 'name email');
  res.json(bookings);
};
