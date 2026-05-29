const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  cuisine: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  priceRange: { type: String, enum: ['$', '$$', '$$$', '$$$$'], default: '$$' },
  isVeg: { type: Boolean, default: false },
  openNow: { type: Boolean, default: true },
  fastFood: { type: Boolean, default: false },
  address: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
  },
  image: { type: String, default: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=900&q=80' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approved: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  verified: { type: Boolean, default: false },
  menuItems: [
    {
      name: String,
      category: String,
      price: Number,
      description: String,
      vegetarian: Boolean,
    },
  ],
  deliveryLink: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

restaurantSchema.index({ location: '2dsphere' });
module.exports = mongoose.model('Restaurant', restaurantSchema);
