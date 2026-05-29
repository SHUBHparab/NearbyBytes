const express = require('express');
const router = express.Router();
const { listNearby, getRestaurant, addReview, bookTable } = require('../controllers/restaurantController');
const { protect } = require('../middleware/auth');

router.get('/', listNearby);
router.get('/:id', getRestaurant);
router.post('/:id/reviews', protect, addReview);
router.post('/:id/book', protect, bookTable);

module.exports = router;
