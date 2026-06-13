# WhatsApp Integration Setup Guide

## 🆓 Free WhatsApp Integration Options

### Option 1: whatsapp-web.js (Recommended - FREE)

This is a **completely free** solution that uses WhatsApp Web API.

#### Installation

```bash
cd backend
npm install whatsapp-web.js
```

#### Setup Steps

1. **Install dependencies:**
   ```bash
   npm install whatsapp-web.js qrcode-terminal
   ```

2. **Set environment variable:**
   ```bash
   # In backend/.env
   WHATSAPP_PROVIDER=whatsapp-web
   ```

3. **Start the backend server:**
   ```bash
   npm start
   ```

4. **Scan QR Code:**
   - When the server starts, a QR code will appear in the console
   - Open WhatsApp on your phone
   - Go to Settings > Linked Devices
   - Tap "Link a Device"
   - Scan the QR code shown in the console
   - Once linked, the bot will be ready to receive messages

#### How It Works

- The bot uses your personal WhatsApp number
- Messages sent to your number will be received by the bot
- The bot can respond automatically using AI
- All messages are processed through the same chat API

#### Features

✅ **Completely FREE** - No API costs  
✅ **Full functionality** - Send/receive messages  
✅ **AI integration** - Uses your existing chatbot  
✅ **Cart support** - Users can add items via WhatsApp  
✅ **Booking support** - Full booking flow via WhatsApp  

#### Limitations

- Requires keeping the server running
- QR code needs to be scanned once
- Uses your personal WhatsApp number
- Not suitable for high-volume production (use Business API for that)

### Option 2: WhatsApp Business API (For Production)

For production use with high volume, consider WhatsApp Business API:

1. Register at https://developers.facebook.com/
2. Create a WhatsApp Business Account
3. Get API credentials
4. Set environment variables:
   ```
   WHATSAPP_PROVIDER=business-api
   WHATSAPP_API_TOKEN=your_token
   WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
   ```

### Option 3: Twilio (Paid)

If you prefer Twilio (paid service):

1. Sign up at https://www.twilio.com/
2. Get Account SID and Auth Token
3. Set environment variables:
   ```
   WHATSAPP_PROVIDER=twilio
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
   ```

## 🔧 Configuration

### Environment Variables

Add to `backend/.env`:

```env
# WhatsApp Provider (whatsapp-web, business-api, or twilio)
WHATSAPP_PROVIDER=whatsapp-web

# For WhatsApp Business API
WHATSAPP_API_TOKEN=your_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id

# For Twilio
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

## 📱 Usage

### Sending Messages via WhatsApp

The bot automatically responds to messages sent to your WhatsApp number. Users can:

1. **Book flights:** "Add to cart pune to goa flight"
2. **Book hotels:** "Book hotel in goa"
3. **Book trains:** "Add train from mumbai to delhi"
4. **Book buses:** "Book bus pune to goa"
5. **Book destinations:** "Book destination package for goa"

### Webhook Setup (for Business API/Twilio)

If using Business API or Twilio, set up webhook:

1. **For local development:**
   ```bash
   # Use ngrok
   ngrok http 5000
   ```

2. **Set webhook URL:**
   - Business API: `https://your-ngrok-url.ngrok-free.app/api/whatsapp/webhook`
   - Twilio: `https://your-ngrok-url.ngrok-free.app/api/whatsapp/webhook`

## 🧪 Testing

### Test WhatsApp Integration

1. Start the backend server
2. Scan QR code (for whatsapp-web.js)
3. Send a test message to your WhatsApp number
4. Bot should respond automatically

### Test Booking Flow

1. Send: "Add to cart pune to goa flight"
2. Bot should add flight to cart
3. Bot should respond with confirmation
4. Check booking in admin panel

## 📝 Notes

- **whatsapp-web.js** stores session in `backend/whatsapp-session/` directory
- Keep the server running for WhatsApp to work
- QR code expires after a few minutes - restart server to get new one
- For production, consider using WhatsApp Business API for better reliability

## 🐛 Troubleshooting

### QR Code Not Appearing
- Check console for errors
- Ensure `whatsapp-web.js` is installed
- Try restarting the server

### Messages Not Received
- Verify QR code is scanned
- Check if session is active
- Review server logs for errors

### Bot Not Responding
- Check if Python AI backend is running
- Verify chat API is accessible
- Check environment variables

## 🔐 Security

- Never commit session files to git
- Add `whatsapp-session/` to `.gitignore`
- Use environment variables for sensitive data
- Regularly review message logs

