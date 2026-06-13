/**
 * Send WhatsApp Message Script
 * 
 * Usage: node send_whatsapp.js
 * 
 * This script demonstrates how to send a WhatsApp message via Twilio
 */

require('dotenv').config();
const twilio = require('twilio');

// Get Twilio credentials from environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

if (!accountSid || !authToken) {
  console.error('Error: TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN must be set in .env file');
  process.exit(1);
}

// Initialize Twilio client
const client = twilio(accountSid, authToken);

/**
 * Send a WhatsApp message
 * @param {string} toPhoneNumber - Recipient phone number (with country code, e.g., +1234567890)
 * @param {string} message - Message content
 */
async function sendWhatsAppMessage(toPhoneNumber, message) {
  try {
    // Format phone number
    const toNumber = toPhoneNumber.startsWith('whatsapp:') 
      ? toPhoneNumber 
      : `whatsapp:${toPhoneNumber}`;
    
    const fromNumberFormatted = fromNumber.startsWith('whatsapp:') 
      ? fromNumber 
      : `whatsapp:${fromNumber}`;

    console.log(`Sending message from ${fromNumberFormatted} to ${toNumber}...`);

    // Send message
    const twilioMessage = await client.messages.create({
      from: fromNumberFormatted,
      to: toNumber,
      body: message
    });

    console.log('Message sent successfully!');
    console.log('Message SID:', twilioMessage.sid);
    console.log('Status:', twilioMessage.status);
    console.log('Message body:', twilioMessage.body);

    return twilioMessage;
  } catch (error) {
    console.error('Error sending message:', error.message);
    if (error.code === 21211) {
      console.error('Invalid phone number format. Use format: +1234567890');
    } else if (error.code === 21608) {
      console.error('WhatsApp is not enabled for this number. Join Twilio Sandbox first.');
    }
    throw error;
  }
}

// Example usage
if (require.main === module) {
  // Get recipient and message from command line arguments
  const toPhoneNumber = process.argv[2];
  const message = process.argv[3] || 'Hello from Yaatra Saathi! This is a test message.';

  if (!toPhoneNumber) {
    console.log('Usage: node send_whatsapp.js <phone_number> [message]');
    console.log('Example: node send_whatsapp.js +1234567890 "Hello from Yaatra Saathi!"');
    process.exit(1);
  }

  sendWhatsAppMessage(toPhoneNumber, message)
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to send message:', error);
      process.exit(1);
    });
}

module.exports = { sendWhatsAppMessage };

