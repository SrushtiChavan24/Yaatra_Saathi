const ChatLog = require('../models/ChatLog');
const axios = require('axios');

// Enhanced chat controller with cart integration and Python AI API connection
const handleChat = async (req, res) => {
  try {
    const { message, session_id, user_id } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    const messageLower = message.toLowerCase();
    const sessionIdFinal = session_id || `chat_${user_id || 'guest'}_${Date.now()}`;
    const messageId = 'msg_' + Date.now();

    // Detect booking intent
    const bookingKeywords = ['book', 'booking', 'reserve', 'add to cart', 'cart', 'buy', 'purchase'];
    const isBookingRequest = bookingKeywords.some(keyword => messageLower.includes(keyword));

    // Detect item types mentioned
    const itemTypes = {
      hotel: ['hotel', 'accommodation', 'stay', 'room', 'resort', 'lodge'],
      flight: ['flight', 'airplane', 'plane', 'airline', 'fly'],
      train: ['train', 'railway', 'rail'],
      bus: ['bus', 'bus service', 'coach'],
      package: ['package', 'tour', 'trip', 'itinerary', 'journey'],
      destination: ['destination', 'place', 'location', 'city']
    };

    let detectedItems = [];
    let response = '';

    // Try to get AI response from Python API first
    const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:3333';
    let aiResponseFromPython = null;
    let pythonCartItems = null;

    try {
      const pythonResponse = await axios.post(`${PYTHON_AI_URL}/chat`, {
        message: message,
        session_id: sessionIdFinal,
        user_id: user_id || null
      }, {
        timeout: 8000,
        validateStatus: (status) => status < 500
      });

      if (pythonResponse.data && pythonResponse.data.response) {
        aiResponseFromPython = pythonResponse.data.response;
      }
      
      // Check if Python AI detected booking and returned cart items
      if (pythonResponse.data && pythonResponse.data.cartItems && Array.isArray(pythonResponse.data.cartItems)) {
        pythonCartItems = pythonResponse.data.cartItems;
        detectedItems = pythonCartItems; // Use Python's detected items
      }
    } catch (pythonError) {
      console.log('Python AI API not available, using fallback:', pythonError.message);
      // Continue with fallback logic
    }

    // Generate AI response
    // If Python AI already detected booking and returned cart items, use that response
    if (pythonCartItems && pythonCartItems.length > 0) {
      // Python AI has already handled the booking and returned cart items
      response = aiResponseFromPython || `Perfect! I've added the item(s) to your cart. You can now proceed to checkout.`;
    } else if (isBookingRequest) {
      // Fallback: Parse booking request if Python didn't detect it
      const detectedType = Object.keys(itemTypes).find(type => 
        itemTypes[type].some(keyword => messageLower.includes(keyword))
      );

      if (detectedType) {
        // Create mock items based on detected type
        const mockItems = generateMockItems(detectedType, message);
        detectedItems = mockItems;
        
        response = `Great! I've found ${mockItems.length} ${detectedType} option(s) for you. `;
        response += `I've added them to your cart. You can view your cart and proceed to checkout. Would you like me to help you with anything else?`;
        // Auto-add to cart without confirmation
      } else {
        response = aiResponseFromPython || 'I can help you with bookings! What would you like to book - hotels, flights, or travel packages? Please specify the type and destination.';
      }
    } else {
      // Use Python AI response if available, otherwise fallback
      if (aiResponseFromPython) {
        response = aiResponseFromPython;
      } else {
        // Regular AI response fallback
        const mockResponses = [
          'That sounds like a wonderful destination! Would you like me to suggest eco-friendly accommodation options?',
          'I can help you plan an amazing itinerary. What activities interest you the most?',
          'Great choice! Let me find some sustainable travel options for you.',
          'I\'d recommend visiting during the off-season for a better experience and lower environmental impact.',
          'Would you like me to suggest local guides or authentic experiences in that area?'
        ];
        response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      }
    }

    // Save to ChatLog if user_id is provided
    if (user_id) {
      try {
        let chatLog = await ChatLog.findOne({ userId: user_id, sessionId: sessionIdFinal });
        
        if (!chatLog) {
          chatLog = new ChatLog({
            userId: user_id,
            sessionId: sessionIdFinal,
            messages: [],
            metadata: { source: 'web' }
          });
        }
        
        chatLog.messages.push(
          { role: 'user', text: message, source: 'web' },
          { role: 'assistant', text: response, source: 'web' }
        );
        
        await chatLog.save();
      } catch (logError) {
        console.error('Error saving chat log:', logError);
      }
    }

    res.status(200).json({
      success: true,
      response,
      message_id: messageId,
      session_id: sessionIdFinal,
      user_id: user_id || 'user_' + Date.now(),
      // Return cart items if Python detected them OR if we detected booking
      cartItems: (pythonCartItems && pythonCartItems.length > 0) || (detectedItems.length > 0 && isBookingRequest) ? (pythonCartItems || detectedItems) : null
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing chat message',
      error: error.message
    });
  }
};

