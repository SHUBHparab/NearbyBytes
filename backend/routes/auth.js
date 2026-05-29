const express = require('express');
const router = express.Router();
const { register, login, profile, dashboardStats, getFavorites, toggleFavorite } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, profile);
router.get('/dashboard', protect, dashboardStats);
router.get('/favorites', protect, getFavorites);
router.post('/favorites/:id', protect, toggleFavorite);

module.exports = router;
