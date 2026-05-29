const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { createRestaurant, myRestaurant, updateMyRestaurant, addMenuItem, bookings } = require('../controllers/ownerController');

router.use(protect, requireRole('owner'));
router.post('/restaurant', createRestaurant);
router.get('/restaurant', myRestaurant);
router.put('/restaurant', updateMyRestaurant);
router.post('/restaurant/menu', addMenuItem);
router.get('/bookings', bookings);

module.exports = router;