// Generate mock items based on type and message
function generateMockItems(type, message) {
  const messageLower = message.toLowerCase();
  const items = [];

  if (type === 'hotel') {
    // Extract location from message
    const cities = ['goa', 'mumbai', 'delhi', 'bangalore', 'pune', 'jaipur', 'manali', 'shimla', 'kerala'];
    const location = cities.find(city => messageLower.includes(city)) || 'Goa';
    
    items.push({
      id: `hotel_${Date.now()}_1`,
      type: 'hotel',
      title: `Premium Hotel in ${location}`,
      subtitle: location,
      price: 3500,
      displayPrice: '₹3,500',
      quantity: 1,
      meta: { location }
    });
  } else if (type === 'flight') {
    const routes = [
      { from: 'Mumbai', to: 'Delhi', price: 4500 },
      { from: 'Pune', to: 'Goa', price: 2800 },
      { from: 'Delhi', to: 'Bangalore', price: 5500 }
    ];
    const route = routes[Math.floor(Math.random() * routes.length)];
    
    items.push({
      id: `flight_${Date.now()}_1`,
      type: 'flight',
      title: `Flight: ${route.from} to ${route.to}`,
      subtitle: `${route.from} → ${route.to}`,
      price: route.price,
      displayPrice: `₹${route.price.toLocaleString()}`,
      quantity: 1,
      meta: { from: route.from, to: route.to }
    });
  } else if (type === 'train') {
    const routes = [
      { from: 'Mumbai', to: 'Delhi', price: 2500 },
      { from: 'Pune', to: 'Mumbai', price: 850 },
      { from: 'Mumbai', to: 'Goa', price: 450 }
    ];
    const route = routes[Math.floor(Math.random() * routes.length)];
    
    items.push({
      id: `train_${Date.now()}_1`,
      type: 'train',
      title: `Train: ${route.from} to ${route.to}`,
      subtitle: `${route.from} → ${route.to}`,
      price: route.price,
      displayPrice: `₹${route.price.toLocaleString()}`,
      quantity: 1,
      meta: { from: route.from, to: route.to }
    });
  } else if (type === 'bus') {
    const routes = [
      { from: 'Mumbai', to: 'Pune', price: 500 },
      { from: 'Pune', to: 'Goa', price: 800 },
      { from: 'Delhi', to: 'Jaipur', price: 600 }
    ];
    const route = routes[Math.floor(Math.random() * routes.length)];
    
    items.push({
      id: `bus_${Date.now()}_1`,
      type: 'bus',
      title: `Bus: ${route.from} to ${route.to}`,
      subtitle: `${route.from} → ${route.to}`,
      price: route.price,
      displayPrice: `₹${route.price.toLocaleString()}`,
      quantity: 1,
      meta: { from: route.from, to: route.to }
    });
  } else if (type === 'package' || type === 'destination') {
    items.push({
      id: `destination_${Date.now()}_1`,
      type: 'destination',
      title: 'Weekend Getaway Package',
      subtitle: 'Manali, Shimla · 3 Days',
      price: 8500,
      displayPrice: '₹8,500',
      quantity: 1,
      meta: { destinations: ['Manali', 'Shimla'], duration: '3 Days' }
    });
  }

  return items;
}

module.exports = { handleChat };

