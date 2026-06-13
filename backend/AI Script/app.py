from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
import uuid
from datetime import datetime
import numpy as np
from collections import defaultdict
import re
import requests
import html

# AI Model imports - Handle PyTorch DLL errors on Windows
try:
    from sentence_transformers import SentenceTransformer
    import pickle
    HAS_TRANSFORMERS = True
except (ImportError, OSError, RuntimeError) as e:
    HAS_TRANSFORMERS = False
    print(f"Warning: sentence-transformers not available ({type(e).__name__}: {str(e)[:100]})")
    print("Running in fallback mode - AI will use keyword matching and pattern learning instead.")
    print("To enable full AI features, try: pip uninstall torch && pip install torch --index-url https://download.pytorch.org/whl/cpu")

# MongoDB imports (commented for now)
# from pymongo import MongoClient
# from bson import ObjectId

app = Flask(__name__, static_folder='.')
CORS(app)

# Configuration
DATA_FILE = 'chatbot_data.json'
MODEL_FILE = 'ai_model.pkl'

# LLM API Configuration (Groq - Fast & Free, HuggingFace as backup)
# Get from environment variable or use hardcoded keys below
GROQ_API_KEY = os.getenv('GROQ_API_KEY', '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')
HUGGINGFACE_API_KEY = os.getenv('HUGGINGFACE_API_KEY', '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')

# Use Groq by default, HuggingFace as fallback, or local if neither available
USE_GROQ = True if GROQ_API_KEY and len(GROQ_API_KEY) > 10 else False
USE_HUGGINGFACE = True if HUGGINGFACE_API_KEY and len(HUGGINGFACE_API_KEY) > 10 else False

print(f" Groq API: {' Configured' if USE_GROQ else ' Not configured'}")
print(f" HuggingFace API: {' Configured' if USE_HUGGINGFACE else ' Not configured'}")

# Initialize AI Model
ai_model = None
if HAS_TRANSFORMERS:
    try:
        # Load pre-trained sentence transformer model
        print("Loading AI model...")
        ai_model = SentenceTransformer('all-MiniLM-L6-v2')  # Lightweight and fast
        print("AI model loaded successfully!")
    except (OSError, RuntimeError, Exception) as e:
        print(f"Error loading AI model: {e}")
        print("Falling back to keyword-based learning system...")
        ai_model = None
        HAS_TRANSFORMERS = False

if not ai_model:
    print("Using lightweight keyword-based AI learning system")
    print("(Chatbot will still learn from interactions, but uses keyword matching)")

# Initialize data storage
def load_data():
    """Load data from JSON file"""
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading data: {e}")
            return initialize_data()
    return initialize_data()

def save_data(data):
    """Save data to JSON file"""
    try:
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"Error saving data: {e}")
        return False

def initialize_data():
    """Initialize empty data structure"""
    return {
        'users': {},
        'sessions': {},
        'conversations': [],
        'user_preferences': {},
        'knowledge_base': {
            'trips': [],
            'destinations': [],
            'travel_patterns': []
        },
        'learning_data': {
            'embeddings': {},
            'similarity_matrix': {}
        }
    }

# MongoDB connection (commented - uncomment when MongoDB is ready)
"""
def get_mongo_client():
    try:
        client = MongoClient('mongodb://localhost:27017/')
        # Or use MongoDB Atlas:
        # client = MongoClient('mongodb+srv://username:password@cluster.mongodb.net/')
        db = client['yaatra_saathi']
        return db
    except Exception as e:
        print(f"MongoDB connection error: {e}")
        return None

def load_data_from_mongo():
    db = get_mongo_client()
    if not db:
        return load_data()  # Fallback to JSON
    
    users = {}
    for user in db.users.find():
        users[str(user['_id'])] = user
    
    sessions = {}
    for session in db.sessions.find():
        sessions[str(session['_id'])] = session
    
    conversations = list(db.conversations.find())
    
    user_preferences = {}
    for pref in db.user_preferences.find():
        user_preferences[str(pref['user_id'])] = pref
    
    return {
        'users': users,
        'sessions': sessions,
        'conversations': conversations,
        'user_preferences': user_preferences,
        'knowledge_base': {
            'trips': list(db.trips.find()),
            'destinations': list(db.destinations.find()),
            'travel_patterns': list(db.travel_patterns.find())
        },
        'learning_data': {
            'embeddings': {},
            'similarity_matrix': {}
        }
    }

def save_data_to_mongo(data):
    db = get_mongo_client()
    if not db:
        return save_data(data)  # Fallback to JSON
    
    try:
        # Save users
        for user_id, user_data in data['users'].items():
            db.users.update_one(
                {'_id': ObjectId(user_id) if ObjectId.is_valid(user_id) else user_id},
                {'$set': user_data},
                upsert=True
            )
        
        # Save sessions
        for session_id, session_data in data['sessions'].items():
            db.sessions.update_one(
                {'_id': ObjectId(session_id) if ObjectId.is_valid(session_id) else session_id},
                {'$set': session_data},
                upsert=True
            )
        
        # Save conversations
        for conv in data['conversations']:
            db.conversations.update_one(
                {'_id': conv.get('_id', ObjectId())},
                {'$set': conv},
                upsert=True
            )
        
        # Save user preferences
        for user_id, preferences in data['user_preferences'].items():
            db.user_preferences.update_one(
                {'user_id': user_id},
                {'$set': preferences},
                upsert=True
            )
        
        return True
    except Exception as e:
        print(f"MongoDB save error: {e}")
        return False
"""

