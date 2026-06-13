const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 4.0
  },
  amenities: [{
    type: String
  }],
  available: {
    type: Boolean,
    default: true
  },
  rooms: {
    type: Number,
    default: 50
  },
  roomsAvailable: {
    type: Number,
    default: 50
  },
  description: {
    type: String
  },
  images: [{
    type: String
  }]
}, {
  timestamps: true,
  collection: 'hotels'
});

// Indexes
hotelSchema.index({ city: 1 });
hotelSchema.index({ location: 1 });
hotelSchema.index({ available: 1 });

module.exports = mongoose.model('Hotel', hotelSchema);

