const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

const createToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already exists' });
  const isOwner = role === 'owner';
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'user',
    approved: isOwner ? false : true,
  });
  res.status(201).json({ token: createToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, approved: user.approved } });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (!user.active) return res.status(403).json({ message: 'Account disabled' });
  if (!user.approved) return res.status(403).json({ message: 'Account pending approval' });
  res.json({ token: createToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, approved: user.approved } });
};

exports.profile = async (req, res) => {
  res.json(req.user);
};

exports.getFavorites = async (req, res) => {
  const user = await User.findById(req.user._id).populate('favorites');
  res.json(user.favorites || []);
};

exports.toggleFavorite = async (req, res) => {
  const user = await User.findById(req.user._id);
  const restaurantId = req.params.id;
  const favoriteIndex = user.favorites.findIndex((item) => item.toString() === restaurantId);

  if (favoriteIndex === -1) {
    user.favorites.push(restaurantId);
  } else {
    user.favorites.splice(favoriteIndex, 1);
  }

  await user.save();
  res.json({ favorites: user.favorites });
};

exports.dashboardStats = async (req, res) => {
  const userId = req.user._id;
  const activeBookings = await Booking.countDocuments({ user: userId, status: { $ne: 'cancelled' } });
  const favoriteRestaurants = req.user.favorites?.length || 0;
  const reviewStats = await Review.aggregate([
    { $match: { user: userId } },
    { $group: { _id: null, avgRating: { $avg: '$rating' } } },
  ]);
  const averageReviewScore = reviewStats[0]?.avgRating ? Number(reviewStats[0].avgRating.toFixed(1)) : 0;

  res.json({ activeBookings, favoriteRestaurants, averageReviewScore });
};