# AI Learning System
class TravelAILearning:
    def __init__(self):
        self.data = load_data()
        self.model = ai_model
        
    def encode_message(self, text):
        """Convert text to embedding vector (if model available)"""
        if self.model:
            try:
                embedding = self.model.encode(text, convert_to_numpy=True)
                return embedding.tolist()
            except Exception as e:
                print(f"Encoding error: {e}")
        return None
    
    def calculate_keyword_similarity(self, text1, text2):
        """Calculate similarity based on common keywords (fallback method)"""
        # Extract keywords from both texts
        keywords1 = set(self.extract_travel_keywords(text1.lower()))
        words1 = set(re.findall(r'\b\w+\b', text1.lower()))
        keywords2 = set(self.extract_travel_keywords(text2.lower()))
        words2 = set(re.findall(r'\b\w+\b', text2.lower()))
        
        # Combine keywords and common words
        all_keywords1 = keywords1.union({w for w in words1 if len(w) > 3})
        all_keywords2 = keywords2.union({w for w in words2 if len(w) > 3})
        
        if not all_keywords1 or not all_keywords2:
            return 0.0
        
        # Calculate Jaccard similarity
        intersection = len(all_keywords1.intersection(all_keywords2))
        union = len(all_keywords1.union(all_keywords2))
        
        similarity = intersection / union if union > 0 else 0.0
        
        # Boost similarity if travel keywords match
        if keywords1 and keywords2:
            keyword_match = len(keywords1.intersection(keywords2)) / len(keywords1.union(keywords2))
            similarity = max(similarity, keyword_match * 1.2)  # Boost for keyword matches
        
        return min(similarity, 1.0)  # Cap at 1.0
    
    def find_similar_conversations(self, user_message, user_id=None, limit=5):
        """Find similar past conversations for learning"""
        try:
            similarities = []
            
            # Method 1: Use AI embeddings if available
            if self.model:
                message_embedding = self.encode_message(user_message)
                if message_embedding:
                    # Search through past conversations
                    for conv in self.data['conversations']:
                        if conv.get('bot_response'):
                            # Only consider conversations with positive feedback
                            if conv.get('feedback') != 'dislike':
                                conv_embedding = self.encode_message(conv['user_message'])
                                if conv_embedding:
                                    # Calculate cosine similarity
                                    similarity = np.dot(message_embedding, conv_embedding) / (
                                        np.linalg.norm(message_embedding) * np.linalg.norm(conv_embedding)
                                    )
                                    similarities.append({
                                        'similarity': float(similarity),
                                        'conversation': conv
                                    })
            
            # Method 2: Fallback to keyword-based similarity if no model or no results
            if not similarities or not self.model:
                for conv in self.data['conversations']:
                    if conv.get('bot_response') and conv.get('feedback') != 'dislike':
                        similarity = self.calculate_keyword_similarity(
                            user_message, 
                            conv.get('user_message', '')
                        )
                        if similarity > 0.3:  # Lower threshold for keyword matching
                            similarities.append({
                                'similarity': float(similarity),
                                'conversation': conv
                            })
            
            # Sort by similarity and return top matches
            similarities.sort(key=lambda x: x['similarity'], reverse=True)
            threshold = 0.5 if self.model else 0.3
            return [s['conversation'] for s in similarities[:limit] if s['similarity'] > threshold]
            
        except Exception as e:
            print(f"Error finding similar conversations: {e}")
            return []
    
    def learn_from_interaction(self, user_message, bot_response, user_id, message_id, feedback=None):
        """Store interaction for learning"""
        conversation = {
            'message_id': message_id,
            'user_id': user_id,
            'user_message': user_message,
            'bot_response': bot_response,
            'timestamp': datetime.now().isoformat(),
            'feedback': feedback
        }
        
        self.data['conversations'].append(conversation)
        
        # Update user preferences based on interaction
        if user_id:
            if user_id not in self.data['user_preferences']:
                self.data['user_preferences'][user_id] = {
                    'likes': [],
                    'dislikes': [],
                    'recent_searches': [],
                    'preferred_categories': [],
                    'travel_patterns': {}
                }
            
            # Extract keywords from message
            keywords = self.extract_travel_keywords(user_message)
            
            # Update preferences based on feedback
            if feedback == 'like':
                for keyword in keywords:
                    if keyword not in self.data['user_preferences'][user_id]['likes']:
                        self.data['user_preferences'][user_id]['likes'].append(keyword)
                # Keep only last 20 likes
                self.data['user_preferences'][user_id]['likes'] = \
                    self.data['user_preferences'][user_id]['likes'][-20:]
                    
            elif feedback == 'dislike':
                for keyword in keywords:
                    if keyword not in self.data['user_preferences'][user_id]['dislikes']:
                        self.data['user_preferences'][user_id]['dislikes'].append(keyword)
                self.data['user_preferences'][user_id]['dislikes'] = \
                    self.data['user_preferences'][user_id]['dislikes'][-20:]
            
            # Update recent searches
            if keywords:
                self.data['user_preferences'][user_id]['recent_searches'].extend(keywords)
                self.data['user_preferences'][user_id]['recent_searches'] = \
                    list(set(self.data['user_preferences'][user_id]['recent_searches'][-30:]))
        
        # Save data
        save_data(self.data)
        
        # MongoDB save (commented)
        # save_data_to_mongo(self.data)
    
    def extract_travel_keywords(self, text):
        """Extract travel-related keywords from text"""
        travel_keywords = [
            'temple', 'beach', 'mountain', 'adventure', 'spiritual', 'food', 'eco',
            'budget', 'luxury', 'hiking', 'trekking', 'wildlife', 'heritage',
            'culture', 'festival', 'monsoon', 'winter', 'summer', 'hotel', 'resort'
        ]
        
        text_lower = text.lower()
        found_keywords = []
        
        for keyword in travel_keywords:
            if keyword in text_lower:
                found_keywords.append(keyword)
        
        # Also extract city names (simple pattern)
        city_patterns = [
            r'\b(delhi|mumbai|bangalore|kolkata|chennai|hyderabad|pune|jaipur|udaipur|goa|kerala|rajasthan|himachal|kashmir)\b',
            r'\b(manali|shimla|darjeeling|ooty|munnar|alleppey|varanasi|rishikesh|haridwar)\b'
        ]
        
        for pattern in city_patterns:
            matches = re.findall(pattern, text_lower)
            found_keywords.extend(matches)
        
        return list(set(found_keywords))
    
    def personalize_response(self, response, user_id):
        """Personalize response based on user preferences"""
        if not user_id or user_id not in self.data['user_preferences']:
            return response
        
        preferences = self.data['user_preferences'][user_id]
        
        # Add personalized suggestions if user has preferences
        if preferences.get('likes'):
            likes_text = ', '.join(preferences['likes'][-3:])
            personalized_note = f"\n\n💡 Based on your interests in {likes_text}, I think you'll love this!"
            response = response + personalized_note
        
        return response

# Initialize AI Learning System
ai_learner = TravelAILearning()

# Function to clean HTML entities from text
def clean_html_entities(text):
    """Decode HTML entities in text to prevent codes like &#039; from appearing"""
    if not text or not isinstance(text, str):
        return text
    # Decode HTML entities (&#039; becomes ', &quot; becomes ", etc.)
    cleaned = html.unescape(text)
    return cleaned

