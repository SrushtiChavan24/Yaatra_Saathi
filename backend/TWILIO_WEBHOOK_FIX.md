# Twilio Webhook Configuration Fix

## Issue
Twilio is showing "Configure your WhatsApp Sandbox's Inbound URL" message instead of AI responses.

## Solution

### Step 1: Get Your ngrok URL
1. Run `ngrok http 5000` in a terminal
2. Copy the HTTPS URL (e.g., `https://abc123.ngrok-free.app`)

### Step 2: Configure in Twilio Console
1. Go to: https://console.twilio.com/us1/develop/sms/sandbox
2. Find "When a message comes in"
3. Set URL to: `https://your-ngrok-url.ngrok-free.app/api/whatsapp/webhook`
4. Set HTTP method: `POST`
5. Click **Save**

### Step 3: Verify Webhook is Working
1. Check your backend server logs - you should see:
   ```
   Incoming WhatsApp message from +1234567890: Hi
   ```
2. The webhook should respond with TwiML XML

### Step 4: Test
1. Send a message to `+1 415 523 8886`
2. You should receive an AI response

## Troubleshooting

### Still seeing "Configure your WhatsApp Sandbox's Inbound URL"
- ✅ Check ngrok is running
- ✅ Verify webhook URL in Twilio Console matches ngrok URL
- ✅ Check backend server is running on port 5000
- ✅ Check server logs for webhook requests
- ✅ Verify `/api/whatsapp/webhook` route exists

### Webhook not receiving messages
- Check ngrok web interface: http://localhost:4040
- Verify Twilio is sending POST requests
- Check server logs for errors

### AI not responding
- Check Python AI server is running (port 3333)
- Check `PYTHON_AI_URL` in `.env`
- Check backend logs for AI API errors

## Current Webhook Handler

The webhook handler in `backend/controllers/whatsappController.js`:
- Receives Twilio form data
- Extracts phone number and message
- Finds user by phone number
- Gets AI response from Python API or fallback
- Responds with TwiML XML

## Important Notes

- Twilio requires TwiML XML response format
- Webhook must respond within 15 seconds
- Use ngrok for local development
- For production, use a permanent HTTPS URL

