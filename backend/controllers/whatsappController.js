const WhatsAppMessage = require('../models/WhatsAppMessage');
const ChatLog = require('../models/ChatLog');
const User = require('../models/User');
const whatsappService = require('../services/whatsappService');
const { MessagingResponse } = require('twilio').twiml;

// Save incoming WhatsApp message
const saveIncomingMessage = async (data) => {
  try {
    const { phoneNumber, messageId, content, messageType = 'text', mediaUrl, timestamp } = data;
    
    // Find user by phone number
    const user = await User.findOne({ phone: phoneNumber });
    if (!user) {
      console.log(`User not found for phone: ${phoneNumber}`);
      return null;
    }

    const message = new WhatsAppMessage({
      userId: user._id,
      phoneNumber,
      messageId,
      direction: 'inbound',
      messageType,
      content,
      mediaUrl,
      timestamp: timestamp || new Date(),
      status: 'delivered',
      isFromAI: false
    });

    await message.save();
    return message;
  } catch (error) {
    console.error('Error saving incoming WhatsApp message:', error);
    throw error;
  }
};

// Save outgoing WhatsApp message
const saveOutgoingMessage = async (data) => {
  try {
    const { userId, phoneNumber, messageId, content, messageType = 'text', isFromAI = false, sessionId } = data;

    const message = new WhatsAppMessage({
      userId,
      phoneNumber,
      messageId,
      direction: 'outbound',
      messageType,
      content,
      timestamp: new Date(),
      status: 'sent',
      isFromAI,
      sessionId
    });

    await message.save();
    return message;
  } catch (error) {
    console.error('Error saving outgoing WhatsApp message:', error);
    throw error;
  }
};

// Update message status
const updateMessageStatus = async (messageId, status) => {
  try {
    const message = await WhatsAppMessage.findOneAndUpdate(
      { messageId },
      { status },
      { new: true }
    );
    return message;
  } catch (error) {
    console.error('Error updating message status:', error);
    throw error;
  }
};

// Save AI chatbot conversation from WhatsApp
const saveAIChatFromWhatsApp = async (data) => {
  try {
    const { userId, phoneNumber, userMessage, aiResponse, sessionId } = data;

    // Save user message
    await saveIncomingMessage({
      phoneNumber,
      messageId: `wa_${Date.now()}_user`,
      content: userMessage,
      timestamp: new Date()
    });

    // Save AI response
    await saveOutgoingMessage({
      userId,
      phoneNumber,
      messageId: `wa_${Date.now()}_ai`,
      content: aiResponse,
      isFromAI: true,
      sessionId
    });

    // Save to chat log
    const sessionIdFinal = sessionId || `wa_${userId}_${Date.now()}`;
    
    // Find or create chat log session
    let chatLog = await ChatLog.findOne({ userId, sessionId: sessionIdFinal });
    
    if (!chatLog) {
      chatLog = new ChatLog({
        userId,
        sessionId: sessionIdFinal,
        messages: [],
        metadata: {
          source: 'whatsapp',
          phoneNumber
        }
      });
    }
    
    // Add messages
    chatLog.messages.push(
      { role: 'user', text: userMessage, source: 'whatsapp' },
      { role: 'assistant', text: aiResponse, source: 'whatsapp' }
    );
    
    await chatLog.save();
    return chatLog;
  } catch (error) {
    console.error('Error saving AI chat from WhatsApp:', error);
    throw error;
  }
};

// Send WhatsApp notification
const sendNotification = async (req, res) => {
  try {
    const { userId, phoneNumber, message, type = 'notification' } = req.body;

    if (!phoneNumber || !message) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and message are required'
      });
    }

    // Send via Twilio
    const result = await whatsappService.sendMessage(phoneNumber, message);
    
    // Save to database
    const savedMessage = await saveOutgoingMessage({
      userId,
      phoneNumber,
      messageId: result.messageId,
      content: message,
      isFromAI: false
    });

    res.json({
      success: true,
      message: 'Notification sent',
      messageId: savedMessage.messageId,
      twilioStatus: result.status
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending notification',
      error: error.message
    });
  }
};

// Webhook handler for incoming WhatsApp messages (Twilio format)
const handleWebhook = async (req, res) => {
  try {
    // Twilio sends form data, not JSON
    const from = req.body.From || req.body.from;
    const body = req.body.Body || req.body.body || '';
    const messageSid = req.body.MessageSid || req.body.messageId || `wa_${Date.now()}`;
    const numMedia = parseInt(req.body.NumMedia || '0', 10);
    
    // Extract phone number (remove whatsapp: prefix if present)
    const phoneNumber = from ? from.replace('whatsapp:', '') : null;
    
    if (!phoneNumber || !body) {
      console.log('Invalid webhook data:', req.body);
      return res.status(400).send('Invalid request');
    }

    console.log(`Incoming WhatsApp message from ${phoneNumber}: ${body}`);

    // Find user by phone number
    const user = await User.findOne({ phone: phoneNumber });
    let userId = null;
    
    if (user) {
      userId = user._id;
    } else {
      console.log(`User not found for phone: ${phoneNumber}. Will respond as guest.`);
    }

    // Save incoming message (even for guests, we can track by phone number)
    try {
      if (userId) {
        await saveIncomingMessage({
          phoneNumber,
          messageId: messageSid,
          content: body,
          messageType: 'text',
          timestamp: new Date()
        });
      }
    } catch (saveError) {
      console.error('Error saving incoming message:', saveError);
      // Continue even if save fails
    }

    // Get AI response - ALWAYS respond, even if user not found
    let aiResponse = 'Thank you for contacting Yaatra Saathi! How can I help you plan your trip today?';
    
    try {
      const sessionId = userId ? `wa_${userId}_${Date.now()}` : `wa_guest_${phoneNumber}_${Date.now()}`;
      
      // Always get AI response (works for both registered and guest users)
      aiResponse = await whatsappService.getAIResponse(body, userId, sessionId);
      
      // Save AI chat to history if user exists
      if (userId) {
        try {
          await saveAIChatFromWhatsApp({
            userId,
            phoneNumber,
            userMessage: body,
            aiResponse,
            sessionId
          });
        } catch (historyError) {
          console.error('Error saving chat history:', historyError);
          // Continue even if history save fails
        }
      }
    } catch (aiError) {
      console.error('AI response error:', aiError);
      // Use contextual fallback response
      const messageLower = (body || '').toLowerCase();
      if (messageLower.includes('book') || messageLower.includes('booking')) {
        aiResponse = 'I can help you with bookings! What would you like to book - hotels, flights, or travel packages?';
      } else if (messageLower.includes('hotel')) {
        aiResponse = 'Great! I can help you find hotels. Which city are you planning to visit?';
      } else if (messageLower.includes('flight')) {
        aiResponse = 'I can help you find flights! Which route are you looking for?';
      } else {
        aiResponse = 'Thank you for your message! I can help you plan your trip. Please register on our website for personalized assistance.';
      }
    }

    // Respond with TwiML (Twilio's XML format)
    const twiml = new MessagingResponse();
    twiml.message(aiResponse);
    
    res.type('text/xml');
    res.send(twiml.toString());
  } catch (error) {
    console.error('Webhook error:', error);
    // Still respond with TwiML to avoid Twilio retries
    const twiml = new MessagingResponse();
    twiml.message('Sorry, I encountered an error. Please try again later.');
    res.type('text/xml');
    res.send(twiml.toString());
  }
};

module.exports = {
  saveIncomingMessage,
  saveOutgoingMessage,
  updateMessageStatus,
  saveAIChatFromWhatsApp,
  sendNotification,
  handleWebhook
};