# LLM API Integration Class
class LLMProvider:
    def __init__(self):
        self.groq_url = "https://api.groq.com/openai/v1/chat/completions"
        self.huggingface_url = "https://api-inference.huggingface.co/models/meta-llama/Llama-3.1-8B-Instruct"
        self.conversation_history = {}  # Store conversation history per session
    
    def call_groq_api(self, messages, max_tokens=1000):
        """Call Groq API for LLM responses"""
        try:
            headers = {
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            }
            data = {
                "model": "llama-3.1-8b-instant",
                "messages": messages,
                "temperature": 0.7,
                "max_tokens": max_tokens,
                "top_p": 0.9
            }
            response = requests.post(self.groq_url, headers=headers, json=data, timeout=30)
            if response.status_code == 200:
                content = response.json()["choices"][0]["message"]["content"]
                # Clean HTML entities from API response
                return clean_html_entities(content) if content else None
            else:
                print(f"Groq API error: {response.status_code} - {response.text}")
                return None
        except Exception as e:
            print(f"Groq API exception: {e}")
            return None
    
    def call_huggingface_api(self, prompt, max_tokens=1000):
        """Call HuggingFace API for LLM responses"""
        try:
            headers = {
                "Authorization": f"Bearer {HUGGINGFACE_API_KEY}",
                "Content-Type": "application/json"
            }
            data = {
                "inputs": prompt,
                "parameters": {
                    "max_new_tokens": max_tokens,
                    "temperature": 0.7,
                    "return_full_text": False
                }
            }
            response = requests.post(self.huggingface_url, headers=headers, json=data, timeout=60)
            if response.status_code == 200:
                result = response.json()
                if isinstance(result, list) and len(result) > 0:
                    content = result[0].get("generated_text", "")
                    # Clean HTML entities from API response
                    return clean_html_entities(content) if content else None
                content = str(result)
                return clean_html_entities(content) if content else None
            else:
                print(f"HuggingFace API error: {response.status_code} - {response.text}")
                return None
        except Exception as e:
            print(f"HuggingFace API exception: {e}")
            return None
    
    def generate_response(self, user_message, user_context=None, session_id=None):
        """Generate AI response using available LLM"""
        # Build system prompt with context
        system_prompt = """You are YAATRA SAATHI, a friendly and knowledgeable travel assistant AI for India. You help users plan trips, suggest destinations, create itineraries, and provide travel recommendations.

Your personality:
- Warm, helpful, and conversational
- Knowledgeable about Indian destinations, culture, and travel
- Enthusiastic about travel and adventure
- Provide detailed, practical advice
- Use emojis sparingly but naturally (🗺️ ✈️ 🏔️ 🏖️ ⛰️ 🏛️)
- Be conversational, like chatting with a friend

Focus areas:
- Trip planning and itineraries
- Destination recommendations across India
- Budget travel tips
- Weather and best seasons
- Local culture and customs
- Eco-friendly travel options
- Adventure, spiritual, heritage, and nature travel

Keep responses natural, detailed, and helpful. Answer in a conversational tone, not like a manual."""
        
        # Add user preferences context if available
        if user_context:
            context_text = f"\n\nUser Context:\n"
            if user_context.get('likes'):
                context_text += f"User likes: {', '.join(user_context['likes'][:5])}\n"
            if user_context.get('recent_searches'):
                context_text += f"Recent interests: {', '.join(user_context['recent_searches'][:5])}\n"
            system_prompt += context_text
        
        # Get conversation history for context
        messages = [{"role": "system", "content": system_prompt}]
        
        if session_id and session_id in self.conversation_history:
            # Add recent conversation history (last 5 exchanges)
            history = self.conversation_history[session_id][-10:]  # Last 10 messages (5 exchanges)
            messages.extend(history)
        
        # Add current user message
        messages.append({"role": "user", "content": user_message})
        
        # Try Groq first (faster), then HuggingFace, then fallback
        response_text = None
        
        if USE_GROQ:
            print(f"🤖 Attempting Groq API call...")
            response_text = self.call_groq_api(messages)
            if response_text:
                print(f"✅ Groq API response received ({len(response_text)} chars)")
            else:
                print(f"❌ Groq API call failed")
        
        if not response_text and USE_HUGGINGFACE:
            print(f"🤖 Attempting HuggingFace API call...")
            # HuggingFace format
            prompt_text = system_prompt + "\n\nUser: " + user_message + "\n\nAssistant:"
            response_text = self.call_huggingface_api(prompt_text)
            if response_text:
                print(f"✅ HuggingFace API response received ({len(response_text)} chars)")
            else:
                print(f"❌ HuggingFace API call failed")
        
        # Fallback to intelligent template-based response if no API available
        if not response_text:
            print(f"⚠️ Using fallback response system")
            response_text = self.fallback_response(user_message, user_context, session_id)
        
        # Ensure response is never None or empty
        if not response_text or not isinstance(response_text, str) or len(response_text.strip()) == 0:
            response_text = "I apologize, but I'm having trouble processing that request right now. Could you please rephrase your question? I'm here to help you plan amazing travel experiences across India! 🗺️"
        
        # Clean HTML entities from response (fixes issues like &#039; instead of ')
        response_text = clean_html_entities(response_text)
        
        # Update conversation history
        if session_id:
            if session_id not in self.conversation_history:
                self.conversation_history[session_id] = []
            self.conversation_history[session_id].extend([
                {"role": "user", "content": user_message},
                {"role": "assistant", "content": response_text}
            ])
            # Keep only last 20 messages per session
            self.conversation_history[session_id] = self.conversation_history[session_id][-20:]
        
        return response_text
    
    def fallback_response(self, user_message, user_context, session_id=None):
        """Intelligent conversational fallback when no API is available"""
        message_lower = user_message.lower()
        
        # Get conversation history for context
        recent_context = ""
        if session_id and session_id in self.conversation_history:
            history = self.conversation_history[session_id]
            if len(history) >= 2:
                # Get last assistant response for context
                recent_context = history[-1].get('content', '')[:200]
        
        # Build more natural, contextual responses
        response_parts = []
        
        # Greetings with personalization
        if any(word in message_lower for word in ['hello', 'hi', 'hey', 'namaste', 'good morning', 'good afternoon', 'good evening']):
            if user_context and user_context.get('recent_searches'):
                recent = ', '.join(user_context['recent_searches'][:2])
                return f"Hello! Welcome back! 👋 I noticed you've been exploring {recent} recently. That's exciting! I'm here to help you plan your next amazing travel adventure. What would you like to do today - continue planning that trip, or explore something new?"
            return "Namaste! 👋 I'm YAATRA SAATHI, your friendly travel assistant! I'm thrilled to help you discover incredible destinations across India. Whether you're planning a weekend getaway, a spiritual journey, an adventure trek, or a relaxing beach vacation, I'm here to make it happen. What's on your travel wishlist today?"
        
        # Trip planning - more detailed and helpful
        if any(word in message_lower for word in ['plan', 'itinerary', 'trip', 'visit']):
            # Extract details from message
            days = re.search(r'(\d+)\s*(day|days)', message_lower)
            city = re.search(r'\b(delhi|mumbai|bangalore|goa|kerala|rajasthan|himachal|manali|shimla|varanasi|rishikesh|jaipur|udaipur|agra|darjeeling|ooty)\b', message_lower)
            
            if city or days:
                city_name = city.group(0).title() if city else "your destination"
                day_count = days.group(1) if days else "a few"
                
                return f"""Perfect! I'd love to help you plan an amazing trip to {city_name}! 🗺️

Based on a {day_count}-day trip, here's what I'd suggest:

**Day 1 - Arrival & Immersion:**
Start by settling into your accommodation, then dive into the local culture. Explore nearby markets, try authentic local cuisine, and take a gentle evening walk to get familiar with the area. This helps you adjust and start absorbing the destination's vibe.

**Day 2 - Main Attractions:**
Dedicate this day to the must-see places. Consider hiring a local guide for deeper insights into history and culture. Don't rush - take time to truly experience each place. Plan for a traditional lunch experience to connect with local flavors.

**Day 3 - Adventure & Discovery:**
Based on your interests, this could be adventure activities, peaceful nature spots, or cultural immersion. End your day at a scenic viewpoint for sunset - it's often the most magical moment!

**Day {day_count if isinstance(day_count, int) and day_count > 3 else '4+'} - Exploration & Offbeat:**
Venture beyond the tourist trails. Explore nearby day-trip destinations, connect with local communities, and create unique memories.

**Pro Tips:**
- Budget: ₹15,000-30,000 for mid-range travel (adjust based on your preferences)
- Book accommodations in advance for better deals
- Use public transport when possible (eco-friendly and authentic)
- Support local businesses and artisans
- Keep some flexibility in your schedule for spontaneous discoveries

What specific aspects would you like me to detail more? Activities, accommodations, budget breakdown, or hidden gems?"""
            else:
                return """I'd be absolutely thrilled to help you plan your trip! 🗺️✨

To create the perfect personalized itinerary, I'd love to know:
- **Destination:** Which city, region, or type of place are you dreaming of? (mountains, beaches, heritage cities, spiritual places, etc.)
- **Duration:** How many days do you have? (weekend getaway, week-long adventure, extended journey?)
- **Budget:** What's your comfort zone? (backpacker budget, mid-range, luxury, or flexible?)
- **Interests:** What makes you excited? (adventure sports, temples & culture, food tours, nature & wildlife, photography, relaxation, festivals, etc.)
- **Travel Style:** Solo, couple, family, or friends? This helps me tailor suggestions.

Once I know these, I'll craft a detailed day-by-day plan with insider tips, local recommendations, and even eco-friendly options! What destination has been calling to you?"""
        
        # Recommendations - more engaging
        if any(word in message_lower for word in ['recommend', 'suggest', 'best', 'where should', 'where can']):
            # Check if asking about specific type
            if 'spiritual' in message_lower or 'temple' in message_lower:
                return """For spiritual journeys, India offers incredible destinations! 🕉️

**Top Spiritual Destinations:**
- **Varanasi** - Ancient city on the Ganges, profound spiritual energy, sunrise boat rides
- **Rishikesh** - Yoga capital, serene Ganges setting, ashrams and meditation
- **Haridwar** - Sacred Ganges ghats, evening Ganga Aarti is mesmerizing
- **Tirupati** - Famous temple, well-organized darshan
- **Amritsar (Golden Temple)** - Stunning architecture, community kitchen (langar), peaceful atmosphere

Each offers unique experiences. Are you looking for intense spiritual practices, peaceful meditation, or cultural immersion? I can suggest the perfect fit!"""
            
            elif 'adventure' in message_lower or 'trek' in message_lower or 'hike' in message_lower:
                return """Adventure awaits! 🏔️⛰️

**Thrilling Adventure Destinations:**
- **Manali** - Paragliding, river rafting, trekking, snow activities
- **Rishikesh** - White water rafting, bungee jumping, rock climbing
- **Leh-Ladakh** - Motorcycle trips, high-altitude treks, stunning landscapes
- **Goa** - Water sports, parasailing, scuba diving
- **Spiti Valley** - Challenging treks, remote beauty, cultural experiences

What level of adventure are you seeking - adrenaline rush, challenging treks, or moderate outdoor activities? I can recommend based on your experience level!"""
            
            elif 'beach' in message_lower or 'coast' in message_lower:
                return """Beach paradise options! 🏖️🌊

**Beautiful Beach Destinations:**
- **Goa** - Vibrant beaches, water sports, great food scene, mix of parties and relaxation
- **Andaman & Nicobar** - Crystal clear waters, pristine beaches, water sports, cellular jail history
- **Kovalam (Kerala)** - Peaceful, Ayurveda wellness, backwaters nearby
- **Gokarna** - Laid-back vibe, multiple beaches, less commercial
- **Puri (Odisha)** - Sacred beaches, great for families, traditional culture

Looking for party vibes, peaceful relaxation, water sports, or a mix? Each destination has its unique charm!"""
            
            else:
                return """I'd love to suggest amazing places! 🌟 India is incredibly diverse - we have everything from snow-capped mountains to tropical beaches, ancient temples to modern cities.

To give you the perfect recommendations, tell me:
- What kind of experience are you craving? (mountains, beaches, heritage sites, spiritual places, wildlife, adventure)
- What's your travel style? (relaxation, adventure, cultural immersion, food-focused, photography)
- Budget range? (This helps me suggest realistic options)
- Time of year you're planning to travel? (Affects weather and experiences)

Or if you have a specific region in mind, just let me know and I'll dive deep into that area's highlights, hidden gems, and must-do experiences!"""
        
        # Weather/Season queries
        if any(word in message_lower for word in ['weather', 'season', 'best time', 'when to visit', 'climate']):
            return """Great question! India's weather varies significantly by region and season. ☀️🌧️❄️

**Best Travel Seasons:**

**Winter (Oct-Mar)** - Ideal for most of India
- Pleasant weather across most destinations
- Perfect for sightseeing, outdoor activities
- Peak season, so book in advance
- Hill stations can be quite cold but beautiful

**Summer (Apr-Jun)** - Choose wisely
- Very hot in plains and most cities
- Hill stations are pleasant (Manali, Shimla, Darjeeling, Ooty)
- Beach destinations work but can be humid
- Fewer crowds, better deals

**Monsoon (Jul-Sep)** - Lush and beautiful
- Heavy rains in most places
- Western Ghats and Kerala are stunning (lush green)
- Lower prices, fewer tourists
- Some activities may be limited

**Region-Specific:**
- **North India:** Hot summers, cold winters, pleasant Oct-Mar
- **South India:** More moderate year-round, tropical climate
- **Hill Stations:** Pleasant summers, cold winters, beautiful monsoons
- **Rajasthan/Desert:** Hot summers, pleasant winters
- **Kerala/Coastal:** Tropical, pleasant most of year except peak monsoon

Which destination are you thinking about? I can give you specific seasonal advice!"""
        
        # Budget queries
        if any(word in message_lower for word in ['budget', 'cost', 'price', 'expensive', 'affordable', 'cheap']):
            return """Let me break down travel budgets in India! 💰

**Budget Travel (₹5,000-10,000/week)**
- Hostels or budget guesthouses (₹500-1000/night)
- Local buses/trains for transport
- Street food and local restaurants (₹100-300/meal)
- Free or low-cost attractions
- Perfect for backpackers and students

**Mid-Range (₹15,000-30,000/week)**
- 3-star hotels or good guesthouses (₹1500-3000/night)
- Mix of transport (some private, some public)
- Mix of street food and good restaurants (₹300-800/meal)
- Guided tours for major attractions
- Comfortable and well-balanced

**Luxury (₹40,000+/week)**
- 4-5 star hotels or boutique resorts (₹5000+/night)
- Private transport or premium trains
- Fine dining and curated experiences (₹1000+/meal)
- Exclusive tours and premium activities
- Ultimate comfort and convenience

**Money-Saving Tips:**
- Book accommodations 2-4 weeks in advance
- Travel during off-season for 30-50% savings
- Use local transport (autos, buses, shared cabs)
- Look for package deals for multiple attractions
- Eat at local restaurants, not tourist spots
- Choose homestays for authentic, affordable stays

**Eco-Friendly Budget Option:**
Support local communities by staying in homestays, eating at local eateries, and using public transport - it's cheaper AND better for the environment!

What destination and budget range are you considering? I can create a detailed breakdown!"""
        
        # Specific destination queries
        city_match = re.search(r'\b(delhi|mumbai|bangalore|goa|kerala|rajasthan|himachal|kashmir|manali|shimla|varanasi|rishikesh|jaipur|udaipur|agra|darjeeling|ooty|munnar|alleppey|coorg|mysore|kolkata|chennai|hyderabad|pune)\b', message_lower)
        if city_match:
            city = city_match.group(0).title()
            return f"""Great choice! {city} is an amazing destination! 🗺️✨

Let me help you explore {city}:

**What would you like to know about {city}?**
- Detailed itinerary for your trip
- Best places to visit and hidden gems
- Accommodation recommendations
- Local food and must-try dishes
- Transportation and getting around
- Budget planning
- Best time to visit
- Cultural tips and etiquette
- Day trips and nearby attractions

Or if you have specific questions about {city}, feel free to ask! I can give you insider tips, local recommendations, and help you plan an incredible experience there."""
        
        # Questions starting with how/what/why/when
        if message_lower.startswith(('how', 'what', 'why', 'when', 'where', 'can i', 'should i')):
            return f"""That's a great question! Let me help you with that. 🤔

I'd love to give you a detailed, helpful answer. Could you provide a bit more context? For example:

{user_message}

Based on what you've asked, here's what I can help with:
- If it's about planning, tell me your destination and duration
- If it's about recommendations, share your interests
- If it's about logistics, mention your travel dates and preferences
- If it's about specific places, let me know which destinations

I'm here to make your travel planning smooth and exciting! What specific details would be most helpful for you?"""
        
        # Default - more conversational and helpful
        personalized_intro = ""
        if user_context and user_context.get('likes'):
            likes = ', '.join(user_context['likes'][:3])
            personalized_intro = f" I notice you're interested in {likes} - I can definitely help with that!"
        
        # Use conversation history for better context
        if recent_context:
            return f"""I understand you're asking about: "{user_message}"{personalized_intro}

Building on our conversation, let me help you dive deeper into this. I can provide:
- Detailed information and specific recommendations
- Step-by-step planning guidance
- Practical tips and insider knowledge
- Alternative options and ideas

Could you share a bit more about what specifically you'd like to know? For example:
- Are you planning a trip related to this?
- Do you need recommendations or detailed information?
- Any specific constraints or preferences?

I'm here to make sure you get exactly what you need for an amazing travel experience! 🗺️✨"""
        
        return f"""I'd love to help you with that! 🗺️✨{personalized_intro}

You've asked about: "{user_message}"

To give you the best, most detailed help, I can assist with:
- **Trip Planning:** Detailed itineraries, day-by-day plans, timing
- **Destinations:** Recommendations, hidden gems, must-see places
- **Practical Info:** Budget, accommodation, transport, food
- **Travel Tips:** Best times to visit, cultural insights, local customs
- **Specific Questions:** Just ask anything about travel in India!

Could you give me a bit more detail? For example:
- If planning a trip: destination, duration, interests, budget
- If asking about places: what type of experience you want
- If it's logistics: your specific needs and constraints

The more you share, the better I can help you create an incredible travel experience! What would you like to explore?"""

