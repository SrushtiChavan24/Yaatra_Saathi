const mongoose = require('mongoose');

const savedProfileSchema = new mongoose.Schema({
  name: { type: String },
  age: { type: Number },
  notes: { type: String },
  relation: { type: String },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const tripSummarySchema = new mongoose.Schema({
  tripId: { type: String },
  title: { type: String },
  status: { type: String },
  startDate: { type: Date },
  endDate: { type: Date }
}, { _id: true });

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    first: { type: String },
    middle: { type: String },
    last: { type: String }
  },
  dob: {
    type: Date
  },
  gender: {
    type: String
  },
  avatarUrl: {
    type: String
  },
  address: {
    line1: { type: String },
    line2: { type: String },
    landmark: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    country: { type: String }
  },
  preferences: {
    language: { type: String },
    currency: { type: String },
    favoriteTravelType: { type: String },
    occupation: { type: String }
  },
  auth: {
    provider: { type: String },
    lastLogin: { type: Date },
    createdAt: { type: Date, default: Date.now }
  },
  savedProfiles: [savedProfileSchema],
  tripsSummary: [tripSummarySchema],
  ecoTokens: {
    balance: { type: Number, default: 0 },
    historyCount: { type: Number, default: 0 }
  },
  wallet: {
    balance: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  collection: 'user'
});

module.exports = mongoose.model('User', userSchema);

