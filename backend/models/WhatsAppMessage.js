const mongoose = require('mongoose');

const whatsAppMessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  phoneNumber: {
    type: String,
    required: true,
    index: true
  },
  messageId: {
    type: String,
    unique: true,
    required: true
  },
  direction: {
    type: String,
    enum: ['inbound', 'outbound'],
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'audio', 'video', 'document', 'location', 'button'],
    default: 'text'
  },
  content: {
    type: String,
    required: true
  },
  mediaUrl: {
    type: String
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read', 'failed'],
    default: 'sent'
  },
  isFromAI: {
    type: Boolean,
    default: false
  },
  sessionId: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  collection: 'whatsapp_messages'
});

// Indexes for efficient queries
whatsAppMessageSchema.index({ userId: 1, timestamp: -1 });
whatsAppMessageSchema.index({ phoneNumber: 1, timestamp: -1 });
whatsAppMessageSchema.index({ sessionId: 1 });

module.exports = mongoose.model('WhatsAppMessage', whatsAppMessageSchema);