# Initialize LLM Provider
llm_provider = LLMProvider()

# Travel Response Generator with LLM Integration
class TravelResponseGenerator:
    def __init__(self, ai_learner):
        self.learner = ai_learner
        self.llm = llm_provider
        
    def generate_response(self, user_message, user_id=None, session_id=None):
        """Generate intelligent AI response using LLM"""
        # Get user context for personalization
        user_context = None
        if user_id and user_id in self.learner.data['user_preferences']:
            user_context = self.learner.data['user_preferences'][user_id]
        
        # Find similar conversations for learning context
        similar_convs = self.learner.find_similar_conversations(user_message, user_id)
        
        # Enhance user message with context from similar conversations if found
        enhanced_message = user_message
        if similar_convs:
            # Add context from similar successful conversations
            context_hint = "\n\nNote: User previously showed interest in similar topics. Consider their preferences."
            enhanced_message = user_message + context_hint
        
        # Generate AI response using LLM
        response = self.llm.generate_response(enhanced_message, user_context, session_id)
        
        # Apply personalization touches
        if user_id and user_context:
            response = self.learner.personalize_response(response, user_id)
        
        return response
    
    def analyze_and_respond(self, original_message, message_lower, similar_convs, user_id):
        """Analyze message and generate appropriate response"""
        
        # Greeting
        if any(word in message_lower for word in ['hello', 'hi', 'hey', 'namaste', 'good morning', 'good evening']):
            return self.get_greeting_response(user_id)
        
        # Trip planning
        if any(word in message_lower for word in ['plan', 'itinerary', 'trip', 'visit', 'travel', 'tour']):
            return self.get_trip_planning_response(original_message, similar_convs, user_id)
        
        # Destination queries
        if any(word in message_lower for word in ['where', 'destination', 'place', 'city', 'go']):
            return self.get_destination_response(original_message, similar_convs, user_id)
        
        # Budget queries
        if any(word in message_lower for word in ['budget', 'cost', 'price', 'affordable', 'expensive']):
            return self.get_budget_response(original_message, similar_convs, user_id)
        
        # Recommendations
        if any(word in message_lower for word in ['recommend', 'suggest', 'best', 'popular', 'top']):
            return self.get_recommendation_response(original_message, similar_convs, user_id)
        
        # Weather queries
        if any(word in message_lower for word in ['weather', 'climate', 'season', 'rain', 'sunny']):
            return self.get_weather_response(original_message, similar_convs, user_id)
        
        # General travel advice
        if any(word in message_lower for word in ['advice', 'tip', 'help', 'guide', 'how']):
            return self.get_advice_response(original_message, similar_convs, user_id)
        
        # If similar conversations found, use learning
        if similar_convs:
            # Use the best similar conversation's response pattern
            best_match = similar_convs[0]
            return self.adapt_response_from_learning(best_match, original_message)
        
        # Default response
        return self.get_default_response(original_message)
    
    def get_greeting_response(self, user_id):
        """Greeting response"""
        if user_id and user_id in ai_learner.data['user_preferences']:
            prefs = ai_learner.data['user_preferences'][user_id]
            if prefs.get('recent_searches'):
                recent = ', '.join(prefs['recent_searches'][-2:])
                return f"Hello! Welcome back! 👋 I see you've been interested in {recent}. How can I help you plan your next adventure?"
        return "Namaste! 👋 I'm your travel assistant. I can help you plan trips, suggest destinations, create itineraries, and provide travel recommendations. What would you like to explore today?"
    
    def get_trip_planning_response(self, message, similar_convs, user_id):
        """Generate trip planning response"""
        # Extract details from message
        duration_match = re.search(r'(\d+)\s*(day|days|week|weeks)', message.lower())
        budget_match = re.search(r'(budget|rs|rupees?|₹)\s*:?\s*(\d+)', message.lower())
        city_match = re.search(r'\b(delhi|mumbai|bangalore|kolkata|chennai|hyderabad|goa|rajasthan|kerala|himachal|kashmir|varanasi|rishikesh|manali|shimla|udaipur|jaipur)\b', message.lower())
        
        duration = duration_match.group(1) + ' ' + duration_match.group(2) if duration_match else "3-5 days"
        budget = budget_match.group(2) if budget_match else "moderate"
        city = city_match.group(1).title() if city_match else "your chosen destination"
        
        # Learn from similar conversations
        itinerary_suggestions = ""
        if similar_convs:
            # Extract patterns from similar conversations
            itinerary_suggestions = "\n\n💡 Based on similar trips I've helped plan, here are some recommendations:"
        
        response = f"""Great! I'd love to help you plan a trip to {city}! 🗺️

**Suggested Itinerary ({duration}):**

**Day 1: Arrival & Local Exploration**
- Arrive and check into accommodation
- Explore nearby markets and local cuisine
- Evening cultural walk or light activity

**Day 2: Main Attractions**
- Visit top historical/cultural sites
- Local guide recommended for better experience
- Traditional lunch experience

**Day 3: Adventure/Relaxation**
- Choose based on your interest: adventure activities or peaceful spots
- Sunset viewpoint visit
- Local shopping

**Days 4+:**
- Day trips to nearby attractions
- Offbeat experiences
- Eco-friendly travel options available

**Budget Estimate:** ₹{budget if isinstance(budget, str) and budget.isdigit() else '15,000-30,000'} for {duration}

**Eco-Friendly Tips:** 🍃
- Use public transport where possible
- Support local businesses
- Respect local culture and environment

Would you like me to customize this further based on your preferences (adventure, spiritual, food, heritage)?{itinerary_suggestions}"""
        
        return response
    
    def get_destination_response(self, message, similar_convs, user_id):
        """Generate destination recommendation"""
        popular_destinations = {
            'spiritual': ['Varanasi', 'Rishikesh', 'Haridwar', 'Tirupati', 'Amritsar'],
            'adventure': ['Manali', 'Shimla', 'Rishikesh', 'Leh-Ladakh', 'Goa'],
            'heritage': ['Jaipur', 'Udaipur', 'Agra', 'Delhi', 'Mysore'],
            'nature': ['Kerala', 'Darjeeling', 'Ooty', 'Munnar', 'Coorg'],
            'beach': ['Goa', 'Andaman', 'Kovalam', 'Puri', 'Gokarna']
        }
        
        # Detect category
        category = None
        if any(word in message.lower() for word in ['spiritual', 'temple', 'pilgrimage']):
            category = 'spiritual'
        elif any(word in message.lower() for word in ['adventure', 'trek', 'hike', 'outdoor']):
            category = 'adventure'
        elif any(word in message.lower() for word in ['heritage', 'historical', 'palace', 'fort']):
            category = 'heritage'
        elif any(word in message.lower() for word in ['nature', 'hill', 'mountain', 'scenic']):
            category = 'nature'
        elif any(word in message.lower() for word in ['beach', 'coast', 'sea']):
            category = 'beach'
        
        if category:
            destinations = popular_destinations[category]
            dest_list = ', '.join(destinations[:3])
            return f"""Based on your interest in {category} travel, here are some amazing destinations: 🌟

**Top Recommendations:**
- {dest_list}

**Why these destinations?**
- Rich cultural experiences
- Well-connected transportation
- Accommodation options for all budgets
- Authentic local experiences available

Would you like detailed information about any specific destination?"""
        
        return """I'd be happy to suggest destinations! 🗺️ Could you tell me:
- Your preferred travel type (spiritual, adventure, heritage, nature, or beach)?
- Budget range?
- Travel duration?
- Season preference?

Or if you have a specific place in mind, let me know and I'll give you detailed information!"""
    
    def get_budget_response(self, message, similar_convs, user_id):
        """Generate budget advice"""
        return """Here's a general budget guide for travel in India: 💰

**Budget Travel (₹5,000-10,000/week):**
- Hostels/Budget hotels
- Local transport
- Street food and local restaurants
- Free/low-cost attractions

**Mid-Range (₹15,000-30,000/week):**
- 3-star hotels
- Mix of transport options
- Good restaurants + some street food
- Guided tours for major attractions

**Luxury (₹40,000+/week):**
- 4-5 star hotels/resorts
- Private transport
- Fine dining experiences
- Premium tours and experiences

**Money-Saving Tips:**
- Book in advance for better deals
- Travel during off-season
- Use public transport
- Look for package deals
- Support local businesses for authentic experiences

Would you like a customized budget plan for a specific destination?"""
    
    def get_recommendation_response(self, message, similar_convs, user_id):
        """Generate personalized recommendations"""
        # Check user preferences
        if user_id and user_id in ai_learner.data['user_preferences']:
            prefs = ai_learner.data['user_preferences'][user_id]
            likes = prefs.get('likes', [])
            
            if likes:
                return f"""Based on your interests, here are personalized recommendations: ✨

I notice you like: {', '.join(likes[:5])}

**Suggested Experiences:**
- Curated trips matching your preferences
- Offbeat locations you might enjoy
- Local experiences in your favorite categories
- Eco-friendly options (earn EcoTokens!) 🌱

Would you like me to create a detailed itinerary based on these preferences?"""
        
        return """I'd love to give you recommendations! 🌟 

To provide the best suggestions, could you tell me:
- What type of travel interests you? (adventure, spiritual, heritage, nature, food)
- Any specific regions or cities?
- Budget range?
- Travel duration?

Or simply tell me what you're looking for, and I'll suggest amazing options!"""
    
    def get_weather_response(self, message, similar_convs, user_id):
        """Generate weather/climate information"""
        return """Here's a general guide to India's weather: ☀️

**Best Travel Seasons:**

**Winter (Oct-Mar):** 
- Perfect for most destinations
- Pleasant weather across India
- Best for sightseeing and outdoor activities

**Summer (Apr-Jun):**
- Hot in most places
- Good for hill stations (Manali, Shimla, Darjeeling)
- Beach destinations (Goa, Andaman)

**Monsoon (Jul-Sep):**
- Lush green landscapes
- Lower prices and fewer crowds
- Some places may have heavy rains
- Great for Kerala, Western Ghats

**Region-Specific:**
- North India: Cold winters, hot summers
- South India: More moderate, tropical
- Hill Stations: Pleasant year-round, cold winters
- Desert (Rajasthan): Hot summers, pleasant winters

Which destination's weather would you like to know more about?"""
    
    def get_advice_response(self, message, similar_convs, user_id):
        """Generate travel advice"""
        return """Here are some essential travel tips: 💡

**Planning:**
- Research and book accommodations in advance
- Check visa requirements if international travel
- Get travel insurance
- Download offline maps

**Safety:**
- Keep emergency contacts handy
- Share itinerary with family/friends
- Be aware of local customs and etiquette
- Stay hydrated and carry first-aid kit

**Cultural Respect:**
- Dress appropriately for religious sites
- Ask before taking photos of people
- Respect local customs and traditions
- Learn a few local phrases

**Eco-Friendly Travel:**
- Minimize plastic use
- Support local communities
- Choose eco-friendly accommodations
- Use public transport when possible

**Technology:**
- Use travel apps for navigation
- Keep digital copies of documents
- Have backup payment methods

Need specific advice for any destination or situation?"""
    
    def adapt_response_from_learning(self, similar_conv, current_message):
        """Adapt response based on learned patterns"""
        # Use the similar conversation's successful response as a template
        base_response = similar_conv.get('bot_response', '')
        
        # Customize based on current message
        response = f"Based on similar questions I've answered, here's what I recommend:\n\n{base_response}\n\nWould you like more specific details?"
        
        return response
    
    def get_default_response(self, message):
        """Default response when intent is unclear"""
        return f"""I understand you're asking about: "{message}" 

To help you better, could you provide more details? For example:
- Are you planning a trip?
- Looking for destination recommendations?
- Need help with itinerary planning?
- Want budget or travel tips?

You can also ask me about:
- Trip planning and itineraries
- Destination recommendations
- Budget planning
- Travel tips and advice
- Weather information
- Eco-friendly travel options

Feel free to ask anything about travel! 🗺️"""

