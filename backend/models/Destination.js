const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  includes: [{
    type: String
  }],
  description: {
    type: String
  },
  available: {
    type: Boolean,
    default: true
  },
  images: [{
    type: String
  }],
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 4.0
  }
}, {
  timestamps: true,
  collection: 'destinations'
});

// Indexes
destinationSchema.index({ location: 1 });
destinationSchema.index({ available: 1 });

module.exports = mongoose.model('Destination', destinationSchema);

