# Quick Start: Twilio WhatsApp Integration

## ✅ Installation Complete!

Twilio has been installed. Follow these steps to get started:

## Step 1: Set Up Environment Variables

1. Copy `.env.example` to `.env` (if you don't have one):
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Twilio credentials:
   ```env
   TWILIO_ACCOUNT_SID=AC4f697c0940b989fb27a6f5fafc7de516
   TWILIO_AUTH_TOKEN=your_actual_auth_token_here
   TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
   WHATSAPP_PROVIDER=twilio
   ```

   **Get your Auth Token from:** https://console.twilio.com/

## Step 2: Join Twilio WhatsApp Sandbox

1. Open WhatsApp on your phone
2. Send a message to: **+1 415 523 8886**
3. Send the join code from your Twilio Console
4. You'll receive a confirmation message

## Step 3: Set Up Webhook (Development)

### Option A: Using ngrok (Recommended for testing)

1. Install ngrok: https://ngrok.com/download
2. Start your backend server:
   ```bash
   npm start
   ```
3. In another terminal, start ngrok:
   ```bash
   ngrok http 5000
   ```
4. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
5. In Twilio Console:
   - Go to: https://console.twilio.com/us1/develop/sms/sandbox
   - Set "When a message comes in" to: `https://abc123.ngrok.io/api/whatsapp/webhook`
   - Set HTTP method to: `POST`
   - Click "Save"

### Option B: Using localtunnel (Alternative)

```bash
npx localtunnel --port 5000
```

## Step 4: Test It!

### Test 1: Send a Message
```bash
node send_whatsapp.js +1234567890 "Hello from Yaatra Saathi!"
```
Replace `+1234567890` with your phone number.

### Test 2: Receive and Auto-Reply
1. Send a WhatsApp message to `+1 415 523 8886`
2. The AI chatbot should automatically respond!
3. Check your server logs to see the conversation

## How It Works

1. **User sends message** → Twilio receives it
2. **Twilio sends webhook** → Your server at `/api/whatsapp/webhook`
3. **Server processes** → Gets AI response from `/chat` endpoint
4. **Server responds** → Sends TwiML XML back to Twilio
5. **Twilio delivers** → User receives AI response
6. **History saved** → All messages saved to MongoDB

## API Endpoints

### Send Notification
```bash
curl -X POST http://localhost:5000/api/whatsapp/send \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_id",
    "phoneNumber": "+1234567890",
    "message": "Your booking is confirmed!"
  }'
```

### Webhook (Automatic)
Twilio automatically calls: `POST /api/whatsapp/webhook`

## Troubleshooting

**"WhatsApp is not enabled"**
- Make sure you joined the Twilio Sandbox
- Verify your phone number in Twilio Console

**Webhook not working**
- Check ngrok is running
- Verify webhook URL in Twilio Console
- Check server logs: `npm start`

**Messages not saving**
- Check MongoDB is running
- Verify user exists with matching phone number
- Check server logs for errors

## Next Steps

1. ✅ Twilio installed
2. ⏳ Add credentials to `.env`
3. ⏳ Join Twilio Sandbox
4. ⏳ Set up webhook URL
5. ⏳ Test sending/receiving messages
6. ⏳ Customize AI responses

## Need Help?

- See `TWILIO_SETUP.md` for detailed setup
- Check Twilio Console: https://console.twilio.com/
- Review server logs for errors

