const mongoose = require('mongoose');

const ecoTokenSubmissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  submissionType: {
    type: String,
    enum: ['eco_activity', 'carbon_offset', 'sustainable_choice', 'other'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  location: {
    type: String
  },
  date: {
    type: Date,
    required: true
  },
  tokensRequested: {
    type: Number,
    required: true,
    min: 0
  },
  evidence: {
    type: String, // URL or file path
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  reviewNotes: {
    type: String
  },
  tokensAwarded: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  collection: 'ecotoken_submissions'
});

const userEcoTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  totalTokens: {
    type: Number,
    default: 0,
    min: 0
  },
  tokensEarned: {
    type: Number,
    default: 0
  },
  tokensSpent: {
    type: Number,
    default: 0
  },
  tokensConverted: {
    type: Number,
    default: 0
  },
  conversionRate: {
    type: Number,
    default: 10 // 10 tokens = ₹1
  },
  level: {
    type: String,
    default: 'Getting Started'
  },
  badges: [{
    badgeId: String,
    earnedAt: Date
  }],
  history: [{
    type: {
      type: String,
      enum: ['earned', 'spent', 'converted', 'awarded', 'redeemed']
    },
    amount: Number,
    description: String,
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EcoTokenSubmission'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  collection: 'user_ecotokens'
});

module.exports = {
  EcoTokenSubmission: mongoose.model('EcoTokenSubmission', ecoTokenSubmissionSchema),
  UserEcoToken: mongoose.model('UserEcoToken', userEcoTokenSchema)
};