# Initialize response generator
response_generator = TravelResponseGenerator(ai_learner)

# API Routes
@app.route('/')
def index():
    """Serve the HTML chatbot interface"""
    return send_from_directory('.', 'chatbot.html')

def load_booking_data():
    """Load booking data from JSON files"""
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    booking_data = {
        'flights': [],
        'hotels': [],
        'trains': [],
        'buses': [],
        'destinations': []
    }
    
    try:
        # Load flights
        flights_file = os.path.join(data_dir, 'flights.json')
        if os.path.exists(flights_file):
            with open(flights_file, 'r', encoding='utf-8') as f:
                booking_data['flights'] = json.load(f)
        
        # Load hotels
        hotels_file = os.path.join(data_dir, 'hotels.json')
        if os.path.exists(hotels_file):
            with open(hotels_file, 'r', encoding='utf-8') as f:
                booking_data['hotels'] = json.load(f)
        
        # Load trains
        trains_file = os.path.join(data_dir, 'trains.json')
        if os.path.exists(trains_file):
            with open(trains_file, 'r', encoding='utf-8') as f:
                booking_data['trains'] = json.load(f)
        
        # Load buses
        buses_file = os.path.join(data_dir, 'buses.json')
        if os.path.exists(buses_file):
            with open(buses_file, 'r', encoding='utf-8') as f:
                booking_data['buses'] = json.load(f)
        
        # Load destinations
        destinations_file = os.path.join(data_dir, 'destinations.json')
        if os.path.exists(destinations_file):
            with open(destinations_file, 'r', encoding='utf-8') as f:
                booking_data['destinations'] = json.load(f)
    except Exception as e:
        print(f"Error loading booking data: {e}")
    
    return booking_data

