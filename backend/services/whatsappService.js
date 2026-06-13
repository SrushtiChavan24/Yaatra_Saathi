/**
 * WhatsApp Service
 * 
 * This service handles WhatsApp integration.
 * 
 * For production, you can use:
 * 1. WhatsApp Business API (official)
 * 2. Twilio API for WhatsApp
 * 3. whatsapp-web.js (for personal use/testing)
 * 
 * SETUP INSTRUCTIONS:
 * 
 * Option 1: WhatsApp Business API (Recommended for production)
 * - Register at https://developers.facebook.com/
 * - Create a WhatsApp Business Account
 * - Get API credentials and webhook tokens
 * - Set environment variables:
 *   - WHATSAPP_API_TOKEN
 *   - WHATSAPP_PHONE_NUMBER_ID
 *   - WHATSAPP_VERIFY_TOKEN
 * 
 * Option 2: Twilio WhatsApp API
 * - Sign up at https://www.twilio.com/
 * - Get Account SID and Auth Token
 * - Set environment variables:
 *   - TWILIO_ACCOUNT_SID
 *   - TWILIO_AUTH_TOKEN
 *   - TWILIO_WHATSAPP_NUMBER
 * 
 * Option 3: whatsapp-web.js (For testing/development)
 * - npm install whatsapp-web.js
 * - Requires QR code scanning for authentication
 */

const twilio = require('twilio');
const axios = require('axios');

class WhatsAppService {
  constructor() {
    this.provider = process.env.WHATSAPP_PROVIDER || 'twilio'; // 'twilio', 'business-api', 'whatsapp-web'
    this.twilioClient = null;
    this.whatsappClient = null; // For whatsapp-web.js
    this.initializeProvider();
  }

  initializeProvider() {
    switch (this.provider) {
      case 'twilio':
        this.initializeTwilio();
        this.sendMessage = this.sendViaTwilio;
        break;
      case 'business-api':
        this.sendMessage = this.sendViaBusinessAPI;
        break;
      case 'whatsapp-web':
        this.sendMessage = this.sendViaWhatsAppWeb;
        break;
      default:
        this.sendMessage = this.sendMock;
    }
  }

  // Initialize Twilio client
  initializeTwilio() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;

