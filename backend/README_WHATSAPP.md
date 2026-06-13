# WhatsApp Integration - Complete Setup Guide

## ✅ What's Been Done

1. ✅ Twilio package installed (`npm install twilio`)
2. ✅ WhatsApp service updated to use Twilio SDK
3. ✅ Webhook handler configured for Twilio format
4. ✅ AI chatbot integration ready
5. ✅ Message history tracking implemented
6. ✅ Test script created (`send_whatsapp.js`)

## 📋 Your Twilio Credentials

Based on your information:
- **Account SID:** `AC4f697c0940b989fb27a6f5fafc7de516`
- **Organization SID:** `ORa22e494fde2a11eb439b76418f1f0a1e`
- **WhatsApp Number:** `+1 415 523 8886` (Sandbox)

## 🔧 Setup Steps

### 1. Add to `.env` file

Add these lines to your `backend/.env` file:

```env
TWILIO_ACCOUNT_SID=AC4f697c0940b989fb27a6f5fafc7de516
TWILIO_AUTH_TOKEN=your_auth_token_from_twilio_console
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
WHATSAPP_PROVIDER=twilio
```

**Get your Auth Token:** https://console.twilio.com/us1/account/keys-credentials/api-keys

### 2. Join Twilio WhatsApp Sandbox

1. Open WhatsApp on your phone
2. Send a message to: **+1 415 523 8886**
3. You'll receive a join code
4. Send the join code back
5. You'll receive confirmation

### 3. Configure Webhook URL

#### For Development (using ngrok):

1. **Install ngrok:** https://ngrok.com/download

2. **Start your backend:**
   ```bash
   cd backend
   npm start
   ```

3. **Start ngrok in another terminal:**
   ```bash
   ngrok http 5000
   ```

4. **Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

5. **Configure in Twilio Console:**
   - Go to: https://console.twilio.com/us1/develop/sms/sandbox
   - Find "When a message comes in"
   - Set URL to: `https://abc123.ngrok.io/api/whatsapp/webhook`
   - Set HTTP method: `POST`
   - Click **Save**

#### For Production:

Set webhook URL to: `https://yourdomain.com/api/whatsapp/webhook`

### 4. Test the Integration

#### Test 1: Send a Message
```bash
cd backend
node send_whatsapp.js +1234567890 "Hello from Yaatra Saathi!"
```
Replace `+1234567890` with your phone number.

#### Test 2: Receive and Auto-Reply
1. Send a WhatsApp message to `+1 415 523 8886`
2. The AI chatbot should automatically respond!
3. Check your server terminal for logs

## 🎯 How It Works

### Incoming Messages Flow:

```
User → WhatsApp → Twilio → Webhook → Your Server
                                         ↓
                                    AI Chatbot
                                         ↓
User ← WhatsApp ← Twilio ← TwiML Response ← Server
```

1. **User sends message** to Twilio WhatsApp number
2. **Twilio receives** and forwards to your webhook
3. **Your server** (`/api/whatsapp/webhook`) receives the message
4. **Server processes:**
   - Finds user by phone number
   - Saves message to MongoDB
   - Gets AI response from `/chat` endpoint
   - Saves conversation history
5. **Server responds** with TwiML XML
6. **Twilio delivers** AI response to user

### Outgoing Messages Flow:

```
Your App → API Call → Twilio SDK → Twilio → WhatsApp → User
```

## 📡 API Endpoints

### Send WhatsApp Notification
```bash
POST /api/whatsapp/send
Content-Type: application/json

{
  "userId": "user_id_here",
  "phoneNumber": "+1234567890",
  "message": "Your booking is confirmed!"
}
```

### Webhook (Automatic - Twilio calls this)
```
POST /api/whatsapp/webhook
Content-Type: application/x-www-form-urlencoded

Twilio automatically sends webhook requests here.
```

## 🤖 AI Chatbot Integration

The system automatically:
- ✅ Receives user messages via webhook
- ✅ Calls your AI chatbot (`/chat` endpoint)
- ✅ Sends AI response back to user
- ✅ Saves conversation history to MongoDB

**Customize AI responses:** Edit `getAIResponse()` in `backend/services/whatsappService.js`

## 💾 History Tracking

All messages are automatically saved:
- **WhatsApp Messages** → `WhatsAppMessage` collection
- **AI Conversations** → `ChatLog` collection
- **Linked to User** → By phone number

## 🐛 Troubleshooting

### "WhatsApp is not enabled"
- Make sure you joined the Twilio Sandbox
- Verify your phone number in Twilio Console

### "Invalid phone number"
- Use format: `+1234567890` (with country code)
- Remove spaces and special characters

### Webhook not receiving messages
- ✅ Check ngrok is running (for development)
- ✅ Verify webhook URL in Twilio Console
- ✅ Check server logs: `npm start`
- ✅ Ensure server is accessible from internet

### Messages not being saved
- ✅ Check MongoDB connection
- ✅ Verify user exists with matching phone number
- ✅ Check server logs for database errors

### AI not responding
- ✅ Check `/chat` endpoint is working
- ✅ Verify `API_BASE_URL` in `.env`
- ✅ Check server logs for AI errors

## 📝 Example Usage

### Send Booking Confirmation
```javascript
const { whatsappAPI } = require('./utils/api');

await whatsappAPI.sendNotification({
  userId: user._id,
  phoneNumber: user.phone,
  message: `Your booking #${bookingId} is confirmed! Total: ₹${total}`
});
```

### Send Trip Reminder
```javascript
await whatsappAPI.sendNotification({
  userId: user._id,
  phoneNumber: user.phone,
  message: `Reminder: Your trip to ${destination} starts tomorrow!`
});
```

## 🚀 Production Checklist

- [ ] Get production WhatsApp Business number from Twilio
- [ ] Update `TWILIO_WHATSAPP_NUMBER` in `.env`
- [ ] Set up HTTPS for webhook URL
- [ ] Configure proper error handling
- [ ] Set up monitoring and logging
- [ ] Test end-to-end message flow
- [ ] Set up rate limiting
- [ ] Configure message templates (for business use)

## 📚 Additional Resources

- **Twilio WhatsApp Docs:** https://www.twilio.com/docs/whatsapp
- **Twilio Console:** https://console.twilio.com/
- **TwiML Reference:** https://www.twilio.com/docs/messaging/twiml
- **Setup Guide:** See `TWILIO_SETUP.md`
- **Quick Start:** See `QUICK_START_WHATSAPP.md`

## ✅ You're All Set!

Your WhatsApp integration is ready. Just:
1. Add credentials to `.env`
2. Join Twilio Sandbox
3. Set up webhook URL
4. Start sending/receiving messages!

The AI chatbot will automatically respond to all incoming messages! 🎉

