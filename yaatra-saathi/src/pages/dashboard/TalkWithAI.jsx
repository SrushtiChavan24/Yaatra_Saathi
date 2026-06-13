import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import './TalkWithAI.css'
const TalkWithAI = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  let sessionId = 'session_' + Date.now();
  let userId = user?._id || null;

        function handleKeyPress(event) {
            if (event.key === 'Enter') {
                sendMessage();
            }
        }

        function getCurrentTime() {
            const now = new Date();
            return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        }

        function formatMessageContent(content) {
            // Create a container for formatted content
            const container = document.createElement('div');
            container.className = 'message-text-wrapper';
            
            // Split content by double newlines to create paragraphs
            const paragraphs = content.split('\n\n');
            
            paragraphs.forEach((paragraph, pIndex) => {
                if (!paragraph.trim()) return;
                
                // Check if it's a list item (starts with -, *, or number)
                const listItems = paragraph.split('\n').filter(line => line.trim());
                const hasListFormat = listItems.some(line => /^[\s]*[-*•]|^[\s]*\d+\.|^[\s]*\*\*/.test(line));
                
                if (hasListFormat) {
                    // Create list container
                    const listDiv = document.createElement('ul');
                    listDiv.className = 'formatted-list';
                    
                    listItems.forEach(item => {
                        // Remove list markers (-, *, •) and numbers (1., 2., etc)
                        const cleanItem = item.replace(/^[\s]*[-*•]+\s*|^[\s]*\d+\.\s*/, '').trim();
                        if (cleanItem) {
                            const li = document.createElement('li');
                            li.innerHTML = formatInlineText(cleanItem);
                            listDiv.appendChild(li);
                        }
                    });
                    
                    container.appendChild(listDiv);
                } else {
                    // Regular paragraph
                    const p = document.createElement('p');
                    p.className = 'formatted-paragraph';
                    p.innerHTML = formatInlineText(paragraph.trim());
                    container.appendChild(p);
                }
            });
            
            return container;
        }
        
        function formatInlineText(text) {
            // First decode any HTML entities that might be in the text (from API responses)
            // This fixes issues like &#039; appearing instead of apostrophes
            const tempDecode = document.createElement('textarea');
            tempDecode.innerHTML = text;
            text = tempDecode.value || tempDecode.textContent || text;
            
            // Also manually decode common HTML entities as a fallback
            text = text
                .replace(/&#039;/g, "'")
                .replace(/&#39;/g, "'")
                .replace(/&apos;/g, "'")
                .replace(/&quot;/g, '"')
                .replace(/&amp;/g, '&')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>');
            
            // Handle bold text (**text** or __text__) - AFTER decoding
            text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
            text = text.replace(/__(.+?)__/g, '<strong>$1</strong>');
            
            // Handle italic text (*text* or _text_)
            text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
            text = text.replace(/_(.+?)_/g, '<em>$1</em>');
            
            // Escape HTML entities in the text but preserve our HTML tags
            // Only escape &, <, >, and " - apostrophes don't need escaping
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = text;
            
            // Get all text nodes and escape them
            const walker = document.createTreeWalker(
                tempDiv,
                NodeFilter.SHOW_TEXT,
                null,
                false
            );
            
            let node;
            const textNodesToEscape = [];
            while (node = walker.nextNode()) {
                textNodesToEscape.push(node);
            }
            
            textNodesToEscape.forEach(node => {
                // Only escape dangerous characters - apostrophes are safe in HTML and don't need escaping
                let escaped = node.textContent
                    .replace(/&(?!amp;|lt;|gt;|quot;|#\d+;)/g, '&amp;')  // Escape & but not existing entities
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;');
                    // NOTE: Apostrophes (') don't need escaping in HTML - they're safe
                node.parentNode.replaceChild(document.createTextNode(escaped), node);
            });
            
            // Handle line breaks
            let result = tempDiv.innerHTML.replace(/\n/g, '<br/>');
            
            return result;
        }

        function addMessage(content, isUser, messageId = null) {
            const chatMessages = document.getElementById('chatMessages');
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
            messageDiv.dataset.messageId = messageId || '';
            
            const contentDiv = document.createElement('div');
            contentDiv.className = 'message-content';
            
            // Use formatted content for bot messages, plain text for user
            if (isUser) {
                contentDiv.textContent = content;
            } else {
                contentDiv.appendChild(formatMessageContent(content));
            }
            
            const timeDiv = document.createElement('div');
            timeDiv.className = 'message-time';
            timeDiv.textContent = getCurrentTime();
            
            messageDiv.appendChild(contentDiv);
            messageDiv.appendChild(timeDiv);
            
            if (!isUser) {
                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'message-actions';
                
                const likeBtn = document.createElement('button');
                likeBtn.className = 'action-btn like';
                likeBtn.textContent = '👍 Like';
                likeBtn.onclick = (e) => sendFeedback(messageId, 'like', e);
                
                const dislikeBtn = document.createElement('button');
                dislikeBtn.className = 'action-btn dislike';
                dislikeBtn.textContent = '👎 Dislike';
                dislikeBtn.onclick = (e) => sendFeedback(messageId, 'dislike', e);
                
                actionsDiv.appendChild(likeBtn);
                actionsDiv.appendChild(dislikeBtn);
                messageDiv.appendChild(actionsDiv);
            }
            
            chatMessages.appendChild(messageDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            
            return messageDiv;
        }

        function showTypingIndicator() {
            document.getElementById('typingIndicator').classList.add('active');
            document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
        }

        function hideTypingIndicator() {
            document.getElementById('typingIndicator').classList.remove('active');
        }

        function addQuickReplies(replies, messageDiv) {
            const quickRepliesDiv = document.createElement('div');
            quickRepliesDiv.className = 'quick-replies';
            
            replies.forEach(reply => {
                const btn = document.createElement('button');
                btn.className = 'quick-reply';
                btn.textContent = reply;
                btn.onclick = () => {
                    document.getElementById('userInput').value = reply;
                    sendMessage();
                };
                quickRepliesDiv.appendChild(btn);
            });
            
            messageDiv.appendChild(quickRepliesDiv);
        }

        async function sendMessageWithText(message) {
            if (!message) return;

            // Add user message
            addMessage(message, true);

            // Show typing indicator
            showTypingIndicator();

            try {
                const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                const response = await fetch(`${API_BASE_URL}/chat`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        message: message,
                        session_id: sessionId,
                        user_id: userId
                    })
                });

                let data;
                try {
                    data = await response.json();
                } catch (jsonError) {
                    console.error('JSON parse error:', jsonError);
                    hideTypingIndicator();
                    addMessage('Sorry, I encountered an error. Please try again.', false);
                    return;
                }

                hideTypingIndicator();

                // Add bot response - use error message or fallback if response field is missing
                let botResponse = data.response || data.error || 'Sorry, I encountered an error. Please try again.';

                // Decode HTML entities before displaying (in case any got through from the API)
                if (typeof botResponse === 'string' && botResponse.includes('&#')) {
                    const temp = document.createElement('textarea');
                    temp.innerHTML = botResponse;
                    botResponse = temp.value || temp.textContent || botResponse;
                }

                addMessage(botResponse, false, data.message_id);

                // Handle cart items if AI detected booking and user confirmed
                if (data.cartItems && Array.isArray(data.cartItems) && data.cartItems.length > 0) {
                    // Add items to cart
                    data.cartItems.forEach(item => {
                        addToCart(item);
                    });
                    
                    // Show notification
                    setTimeout(() => {
                        const notification = document.createElement('div');
                        notification.className = 'cart-notification';
                        notification.textContent = `✅ Added ${data.cartItems.length} item(s) to cart!`;
                        notification.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #4caf50; color: white; padding: 15px 20px; border-radius: 8px; z-index: 10000; box-shadow: 0 4px 12px rgba(0,0,0,0.3);';
                        document.body.appendChild(notification);
                        setTimeout(() => {
                            notification.remove();
                        }, 3000);
                    }, 500);
                }

                // Update user_id if provided
                if (data.user_id) {
                    userId = data.user_id;
                }

            } catch (error) {
                hideTypingIndicator();
                addMessage('Sorry, I encountered an error. Please try again.', false);
                console.error('Error:', error);
            }
        }

        async function sendMessage() {
            const input = document.getElementById('userInput');
            const message = input.value.trim();
            
            if (!message) return;
            
            input.value = '';
            await sendMessageWithText(message);
        }

        async function sendFeedback(messageId, feedback, event) {
            if (!messageId) return;
            
            try {
                const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                await fetch(`${API_BASE_URL}/feedback`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        message_id: messageId,
                        feedback: feedback,
                        session_id: sessionId,
                        user_id: userId
                    })
                });
                
                // Visual feedback (if an event was passed)
                if (event && event.target) {
                    const buttons = event.target.parentElement.querySelectorAll('.action-btn');
                    buttons.forEach(btn => btn.style.opacity = '0.5');
                    event.target.style.opacity = '1';
                    event.target.style.background = feedback === 'like' ? '#4caf50' : '#f44336';
                    event.target.style.color = 'white';
                }
                
            } catch (error) {
                console.error('Error sending feedback:', error);
            }
        }

  const location = useLocation();

  useEffect(() => {
    const quickPlan = location.state?.quickPlan;
    if (quickPlan && quickPlan.city) {
      const parts = [];
      parts.push(`Plan a trip to ${quickPlan.city}.`);
      if (quickPlan.budget) {
        parts.push(`My budget is around ₹${quickPlan.budget}.`);
      }
      if (quickPlan.duration) {
        parts.push(`I want to travel for ${quickPlan.duration} days.`);
      }
      const prompt = parts.join(' ');
      // Short delay to ensure DOM is ready
      setTimeout(() => {
        sendMessageWithText(prompt);
      }, 300);
    }
  }, [location]);

  // Load previous chat history for this user so it persists across refreshes
  useEffect(() => {
    const loadHistory = async () => {
      try {
        if (!user?._id) return;
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(`${API_BASE_URL}/api/history/chat/${user._id}?limit=1`);
        const data = await res.json();
        if (!data.success || !Array.isArray(data.chats) || data.chats.length === 0) return;

        const lastChat = data.chats[0];
        if (!Array.isArray(lastChat.messages)) return;

        // Clear default greeting
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
          chatMessages.innerHTML = '';
        }

        lastChat.messages.forEach((msg) => {
          if (!msg || !msg.text) return;
          addMessage(msg.text, msg.role === 'user');
        });
      } catch (err) {
        console.error('Error loading chat history:', err);
      }
    };

    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  return (
    <>
    <div className='Main-Container'>
    <div className="chat-container">
        <div className="chat-header">
            🗺️ YAATRA SAATHI - Travel Assistant
        </div>
        <div className="chat-messages" id="chatMessages">
            <div className="message bot">
                <div className="message-content">
                    Namaste! 👋 I'm your travel assistant. I can help you plan trips, suggest destinations, create itineraries, and provide travel recommendations. How can I assist you today?
                </div>
                <div className="message-time">Just now</div>
            </div>
        </div>
        <div className="typing-indicator" id="typingIndicator">
            <div className="message bot">
                <div className="message-content">
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                </div>
            </div>
        </div>
        <div className="chat-input-container">
            <input type="text" className="chat-input" id="userInput" placeholder="Ask me about travel destinations, itineraries, or recommendations..." onKeyPress={handleKeyPress} />
            <button className="send-btn" onClick={sendMessage}>Send</button>
        </div>
    </div>
    </div>
    </>
  );
};

export default TalkWithAI;