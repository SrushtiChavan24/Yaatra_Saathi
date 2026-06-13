const express = require('express');
const router = express.Router();
const {
  sendNotification,
  handleWebhook
} = require('../controllers/whatsappController');

// Send WhatsApp notification
router.post('/send', sendNotification);

// Webhook for incoming WhatsApp messages (Twilio)
// Twilio sends POST requests with form data
router.post('/webhook', handleWebhook);

// Webhook verification (for WhatsApp Business API - Facebook)
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  // Verify token (set in environment variables)
  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

module.exports = router;