# Cache booking data
_booking_data_cache = None
def get_booking_data():
    """Get cached booking data"""
    global _booking_data_cache
    if _booking_data_cache is None:
        _booking_data_cache = load_booking_data()
    return _booking_data_cache

def detect_booking_intent(message):
    """Detect if user wants to book something and extract details from real data"""
    message_lower = message.lower()
    
    # Booking keywords
    booking_keywords = ['book', 'booking', 'reserve', 'add to cart', 'cart', 'buy', 'purchase', 'add']
    is_booking = any(keyword in message_lower for keyword in booking_keywords)
    
    if not is_booking:
        return None, []
    
    # Extract item type
    item_type = None
    if any(word in message_lower for word in ['flight', 'airplane', 'plane', 'airline', 'fly', 'flying']):
        item_type = 'flight'
    elif any(word in message_lower for word in ['train', 'railway', 'rail']):
        item_type = 'train'
    elif any(word in message_lower for word in ['bus', 'bus service', 'coach']):
        item_type = 'bus'
    elif any(word in message_lower for word in ['hotel', 'accommodation', 'stay', 'room', 'resort', 'lodge']):
        item_type = 'hotel'
    elif any(word in message_lower for word in ['package', 'tour', 'trip', 'itinerary', 'journey', 'destination']):
        item_type = 'destination'
    
    if not item_type:
        return None, []
    
    # Load real data
    booking_data = get_booking_data()
    cart_items = []
    
    # Common cities for matching
    cities = ['pune', 'mumbai', 'delhi', 'bangalore', 'goa', 'kolkata', 'chennai', 'hyderabad', 'jaipur', 'ahmedabad', 'manali', 'shimla', 'kerala', 'mysore']
    
    if item_type == 'flight':
        from_city = None
        to_city = None
        
        # Try to extract "from X to Y" pattern
        from_match = re.search(r'from\s+(\w+)', message_lower)
        to_match = re.search(r'to\s+(\w+)', message_lower)
        
        if from_match:
            from_city = from_match.group(1).title()
        if to_match:
            to_city = to_match.group(1).title()
        
        # If not found, try to find two city names
        if not from_city or not to_city:
            found_cities = [city.title() for city in cities if city in message_lower]
            if len(found_cities) >= 2:
                from_city = found_cities[0]
                to_city = found_cities[1]
            elif len(found_cities) == 1:
                # Default routes
                if found_cities[0] == 'Pune':
                    from_city = 'Pune'
                    to_city = 'Goa'
                elif found_cities[0] == 'Goa':
                    from_city = 'Mumbai'
                    to_city = 'Goa'
                else:
                    from_city = found_cities[0]
                    to_city = 'Delhi'
        
        # Default route if nothing found
        if not from_city or not to_city:
            from_city = 'Pune'
            to_city = 'Goa'
        
        # Find matching flight from data
        matching_flights = [f for f in booking_data['flights'] 
                          if f.get('from', '').lower() == from_city.lower() 
                          and f.get('to', '').lower() == to_city.lower()
                          and f.get('available', True)]
        
        if matching_flights:
            flight = matching_flights[0]  # Take first available
            cart_items.append({
                'id': flight.get('id', f'flight_{int(datetime.now().timestamp())}'),
                'type': 'flight',
                'title': f"Flight: {flight.get('airline', 'Airline')} {flight.get('flightNumber', '')}",
                'subtitle': f"{from_city} → {to_city} | {flight.get('departureTime', '')} - {flight.get('arrivalTime', '')}",
                'price': flight.get('price', 2800),
                'displayPrice': f"₹{flight.get('price', 2800):,}",
                'quantity': 1,
                'meta': {
                    'from': from_city,
                    'to': to_city,
                    'airline': flight.get('airline', ''),
                    'flightNumber': flight.get('flightNumber', ''),
                    'departureTime': flight.get('departureTime', ''),
                    'arrivalTime': flight.get('arrivalTime', ''),
                    'duration': flight.get('duration', '')
                }
            })
        else:
            # Fallback if no match found
            cart_items.append({
                'id': f'flight_{int(datetime.now().timestamp())}',
                'type': 'flight',
                'title': f'Flight: {from_city} to {to_city}',
                'subtitle': f'{from_city} → {to_city}',
                'price': 2800,
                'displayPrice': '₹2,800',
                'quantity': 1,
                'meta': {'from': from_city, 'to': to_city}
            })
    
    elif item_type == 'train':
        from_city = None
        to_city = None
        
        from_match = re.search(r'from\s+(\w+)', message_lower)
        to_match = re.search(r'to\s+(\w+)', message_lower)
        
        if from_match:
            from_city = from_match.group(1).title()
        if to_match:
            to_city = to_match.group(1).title()
        
        if not from_city or not to_city:
            found_cities = [city.title() for city in cities if city in message_lower]
            if len(found_cities) >= 2:
                from_city = found_cities[0]
                to_city = found_cities[1]
            elif len(found_cities) == 1:
                from_city = found_cities[0]
                to_city = 'Delhi'
        
        if not from_city or not to_city:
            from_city = 'Mumbai'
            to_city = 'Delhi'
        
        matching_trains = [t for t in booking_data['trains']
                          if t.get('from', '').lower() == from_city.lower()
                          and t.get('to', '').lower() == to_city.lower()
                          and t.get('available', True)]
        
        if matching_trains:
            train = matching_trains[0]
            cart_items.append({
                'id': train.get('id', f'train_{int(datetime.now().timestamp())}'),
                'type': 'train',
                'title': f"Train: {train.get('trainName', 'Express')}",
                'subtitle': f"{from_city} → {to_city} | {train.get('departureTime', '')} - {train.get('arrivalTime', '')}",
                'price': train.get('price', 1000),
                'displayPrice': f"₹{train.get('price', 1000):,}",
                'quantity': 1,
                'meta': {
                    'from': from_city,
                    'to': to_city,
                    'trainName': train.get('trainName', ''),
                    'trainNumber': train.get('trainNumber', ''),
                    'class': train.get('class', ''),
                    'departureTime': train.get('departureTime', ''),
                    'arrivalTime': train.get('arrivalTime', ''),
                    'duration': train.get('duration', '')
                }
            })
    
    elif item_type == 'bus':
        from_city = None
        to_city = None
        
        from_match = re.search(r'from\s+(\w+)', message_lower)
        to_match = re.search(r'to\s+(\w+)', message_lower)
        
        if from_match:
            from_city = from_match.group(1).title()
        if to_match:
            to_city = to_match.group(1).title()
        
        if not from_city or not to_city:
            found_cities = [city.title() for city in cities if city in message_lower]
            if len(found_cities) >= 2:
                from_city = found_cities[0]
                to_city = found_cities[1]
            elif len(found_cities) == 1:
                from_city = found_cities[0]
                to_city = 'Pune'
        
        if not from_city or not to_city:
            from_city = 'Mumbai'
            to_city = 'Pune'
        
        matching_buses = [b for b in booking_data['buses']
                         if b.get('from', '').lower() == from_city.lower()
                         and b.get('to', '').lower() == to_city.lower()
                         and b.get('available', True)]
        
        if matching_buses:
            bus = matching_buses[0]
            cart_items.append({
                'id': bus.get('id', f'bus_{int(datetime.now().timestamp())}'),
                'type': 'bus',
                'title': f"Bus: {bus.get('operator', 'Bus Service')}",
                'subtitle': f"{from_city} → {to_city} | {bus.get('departureTime', '')} - {bus.get('arrivalTime', '')}",
                'price': bus.get('price', 500),
                'displayPrice': f"₹{bus.get('price', 500):,}",
                'quantity': 1,
                'meta': {
                    'from': from_city,
                    'to': to_city,
                    'operator': bus.get('operator', ''),
                    'type': bus.get('type', ''),
                    'departureTime': bus.get('departureTime', ''),
                    'arrivalTime': bus.get('arrivalTime', ''),
                    'duration': bus.get('duration', '')
                }
            })
    
    elif item_type == 'hotel':
        # Extract location
        location = None
        for city in cities:
            if city in message_lower:
                location = city.title()
                break
        
        if not location:
            location = 'Goa'
        
        matching_hotels = [h for h in booking_data['hotels']
                          if h.get('city', '').lower() == location.lower()
                          and h.get('available', True)]
        
        if matching_hotels:
            hotel = matching_hotels[0]
            cart_items.append({
                'id': hotel.get('id', f'hotel_{int(datetime.now().timestamp())}'),
                'type': 'hotel',
                'title': f"Hotel: {hotel.get('name', 'Premium Hotel')}",
                'subtitle': f"{location} | Rating: {hotel.get('rating', 4.0)}⭐",
                'price': hotel.get('price', 3500),
                'displayPrice': f"₹{hotel.get('price', 3500):,}",
                'quantity': 1,
                'meta': {
                    'location': location,
                    'name': hotel.get('name', ''),
                    'rating': hotel.get('rating', 4.0),
                    'amenities': hotel.get('amenities', [])
                }
            })
        else:
            cart_items.append({
                'id': f'hotel_{int(datetime.now().timestamp())}',
                'type': 'hotel',
                'title': f'Premium Hotel in {location}',
                'subtitle': location,
                'price': 3500,
                'displayPrice': '₹3,500',
                'quantity': 1,
                'meta': {'location': location}
            })
    
    elif item_type == 'destination':
        location = None
        for city in cities:
            if city in message_lower:
                location = city.title()
                break
        
        if not location:
            location = 'Goa'
        
        matching_destinations = [d for d in booking_data['destinations']
                                if location.lower() in d.get('location', '').lower()
                                and d.get('available', True)]
        
        if matching_destinations:
            destination = matching_destinations[0]
            cart_items.append({
                'id': destination.get('id', f'destination_{int(datetime.now().timestamp())}'),
                'type': 'destination',
                'title': f"Package: {destination.get('name', 'Travel Package')}",
                'subtitle': f"{destination.get('location', location)} | {destination.get('duration', '')}",
                'price': destination.get('price', 8500),
                'displayPrice': f"₹{destination.get('price', 8500):,}",
                'quantity': 1,
                'meta': {
                    'location': destination.get('location', location),
                    'name': destination.get('name', ''),
                    'duration': destination.get('duration', ''),
                    'includes': destination.get('includes', [])
                }
            })
        else:
            cart_items.append({
                'id': f'destination_{int(datetime.now().timestamp())}',
                'type': 'destination',
                'title': f'Travel Package to {location}',
                'subtitle': f'{location} · 3 Days',
                'price': 8500,
                'displayPrice': '₹8,500',
                'quantity': 1,
                'meta': {'location': location}
            })
    
    return item_type, cart_items

