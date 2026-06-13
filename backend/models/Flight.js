const mongoose = require('mongoose');

const segmentSchema = new mongoose.Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  airline: { type: String },
  flightNumber: { type: String },
  departureTime: { type: Date },
  arrivalTime: { type: Date },
  duration: { type: String }
}, { _id: true });

const flightSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip'
  },
  pnr: {
    type: String,
    required: true,
    unique: true
  },
  segments: [segmentSchema],
  price: {
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' }
  }
}, {
  timestamps: true,
  collection: 'flights'
});

module.exports = mongoose.model('Flight', flightSchema);

