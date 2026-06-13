# History Tracking System

This document explains the MongoDB history tracking system for Yaatra Saathi.

## Overview

The system tracks four types of history:
1. **WhatsApp Messages** - All WhatsApp conversations
2. **AI Chat Logs** - AI chatbot conversations
3. **Bookings** - All booking transactions
4. **Payments** - All payment transactions

## Database Models

### WhatsAppMessage
- Stores all WhatsApp messages (inbound and outbound)
- Links to User by userId
- Tracks message status, type, and metadata

### ChatLog
- Stores AI chatbot conversations
- Supports multiple messages per session
- Tracks source (web, whatsapp, mobile)

### Booking
- Stores booking transactions
- Links items, payments, and user
- Tracks booking status

### Payment
- Stores payment transactions
- Links to bookings and users
- Tracks payment status and refunds

## API Endpoints

### Get Complete User History
```
GET /api/history/user/:userId
Query params:
  - type: whatsapp|chat|bookings|payments (optional, returns all if not specified)
  - limit: number of results (default: 50)
  - page: page number (default: 1)
```

### Get WhatsApp History
```
GET /api/history/whatsapp/:userId
Query params:
  - phoneNumber: filter by phone number (optional)
  - limit: number of results (default: 100)
  - page: page number (default: 1)
```

### Get Chat History
```
GET /api/history/chat/:userId
Query params:
  - sessionId: filter by session (optional)
  - limit: number of results (default: 100)
  - page: page number (default: 1)
```

### Get Booking History
```
GET /api/history/bookings/:userId
Query params:
  - status: filter by status (optional)
  - limit: number of results (default: 50)
  - page: page number (default: 1)
```

### Get Payment History
```
GET /api/history/payments/:userId
Query params:
  - status: filter by status (optional)
  - limit: number of results (default: 50)
  - page: page number (default: 1)
```

## Usage Examples

### Save WhatsApp Message
```javascript
const { saveIncomingMessage } = require('./controllers/whatsappController');

await saveIncomingMessage({
  phoneNumber: '+1234567890',
  messageId: 'msg_123',
  content: 'Hello',
  timestamp: new Date()
});
```

### Save AI Chat
```javascript
const { saveAIChatFromWhatsApp } = require('./controllers/whatsappController');

await saveAIChatFromWhatsApp({
  userId: 'user_id',
  phoneNumber: '+1234567890',
  userMessage: 'Plan a trip to Goa',
  aiResponse: 'I can help you plan a trip to Goa...',
  sessionId: 'session_123'
});
```

### Create Booking
```javascript
const { createBooking } = require('./controllers/bookingController');

await createBooking({
  userId: 'user_id',
  items: [
    {
      itemId: 'hotel_1',
      type: 'hotel',
      title: 'Beach Resort',
      price: 5000,
      quantity: 2
    }
  ],
  subtotal: 10000,
  total: 10000,
  paymentMethod: 'upi',
  paymentId: 'pay_123'
});
```

### Create Payment
```javascript
const { createPayment } = require('./controllers/paymentController');

await createPayment({
  userId: 'user_id',
  bookingId: 'BK123',
  amount: 10000,
  paymentMethod: 'upi',
  paymentDetails: {
    upiId: 'user@paytm'
  },
  transactionId: 'txn_123'
});
```

## Automatic Tracking

The system automatically tracks:
- ✅ WhatsApp messages (via webhook)
- ✅ AI chat conversations (via /chat endpoint)
- ✅ Bookings (via booking creation)
- ✅ Payments (via payment creation)

## Indexes

All models have optimized indexes for:
- User-based queries
- Time-based sorting
- Status filtering
- Session tracking

## Data Retention

Consider implementing:
- Archive old messages (> 1 year)
- Compress historical data
- Set up data retention policies
- Regular backups

## Security

- All endpoints require user authentication
- User can only access their own history
- Sensitive payment data is encrypted
- Audit logs for admin access