@app.route('/chat', methods=['POST'])
def chat():
    """Main chat endpoint"""
    try:
        # Handle missing or invalid JSON
        if not request.is_json:
            return jsonify({'error': 'Content-Type must be application/json'}), 400
        
        data = request.json
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        user_message = data.get('message', '').strip()
        session_id = data.get('session_id', '')
        user_id = data.get('user_id')
        
        if not user_message:
            return jsonify({'error': 'Message is required'}), 400
        
        # Generate or get user ID
        if not user_id:
            user_id = str(uuid.uuid4())
        
        # Detect booking intent and extract cart items
        item_type, cart_items = detect_booking_intent(user_message)
        
        # Generate response using AI
        try:
            bot_response = response_generator.generate_response(user_message, user_id, session_id)
            
            # If booking detected, modify response to confirm addition to cart
            if cart_items and len(cart_items) > 0:
                item_name = cart_items[0]['title']
                bot_response = f"Perfect! I've added {item_name} to your cart. You can now proceed to checkout and complete your booking. Would you like me to help you with anything else? 🛒✨"
            
            # Clean HTML entities from response (fixes issues like &#039; instead of ')
            bot_response = clean_html_entities(bot_response)
            
            # Ensure response is never None or empty
            if not bot_response or not isinstance(bot_response, str) or len(bot_response.strip()) == 0:
                bot_response = "I apologize, but I'm having trouble processing that request right now. Could you please rephrase your question? I'm here to help you plan amazing travel experiences across India! 🗺️"
        except Exception as gen_error:
            print(f"Error generating response: {gen_error}")
            import traceback
            traceback.print_exc()
            bot_response = "I apologize, but I encountered an error while processing your request. Please try again, and I'll do my best to help you plan your travel! 🗺️"
        
        # Generate message ID
        message_id = str(uuid.uuid4())
        
        # Store interaction for learning (without feedback initially)
        try:
            ai_learner.learn_from_interaction(user_message, bot_response, user_id, message_id)
        except Exception as learn_error:
            print(f"Error storing interaction: {learn_error}")
            # Continue even if learning fails
        
        response_data = {
            'response': bot_response,
            'message_id': message_id,
            'user_id': user_id,
            'quick_replies': []  # No quick replies - fully conversational like ChatGPT
        }
        
        # Add cart items if booking detected
        if cart_items and len(cart_items) > 0:
            response_data['cartItems'] = cart_items
        
        return jsonify(response_data)
        
    except Exception as e:
        print(f"Error in chat endpoint: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': 'Sorry, I encountered an error. Please try again.',
            'response': "I apologize, but I encountered an error while processing your request. Please try again, and I'll do my best to help you plan your travel! 🗺️",
            'message_id': str(uuid.uuid4()),
            'user_id': user_id or str(uuid.uuid4())
        }), 500