    if (accountSid && authToken) {
      this.twilioClient = twilio(accountSid, authToken);
      console.log('Twilio client initialized');
    } else {
      console.warn('Twilio credentials not found. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN');
    }
  }

  // Send message via Twilio
  async sendViaTwilio(phoneNumber, message, options = {}) {
    try {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

      if (!accountSid || !authToken) {
        throw new Error('Twilio credentials not configured');
      }

      // Initialize client if not already done
      if (!this.twilioClient) {
        this.twilioClient = twilio(accountSid, authToken);
      }

      // Format phone number (ensure it starts with whatsapp:)
      const toNumber = phoneNumber.startsWith('whatsapp:') ? phoneNumber : `whatsapp:${phoneNumber}`;
      const fromNumberFormatted = fromNumber.startsWith('whatsapp:') ? fromNumber : `whatsapp:${fromNumber}`;

      // Send message
      const twilioMessage = await this.twilioClient.messages.create({
        from: fromNumberFormatted,
        to: toNumber,
        body: message,
        ...options
      });

      return {
        success: true,
        messageId: twilioMessage.sid,
        status: twilioMessage.status,
        twilioMessage
      };
    } catch (error) {
      console.error('Twilio send error:', error);
      throw error;
    }
  }

  // Send message via WhatsApp Business API
  async sendViaBusinessAPI(phoneNumber, message) {
    try {
      const apiToken = process.env.WHATSAPP_API_TOKEN;
      const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

      if (!apiToken || !phoneNumberId) {
        throw new Error('WhatsApp Business API credentials not configured');
      }

      const response = await axios.post(
        `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phoneNumber,
          type: 'text',
          text: { body: message }
        },
        {
          headers: {
            'Authorization': `Bearer ${apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0].id,
        status: 'sent'
      };
    } catch (error) {
      console.error('WhatsApp Business API send error:', error);
      throw error;
    }
  }

  // Send message via whatsapp-web.js (FREE alternative - requires QR code scan)
  async sendViaWhatsAppWeb(phoneNumber, message) {
    try {
      // Dynamic import to avoid errors if package not installed
      let whatsappWeb;
      try {
        whatsappWeb = require('whatsapp-web.js');
      } catch (e) {
        console.warn('whatsapp-web.js not installed. Run: npm install whatsapp-web.js');
        throw new Error('WhatsApp Web client not initialized. Please install whatsapp-web.js package.');
      }

      // Get or create WhatsApp client (singleton)
      if (!this.whatsappClient) {
        const { Client, LocalAuth } = whatsappWeb;
        this.whatsappClient = new Client({
          authStrategy: new LocalAuth({ dataPath: './whatsapp-session' }),
          puppeteer: {
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
          }
        });

        // Handle QR code for authentication
        this.whatsappClient.on('qr', (qr) => {
          console.log('📱 WhatsApp QR Code (scan with your phone):');
          console.log(qr);
          // You can also save QR code to file or display in admin panel
        });

        this.whatsappClient.on('ready', () => {
          console.log('✅ WhatsApp client is ready!');
        });

        this.whatsappClient.on('authenticated', () => {
          console.log('✅ WhatsApp authenticated!');
        });

        this.whatsappClient.on('auth_failure', (msg) => {
          console.error('❌ WhatsApp authentication failed:', msg);
        });

        // Initialize client
        this.whatsappClient.initialize().catch(err => {
          console.error('Error initializing WhatsApp client:', err);
        });
      }

      // Wait for client to be ready
      if (!this.whatsappClient.info) {
        await new Promise((resolve) => {
          this.whatsappClient.once('ready', resolve);
        });
      }

      // Format phone number (remove + and ensure country code)
      let formattedNumber = phoneNumber.replace(/[^0-9]/g, '');
      if (!formattedNumber.startsWith('91') && formattedNumber.length === 10) {
        formattedNumber = '91' + formattedNumber; // Add India country code
      }
      formattedNumber = formattedNumber + '@c.us';

      // Send message
      const result = await this.whatsappClient.sendMessage(formattedNumber, message);
      
      return {
        success: true,
        messageId: result.id._serialized,
        status: 'sent'
      };
    } catch (error) {
      console.error('WhatsApp Web send error:', error);
      throw error;
    }
  }

  // Mock sender for development
  async sendMock(phoneNumber, message) {
    console.log(`[MOCK WhatsApp] To: ${phoneNumber}`);
    console.log(`[MOCK WhatsApp] Message: ${message}`);
    return {
      success: true,
      messageId: `mock_${Date.now()}`,
      status: 'sent'
    };
  }

  // Send notification with AI response
  async sendAIChatResponse(phoneNumber, userMessage, userId) {
    try {
      // Get AI response (integrate with your AI service)
      const aiResponse = await this.getAIResponse(userMessage, userId);
      
      // Send via configured provider
      const result = await this.sendMessage(phoneNumber, aiResponse);
      
      return {
        ...result,
        aiResponse
      };
    } catch (error) {
      console.error('Send AI chat response error:', error);
      throw error;
    }
  }

  // Get AI response (integrate with your AI chatbot)
  async getAIResponse(message, userId, sessionId = null) {
    try {
      // Call your AI chatbot endpoint
      const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000';
      
      console.log(`Getting AI response for message: ${message}, userId: ${userId}`);
      
      const response = await axios.post(`${API_BASE_URL}/chat`, {
        message: message,
        user_id: userId || null,
        session_id: sessionId || `wa_${userId || 'guest'}_${Date.now()}`
      }, {
        timeout: 10000, // 10 second timeout
        validateStatus: (status) => status < 500 // Accept 4xx as valid responses
      });

      const aiResponse = response.data?.response || response.data?.message || 'Thank you for your message! I can help you plan your trip.';
      console.log(`AI response received: ${aiResponse.substring(0, 50)}...`);
      return aiResponse;
    } catch (error) {
      console.error('AI response error:', error.message);
      // Fallback to contextual responses based on message content
      const messageLower = (message || '').toLowerCase();
      
      if (messageLower.includes('book') || messageLower.includes('booking')) {
        return 'I can help you with bookings! What would you like to book - hotels, flights, or travel packages? Please specify the destination and dates.';
      } else if (messageLower.includes('hotel')) {
        return 'Great! I can help you find hotels. Which city are you planning to visit?';
      } else if (messageLower.includes('flight') || messageLower.includes('travel')) {
        return 'I can assist with flights and travel planning. Where would you like to go?';
      } else if (messageLower.includes('price') || messageLower.includes('cost')) {
        return 'I can help you find the best prices! What are you looking to book?';
      } else {
        return 'Thank you for contacting Yaatra Saathi! I can help you plan your trip, find hotels, book flights, and more. How can I assist you today?';
      }
    }
  }
}

module.exports = new WhatsAppService();

