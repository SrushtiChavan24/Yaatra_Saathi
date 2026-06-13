# WhatsApp Integration Setup Guide

This guide explains how to set up WhatsApp integration for Yaatra Saathi.

## Overview

The WhatsApp integration supports three providers:
1. **Twilio WhatsApp API** (Recommended for quick setup)
2. **WhatsApp Business API** (Official, requires Facebook Business verification)
3. **whatsapp-web.js** (For testing/development only)

## Option 1: Twilio WhatsApp API (Recommended)

### Setup Steps:

1. **Sign up for Twilio**
   - Go to https://www.twilio.com/
   - Create an account and verify your phone number
   - Get your Account SID and Auth Token from the dashboard

2. **Enable WhatsApp Sandbox**
   - Go to Twilio Console > Messaging > Try it out > Send a WhatsApp message
   - Follow instructions to join the sandbox (send "join [code]" to the Twilio number)
   - Or upgrade to a production WhatsApp number

3. **Set Environment Variables**
   Add to your `.env` file:
   ```
   WHATSAPP_PROVIDER=twilio
   TWILIO_ACCOUNT_SID=your_account_sid
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
   ```

4. **Test the Integration**
   ```bash
   curl -X POST http://localhost:5000/api/whatsapp/send \
     -H "Content-Type: application/json" \
     -d '{
       "userId": "user_id",
       "phoneNumber": "+1234567890",
       "message": "Hello from Yaatra Saathi!"
     }'
   ```

## Option 2: WhatsApp Business API

### Setup Steps:

1. **Create Facebook Business Account**
   - Go to https://business.facebook.com/
   - Create a business account
   - Verify your business

2. **Set up WhatsApp Business Account**
   - Go to https://developers.facebook.com/
   - Create a new app
   - Add WhatsApp product
   - Complete business verification

3. **Get API Credentials**
   - Get your API Token
   - Get your Phone Number ID
   - Set up webhook verification token

4. **Set Environment Variables**
   Add to your `.env` file:
   ```
   WHATSAPP_PROVIDER=business-api
   WHATSAPP_API_TOKEN=your_api_token
   WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
   WHATSAPP_VERIFY_TOKEN=your_verify_token
   ```

5. **Configure Webhook**
   - Set webhook URL: `https://yourdomain.com/api/whatsapp/webhook`
   - Subscribe to message events
   - Verify webhook with your verify token

## Option 3: whatsapp-web.js (Development Only)

### Setup Steps:

1. **Install Dependencies**
   ```bash
   npm install whatsapp-web.js qrcode-terminal
   ```

2. **Set Environment Variables**
   ```
   WHATSAPP_PROVIDER=whatsapp-web
   ```

3. **Note**: This requires QR code scanning and is not suitable for production.

## API Endpoints

### Send Notification
```
POST /api/whatsapp/send
Body: {
  "userId": "user_id",
  "phoneNumber": "+1234567890",
  "message": "Your message here",
  "type": "notification"
}
```

### Webhook (Incoming Messages)
```
POST /api/whatsapp/webhook
Body: {
  "from": "+1234567890",
  "body": "User message",
  "messageId": "msg_id",
  "type": "text"
}
```

### Webhook Verification
```
GET /api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=YOUR_TOKEN&hub.challenge=CHALLENGE
```

## Features

- ✅ Send text messages
- ✅ Receive incoming messages
- ✅ AI chatbot integration
- ✅ Message history tracking
- ✅ Notification system
- ✅ Webhook support

## Testing

Use the mock provider for testing without API credentials:
```
WHATSAPP_PROVIDER=mock
```

This will log messages to console without actually sending them.

## Security Notes

- Never commit API credentials to version control
- Use environment variables for all sensitive data
- Implement rate limiting for production
- Validate webhook signatures
- Use HTTPS for webhook endpoints

## Support

For issues or questions, check:
- Twilio Docs: https://www.twilio.com/docs/whatsapp
- WhatsApp Business API: https://developers.facebook.com/docs/whatsapp