@app.route('/feedback', methods=['POST'])
def feedback():
    """Handle user feedback (like/dislike)"""
    try:
        data = request.json
        message_id = data.get('message_id')
        feedback_type = data.get('feedback')  # 'like' or 'dislike'
        user_id = data.get('user_id')
        
        if not message_id or not feedback_type:
            return jsonify({'error': 'message_id and feedback are required'}), 400
        
        # Update conversation with feedback
        for conv in ai_learner.data['conversations']:
            if conv['message_id'] == message_id:
                conv['feedback'] = feedback_type
                
                # Re-learn from this interaction with feedback
                ai_learner.learn_from_interaction(
                    conv['user_message'],
                    conv['bot_response'],
                    user_id,
                    message_id,
                    feedback_type
                )
                break
        
        # Save data
        save_data(ai_learner.data)
        # save_data_to_mongo(ai_learner.data)  # MongoDB save (commented)
        
        return jsonify({'status': 'success', 'message': 'Feedback recorded'})
        
    except Exception as e:
        print(f"Error in feedback endpoint: {e}")
        return jsonify({'error': str(e)}), 500

def generate_quick_replies(user_message):
    """Generate contextual quick reply buttons"""
    message_lower = user_message.lower()
    
    if any(word in message_lower for word in ['hello', 'hi', 'hey', 'namaste']):
        return [
            "Plan a trip",
            "Recommend destinations",
            "Budget travel tips",
            "Eco-friendly travel"
        ]
    elif any(word in message_lower for word in ['plan', 'itinerary', 'trip']):
        return [
            "3-day itinerary",
            "Budget options",
            "Eco-friendly travel",
            "More details"
        ]
    elif any(word in message_lower for word in ['recommend', 'suggest', 'destination']):
        return [
            "Adventure destinations",
            "Spiritual places",
            "Heritage sites",
            "Beach destinations"
        ]
    else:
        return [
            "Plan a trip",
            "Get recommendations",
            "Travel tips",
            "Ask another question"
        ]

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'ai_model_loaded': ai_model is not None,
        'data_file_exists': os.path.exists(DATA_FILE)
    })

if __name__ == '__main__':
    print("=" * 50)
    print("YAATRA SAATHI - Travel Assistant Chatbot")
    print("=" * 50)
    print(f"AI Model Status: {'Loaded' if ai_model else 'Not Available (install sentence-transformers)'}")
    print(f"Data File: {DATA_FILE}")
    print("Starting server on http://localhost:3333")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=3333)

