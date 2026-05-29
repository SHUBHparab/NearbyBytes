const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Review = require('../models/Review');

exports.dashboardStats = async (req, res) => {
  const totalRestaurants = await Restaurant.countDocuments();
  const activeUsers = await User.countDocuments({ role: 'user' });
  const pendingRestaurants = await Restaurant.countDocuments({ approved: false });
  const topRestaurants = await Restaurant.find({ approved: true }).sort({ rating: -1 }).limit(5);
  res.json({ totalRestaurants, activeUsers, pendingRestaurants, topRestaurants });
};

exports.listUsers = async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
};

exports.createOwner = async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already exists' });
  const owner = await User.create({ name, email, password, role: 'owner', approved: true });
  res.status(201).json({ id: owner._id, name: owner.name, email: owner.email, role: owner.role });
};

exports.approveUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.approved = true;
  user.active = true;
  await user.save();
  res.json({ message: 'User approved', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};

exports.blockUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.active = req.body.active === false ? false : true;
  await user.save();
  res.json({ message: user.active ? 'User enabled' : 'User blocked', active: user.active });
};

exports.listRestaurants = async (req, res) => {
  const restaurants = await Restaurant.find().populate('owner', 'name email');
  res.json(restaurants);
};

exports.createRestaurant = async (req, res) => {
  const data = req.body;
  const restaurant = await Restaurant.create({ ...data, approved: true, active: true });
  res.status(201).json(restaurant);
};

exports.updateRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  Object.assign(restaurant, req.body);
  await restaurant.save();
  res.json(restaurant);
};

exports.changeApproval = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  restaurant.approved = req.body.approved;
  restaurant.active = req.body.active !== undefined ? req.body.active : restaurant.active;
  await restaurant.save();
  res.json(restaurant);
};

exports.toggleRestaurantActive = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  restaurant.active = req.body.active;
  await restaurant.save();
  res.json({ message: restaurant.active ? 'Restaurant enabled' : 'Restaurant blocked', active: restaurant.active });
};

exports.deleteRestaurant = async (req, res) => {
  await Restaurant.findByIdAndDelete(req.params.id);
  res.json({ message: 'Restaurant removed' });
};
