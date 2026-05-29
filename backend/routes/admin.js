const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  dashboardStats,
  listUsers,
  createOwner,
  approveUser,
  blockUser,
  listRestaurants,
  createRestaurant,
  updateRestaurant,
  changeApproval,
  toggleRestaurantActive,
  deleteRestaurant,
} = require('../controllers/adminController');

router.use(protect, requireRole('admin'));
router.get('/stats', dashboardStats);
router.get('/users', listUsers);
router.post('/users', createOwner);
router.put('/users/:id/approve', approveUser);
router.put('/users/:id/block', blockUser);
router.get('/restaurants', listRestaurants);
router.post('/restaurants', createRestaurant);
router.put('/restaurants/:id', updateRestaurant);
router.put('/restaurants/:id/approve', changeApproval);
router.put('/restaurants/:id/active', toggleRestaurantActive);
router.delete('/restaurants/:id', deleteRestaurant);

module.exports = router;
