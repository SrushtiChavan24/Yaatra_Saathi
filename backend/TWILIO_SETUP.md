# Twilio WhatsApp Integration Setup

This guide will help you set up Twilio WhatsApp integration for Yaatra Saathi.

## Prerequisites

- Twilio account with Account SID and Auth Token
- WhatsApp enabled on your Twilio account
- Node.js backend server running

## Step 1: Install Dependencies

```bash
cd backend
npm install twilio
```

## Step 2: Configure Environment Variables

Add the following to your `backend/.env` file:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=AC4f697c0940b989fb27a6f5fafc7de516
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
WHATSAPP_PROVIDER=twilio
```

**Important:** 
- Replace `your_auth_token_here` with your actual Twilio Auth Token
- The WhatsApp number `+14155238886` is Twilio's sandbox number
- For production, you'll need to get your own WhatsApp Business number

## Step 3: Join Twilio WhatsApp Sandbox

Before you can receive messages, you need to join the Twilio Sandbox:

1. Send a WhatsApp message to `+1 415 523 8886`
2. Send the join code provided in your Twilio console
3. You'll receive a confirmation message

## Step 4: Configure Webhook URL

### For Development (using ngrok):

1. Install ngrok: https://ngrok.com/download
2. Start your backend server: `npm start`
3. In another terminal, run: `ngrok http 5000`
4. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
5. In Twilio Console:
   - Go to Messaging > Settings > WhatsApp Sandbox Settings
   - Set Webhook URL: `https://abc123.ngrok.io/api/whatsapp/webhook`
   - Set HTTP Method: `POST`
   - Save

### For Production:

1. Deploy your backend server
2. Set webhook URL to: `https://yourdomain.com/api/whatsapp/webhook`
3. Ensure HTTPS is enabled

## Step 5: Test the Integration

### Test Sending a Message

```bash
node send_whatsapp.js +1234567890 "Hello from Yaatra Saathi!"
```

Replace `+1234567890` with your phone number (include country code).

### Test Receiving Messages

1. Send a WhatsApp message to your Twilio sandbox number
2. The webhook should receive it and respond with AI chatbot
3. Check your server logs for incoming messages

## API Endpoints

### Send Notification
```
POST /api/whatsapp/send
Content-Type: application/json

{
  "userId": "user_id",
  "phoneNumber": "+1234567890",
  "message": "Your booking is confirmed!"
}
```

### Webhook (Automatic)
```
POST /api/whatsapp/webhook
Content-Type: application/x-www-form-urlencoded

Twilio automatically sends webhook requests here when messages are received.
```

## How It Works

1. **Incoming Messages:**
   - User sends WhatsApp message to Twilio number
   - Twilio sends webhook to `/api/whatsapp/webhook`
   - Server processes message, gets AI response
   - Server responds with TwiML XML
   - Twilio sends AI response back to user

2. **Outgoing Messages:**
   - Server calls `/api/whatsapp/send` endpoint
   - Uses Twilio SDK to send message
   - Message is delivered via WhatsApp

3. **History Tracking:**
   - All messages are saved to MongoDB
   - WhatsApp messages saved to `WhatsAppMessage` collection
   - AI conversations saved to `ChatLog` collection

## AI Chatbot Integration

The system automatically:
- Receives user messages via webhook
- Calls your AI chatbot service (`/chat` endpoint)
- Sends AI response back to user
- Saves conversation history

To customize AI responses, update `getAIResponse()` in `backend/services/whatsappService.js`.

## Troubleshooting

### Error: "WhatsApp is not enabled"
- Make sure you've joined the Twilio Sandbox
- Check that your phone number is verified

### Error: "Invalid phone number"
- Use format: `+1234567890` (with country code)
- Remove spaces and special characters

### Webhook not receiving messages
- Check ngrok is running (for development)
- Verify webhook URL in Twilio console
- Check server logs for errors
- Ensure server is accessible from internet

### Messages not being saved
- Check MongoDB connection
- Verify user exists in database with matching phone number
- Check server logs for database errors

## Production Checklist

- [ ] Get production WhatsApp Business number from Twilio
- [ ] Update `TWILIO_WHATSAPP_NUMBER` in `.env`
- [ ] Set up HTTPS for webhook URL
- [ ] Configure proper error handling
- [ ] Set up monitoring and logging
- [ ] Test end-to-end message flow
- [ ] Set up rate limiting
- [ ] Configure message templates (for business use)

## Support

- Twilio Docs: https://www.twilio.com/docs/whatsapp
- Twilio Console: https://console.twilio.com/
- For issues, check server logs and Twilio console logs

