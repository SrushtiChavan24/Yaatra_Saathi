# Webhook Setup Guide for Twilio WhatsApp

## ✅ Step 1: Credentials Added

Your Twilio credentials have been added to `.env`:
- ✅ TWILIO_ACCOUNT_SID
- ✅ TWILIO_AUTH_TOKEN  
- ✅ TWILIO_WHATSAPP_NUMBER
- ✅ WHATSAPP_PROVIDER

## 📡 Step 2: Set Up ngrok Webhook

### Option A: If ngrok is installed

1. **Start your backend server** (if not already running):
   ```bash
   npm start
   ```

2. **In a NEW terminal window**, run ngrok:
   ```bash
   ngrok http 5000
   ```

3. **Copy the HTTPS URL** from ngrok output:
   ```
   Forwarding  https://abc123.ngrok.io -> http://localhost:5000
   ```

4. **Configure in Twilio Console:**
   - Go to: https://console.twilio.com/us1/develop/sms/sandbox
   - Find "When a message comes in"
   - Set URL to: `https://abc123.ngrok.io/api/whatsapp/webhook`
   - Set HTTP method: `POST`
   - Click **Save**

### Option B: If ngrok is NOT installed

1. **Download ngrok:**
   - Visit: https://ngrok.com/download
   - Download for Windows
   - Extract to a folder (e.g., `C:\ngrok`)

2. **Add ngrok to PATH** (optional):
   - Or run from the ngrok folder: `.\ngrok.exe http 5000`

3. **Run ngrok:**
   ```bash
   ngrok http 5000
   ```

4. **Copy the HTTPS URL** and configure in Twilio Console (same as Option A)

### Option C: Using npx (No installation needed)

```bash
npx ngrok http 5000
```

## 🧪 Step 3: Test the Webhook

1. **Send a WhatsApp message** to: `+1 415 523 8886`
2. **Check your server logs** - you should see:
   ```
   Incoming WhatsApp message from +1234567890: Your message
   ```
3. **You should receive an AI response** automatically!

## 📋 Webhook URL Format

Your webhook URL should be:
```
https://your-ngrok-url.ngrok.io/api/whatsapp/webhook
```

**Important:** 
- Use HTTPS (not HTTP)
- Include `/api/whatsapp/webhook` at the end
- Method must be POST

## 🔍 Verify Webhook is Working

1. **Check ngrok web interface:**
   - Open: http://localhost:4040
   - You'll see all requests to your webhook

2. **Check server logs:**
   - Look for "Incoming WhatsApp message" logs
   - Check for any errors

3. **Test with a message:**
   - Send "Hello" to `+1 415 523 8886`
   - Should receive AI response

## 🐛 Troubleshooting

### ngrok not found
- Install ngrok: https://ngrok.com/download
- Or use: `npx ngrok http 5000`

### Webhook not receiving messages
- ✅ Check ngrok is running
- ✅ Verify webhook URL in Twilio Console
- ✅ Check server is running (`npm start`)
- ✅ Verify URL format: `https://...ngrok.io/api/whatsapp/webhook`

### Server not responding
- ✅ Check server logs for errors
- ✅ Verify MongoDB connection
- ✅ Check `.env` file has correct credentials

## 📝 Quick Commands

```bash
# Start server
npm start

# Start ngrok (in separate terminal)
ngrok http 5000

# Or use npx
npx ngrok http 5000
```

## ✅ Checklist

- [x] Credentials added to `.env`
- [ ] ngrok installed/running
- [ ] Backend server running on port 5000
- [ ] Webhook URL configured in Twilio Console
- [ ] Test message sent and received

## 🎯 Next Steps

Once webhook is configured:
1. Send a test message to `+1 415 523 8886`
2. Verify AI response is received
3. Check MongoDB for saved messages
4. Test sending notifications via API

Your WhatsApp integration is ready! 🚀

