const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  name: { type: String },
  note: { type: String },
  img: { type: String },
}, { _id: false });

const costBreakdownSchema = new mongoose.Schema({
  transport: { type: Number, default: 0 },
  lodging: { type: Number, default: 0 },
  food: { type: Number, default: 0 },
  activities: { type: Number, default: 0 },
}, { _id: false });

const recentActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: { type: String, required: true },
  dates: { type: String },
  planned_budget: { type: Number, default: 0 },
  actual_cost: { type: Number, default: 0 },
  transport: [{ type: String }],
  places_visited: [placeSchema],
  summary: { type: String },
  cost_breakdown: costBreakdownSchema,
  rating: { type: Number },
  feedback: { type: String },
  status: { type: String, default: 'completed' },
  icon: { type: String, default: '✈️' },
}, {
  timestamps: true,
  collection: 'recent_activities',
});

module.exports = mongoose.model('RecentActivity', recentActivitySchema);


