const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  operator: {
    type: String,
    required: true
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
  type: {
    type: String,
    enum: ['AC Sleeper', 'AC Semi-Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater'],
    default: 'AC Sleeper'
  },
  available: {
    type: Boolean,
    default: true
  },
  seatsAvailable: {
    type: Number,
    default: 40
  }
}, {
  timestamps: true,
  collection: 'buses'
});

// Indexes for faster search
busSchema.index({ from: 1, to: 1 });
busSchema.index({ operator: 1 });

module.exports = mongoose.model('Bus', busSchema);

