const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  name: { type: String },
  profileRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { _id: true });

const activitySchema = new mongoose.Schema({
  title: { type: String },
  description: { type: String },
  time: { type: String },
  location: { type: String },
  cost: { type: Number }
}, { _id: true });

const daySchema = new mongoose.Schema({
  day: { type: String },
  date: { type: Date },
  activities: [activitySchema]
}, { _id: true });

const bookingSchema = new mongoose.Schema({
  type: { type: String },
  provider: { type: String },
  ref: { type: String }
}, { _id: true });

const tripSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  participants: [participantSchema],
  itinerary: [daySchema],
  status: {
    type: String,
    enum: ['planned', 'confirmed', 'completed', 'cancelled'],
    default: 'planned'
  },
  source: {
    type: String
  },
  estimatedCost: {
    amount: { type: Number },
    currency: { type: String, default: 'INR' }
  },
  isEcoFriendly: {
    type: Boolean,
    default: false
  },
  bookings: [bookingSchema]
}, {
  timestamps: true,
  collection: 'trips'
});

module.exports = mongoose.model('Trip', tripSchema);

