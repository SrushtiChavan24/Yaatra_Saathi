const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema({
  trainName: {
    type: String,
    required: true
  },
  trainNumber: {
    type: String,
    required: true,
    unique: true
  },
  from: {
    type: String,
    required: true
  },
  to: {
    type: String,
    required: true
  },
  departureTime: {
    type: String,
    required: true
  },
  arrivalTime: {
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
  class: {
    type: String,
    enum: ['AC 1 Tier', 'AC 2 Tier', 'AC 3 Tier', 'AC Chair Car', 'Sleeper', 'General'],
    default: 'AC 3 Tier'
  },
  available: {
    type: Boolean,
    default: true
  },
  seatsAvailable: {
    type: Number,
    default: 50
  }
}, {
  timestamps: true,
  collection: 'trains'
});

// Indexes for faster search
trainSchema.index({ from: 1, to: 1 });
trainSchema.index({ trainNumber: 1 });

module.exports = mongoose.model('Train', trainSchema);

