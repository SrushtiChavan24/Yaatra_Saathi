const mongoose = require('mongoose');

const bookingItemSchema = new mongoose.Schema({
  itemId: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['hotel', 'flight', 'train', 'bus', 'travel-package', 'spiritual-package', 'destination'],
    required: true 
  },
  title: { type: String, required: true },
  subtitle: { type: String },
  quantity: { type: Number, default: 1 },
  price: { type: Number, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: true });

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  bookingId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  items: [bookingItemSchema],
  subtotal: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true
  },
  couponCode: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'refunded'],
    default: 'pending',
    index: true
  },
  paymentMethod: {
    type: String,
    enum: ['upi', 'card', 'netbanking', 'wallet'],
    required: true
  },
  paymentId: {
    type: String
  },
  bookingDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  travelDate: {
    type: Date
  },
  notes: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  collection: 'bookings'
});

// Indexes
bookingSchema.index({ userId: 1, bookingDate: -1 });
bookingSchema.index({ status: 1, bookingDate: -1 });
bookingSchema.index({ paymentId: 1 });

module.exports = mongoose.model('Booking', bookingSchema);

