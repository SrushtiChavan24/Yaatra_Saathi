const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  text: { type: String, required: true },
  time: { type: Date, default: Date.now },
  source: { type: String, enum: ['web', 'whatsapp', 'mobile'], default: 'web' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: true });

const chatLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  sessionId: {
    type: String,
    required: true
  },
  messages: [messageSchema],
  intentTags: [{
    type: String
  }],
  metadata: {
    source: { type: String, enum: ['web', 'whatsapp', 'mobile'], default: 'web' },
    phoneNumber: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String }
  }
}, {
  timestamps: true,
  collection: 'chat_logs'
});

// Indexes for efficient queries
chatLogSchema.index({ userId: 1, createdAt: -1 });
chatLogSchema.index({ sessionId: 1 });

module.exports = mongoose.model('ChatLog', chatLogSchema);

