import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './CategoryDetail.css';

// FAQ Accordion Component
const FAQAccordion = ({ faqs }) => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="faq-container">
      {faqs.map((faq, index) => (
        <div key={index} className={`faq-item ${openIndex === index ? 'open' : ''}`}>
          <button className="faq-question" onClick={() => toggleFAQ(index)}>
            <span>{faq.question}</span>
            <span className="faq-icon">{openIndex === index ? '−' : '+'}</span>
          </button>
          <div className="faq-answer">
            <p>{faq.answer}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

// Mock data for category details
const categoryData = {
  spiritual: {
    id: 'spiritual',
    title: 'Spiritual Journeys',
    icon: '🕉️',
    description: 'Embark on a soulful journey to sacred destinations that have been centers of spirituality for centuries. Experience the divine energy of ancient temples, ashrams, and holy rivers.',
    image: 'https://images.unsplash.com/photo-1585506942814-ec50a750f01c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Varanasi, Uttar Pradesh', image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1374&q=80', price: 12000, duration: '3 Days', description: 'Experience the spiritual essence of Varanasi with Ganga Aarti, temple visits, and boat rides on the sacred river.' },
      { id: 2, name: 'Golden Temple, Amritsar', image: 'https://images.unsplash.com/photo-1582972236019-e3f5b5dd3e77?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80', price: 8500, duration: '2 Days', description: 'Visit the holiest Sikh shrine, experience Langar, and explore the rich history of Amritsar.' },
      { id: 3, name: 'Tirupati, Andhra Pradesh', image: 'https://images.unsplash.com/photo-1585506942814-ec50a750f01c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80', price: 10000, duration: '2 Days', description: 'Seek blessings at the famous Tirumala Venkateswara Temple and explore the scenic hills.' },
      { id: 4, name: 'Rishikesh, Uttarakhand', image: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80', price: 9500, duration: '3 Days', description: 'Yoga capital of the world with Ganga Aarti, adventure activities, and spiritual retreats.' },
    ],
    tips: [
      'Dress modestly when visiting religious sites',
      'Respect local customs and traditions',
      'Check temple timings and dress codes in advance',
      'Be mindful of photography restrictions',
      'Consider visiting during off-peak hours for a more peaceful experience'
    ],
    faqs: [
      { question: 'What is the best time to visit spiritual destinations?', answer: 'Early morning hours (5-8 AM) are ideal for spiritual visits as they offer a peaceful atmosphere and fewer crowds. Many temples also have special morning rituals.' },
      { question: 'Are there any dress code requirements?', answer: 'Yes, most spiritual sites require modest clothing. Avoid shorts, sleeveless tops, and revealing attire. Some temples provide coverings at the entrance.' },
      { question: 'Can I take photographs at spiritual sites?', answer: 'Photography policies vary by location. Some temples allow photography in outer areas but restrict it in sanctums. Always check and respect the rules.' },
      { question: 'How do I prepare for a spiritual journey?', answer: 'Research the destination, understand local customs, pack appropriate clothing, and maintain a respectful attitude. Consider learning basic prayers or mantras if visiting Hindu temples.' }
    ]
  },
  adventure: {
    id: 'adventure',
    title: 'Adventure & Trekking',
    icon: '⛰️',
    description: 'Thrilling treks, water sports, and adrenaline-pumping activities for adventure seekers. From mountain climbing to river rafting, experience the thrill of adventure.',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Manali, Himachal Pradesh', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 2, name: 'Rishikesh, Uttarakhand', image: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 3, name: 'Ladakh, Jammu & Kashmir', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 4, name: 'Spiti Valley, Himachal Pradesh', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
    ],
    tips: [
      'Always check weather conditions before starting any adventure activity',
      'Carry proper gear and equipment for your chosen activity',
      'Stay hydrated and carry sufficient water',
      'Inform someone about your itinerary and expected return time',
      'Respect nature and follow Leave No Trace principles'
    ],
    faqs: [
      { question: 'What fitness level is required for trekking?', answer: 'It depends on the trek difficulty. Easy treks require basic fitness, while challenging ones need good cardiovascular health and stamina. Start with easier treks if you are a beginner.' },
      { question: 'What equipment do I need for adventure activities?', answer: 'Essential items include proper footwear, weather-appropriate clothing, first aid kit, water bottles, navigation tools, and activity-specific gear. Many tour operators provide equipment.' },
      { question: 'Is it safe to go on solo adventures?', answer: 'While solo adventures are possible, it is safer to go with a group or guide, especially in remote areas. Always inform someone about your plans and carry emergency communication devices.' },
      { question: 'What is the best season for adventure activities?', answer: 'Most adventure activities are best during dry seasons. For trekking in the Himalayas, May-June and September-October are ideal. Monsoon season should be avoided for most outdoor activities.' }
    ]
  },
  nature: {
    id: 'nature',
    title: 'Nature & Wildlife',
    icon: '🌿',
    description: 'Immerse yourself in breathtaking landscapes and encounter exotic wildlife. Explore national parks, sanctuaries, and pristine natural environments.',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Jim Corbett National Park, Uttarakhand', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 2, name: 'Kaziranga National Park, Assam', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 3, name: 'Periyar Wildlife Sanctuary, Kerala', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 4, name: 'Sundarbans, West Bengal', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
    ],
    tips: [
      'Book safari permits well in advance, especially during peak season',
      'Carry binoculars and cameras with good zoom capabilities',
      'Wear earth-toned clothing to blend with nature',
      'Maintain silence during wildlife sightings',
      'Follow park rules and guidelines strictly'
    ],
    faqs: [
      { question: 'What is the best time for wildlife spotting?', answer: 'Early morning (6-9 AM) and late afternoon (4-6 PM) are the best times as animals are most active during these hours. Avoid midday when animals rest.' },
      { question: 'Do I need a guide for wildlife safaris?', answer: 'Yes, guides are mandatory in most national parks. They are trained in wildlife behavior, safety protocols, and can significantly enhance your experience.' },
      { question: 'What should I pack for a wildlife tour?', answer: 'Pack neutral-colored clothing, comfortable walking shoes, insect repellent, sunscreen, hat, binoculars, camera, and any required medications.' },
      { question: 'Are children allowed on wildlife safaris?', answer: 'Most parks allow children, but age restrictions may apply for certain activities. Check with the park authorities beforehand. Children must be supervised at all times.' }
    ]
  },
  culinary: {
    id: 'culinary',
    title: 'Culinary Tours',
    icon: '🍲',
    description: 'Savor authentic local cuisines and learn traditional cooking methods. Experience the rich flavors and culinary heritage of different regions.',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Delhi - Street Food Capital', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 2, name: 'Kolkata - Bengali Cuisine', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 3, name: 'Hyderabad - Biryani Paradise', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 4, name: 'Kerala - Spice Route', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
    ],
    tips: [
      'Start with milder dishes if you are not used to spicy food',
      'Try street food from reputable vendors',
      'Stay hydrated, especially when trying spicy foods',
      'Learn about local food customs and dining etiquette',
      'Keep digestive aids handy if you have a sensitive stomach'
    ],
    faqs: [
      { question: 'Is street food safe to eat?', answer: 'Street food can be safe if you choose vendors with high turnover, clean preparation areas, and good local reputation. Avoid raw items and ensure food is freshly prepared and served hot.' },
      { question: 'What if I have dietary restrictions?', answer: 'Most restaurants can accommodate dietary needs. Vegetarian options are widely available. Inform restaurants about allergies or restrictions in advance.' },
      { question: 'Can I learn to cook local dishes?', answer: 'Yes! Many destinations offer cooking classes where you can learn traditional recipes. These are great experiences and you can recreate dishes at home.' },
      { question: 'What is the typical cost of a culinary tour?', answer: 'Costs vary based on the type of experience. Street food tours are budget-friendly (₹500-2000), while fine dining experiences and cooking classes can range from ₹2000-10000 per person.' }
    ]
  },
  heritage: {
    id: 'heritage',
    title: 'Heritage & Culture',
    icon: '🏛️',
    description: 'Discover ancient monuments, historical sites, and rich cultural traditions. Walk through history and experience the architectural marvels of bygone eras.',
    image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Taj Mahal, Agra', image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 2, name: 'Hampi, Karnataka', image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 3, name: 'Khajuraho, Madhya Pradesh', image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 4, name: 'Fatehpur Sikri, Uttar Pradesh', image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
    ],
    tips: [
      'Hire a knowledgeable guide to understand the historical significance',
      'Visit early morning or late afternoon to avoid crowds',
      'Wear comfortable walking shoes as you will be on your feet',
      'Respect the monuments - do not deface or damage them',
      'Carry water and sun protection as many sites are open-air'
    ],
    faqs: [
      { question: 'Do I need to book tickets in advance?', answer: 'For popular sites like Taj Mahal, advance booking is highly recommended, especially during peak season. Many sites offer online ticket booking facilities.' },
      { question: 'Are photography and videography allowed?', answer: 'Most heritage sites allow photography for personal use. However, professional photography, tripods, and drones may require special permits. Check site-specific rules.' },
      { question: 'What is the best way to explore heritage sites?', answer: 'Walking tours with guides are ideal. Audio guides are also available at many sites. Plan for at least 2-3 hours per major site to fully appreciate it.' },
      { question: 'Are there any dress codes for heritage sites?', answer: 'While there is no strict dress code, modest clothing is recommended. Some sites may have restrictions, so it is best to check in advance.' }
    ]
  },
  wellness: {
    id: 'wellness',
    title: 'Wellness Retreats',
    icon: '🧘',
    description: 'Rejuvenate your mind, body, and soul with yoga and wellness retreats. Experience holistic healing, meditation, and traditional wellness practices.',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Rishikesh, Uttarakhand', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 2, name: 'Kerala Ayurveda Centers', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 3, name: 'Goa Wellness Resorts', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 4, name: 'Dharamshala, Himachal Pradesh', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
    ],
    tips: [
      'Disconnect from digital devices to fully immerse in the experience',
      'Follow the retreat schedule and participate in all activities',
      'Maintain an open mind and be receptive to new practices',
      'Stay hydrated and follow dietary recommendations',
      'Allow yourself time to rest and reflect'
    ],
    faqs: [
      { question: 'Do I need prior experience in yoga or meditation?', answer: 'No, most wellness retreats welcome beginners. They offer programs for all levels, from complete beginners to advanced practitioners.' },
      { question: 'What should I pack for a wellness retreat?', answer: 'Pack comfortable, loose-fitting clothing for yoga, a yoga mat (or check if provided), water bottle, journal, and any personal items. Most retreats provide a packing list.' },
      { question: 'What is included in a wellness retreat package?', answer: 'Typically includes accommodation, meals (often vegetarian/vegan), yoga/meditation sessions, wellness activities, and sometimes spa treatments. Check the specific package details.' },
      { question: 'How long should a wellness retreat be?', answer: 'Retreats range from weekend getaways (2-3 days) to intensive programs (1-2 weeks). Beginners may start with shorter retreats, while those seeking deeper transformation may opt for longer stays.' }
    ]
  },
  beach: {
    id: 'beach',
    title: 'Beach Getaways',
    icon: '🏖️',
    description: 'Relax on pristine beaches and enjoy water sports in tropical paradises. Experience the perfect blend of relaxation and adventure by the sea.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Goa Beaches', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 2, name: 'Andaman & Nicobar Islands', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 3, name: 'Gokarna, Karnataka', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 4, name: 'Varkala, Kerala', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
    ],
    tips: [
      'Apply sunscreen regularly, especially after swimming',
      'Respect beach safety flags and lifeguard instructions',
      'Stay hydrated and protect yourself from sun exposure',
      'Carry waterproof bags for electronics and valuables',
      'Be mindful of marine life and coral reefs while snorkeling'
    ],
    faqs: [
      { question: 'What is the best time to visit beaches in India?', answer: 'October to March is ideal for most beaches, with pleasant weather. Monsoon season (June-September) should be avoided due to rough seas and heavy rains.' },
      { question: 'Are water sports safe?', answer: 'Yes, when done with certified operators and proper safety equipment. Always check operator credentials, wear life jackets, and follow safety instructions.' },
      { question: 'What should I pack for a beach vacation?', answer: 'Pack swimwear, sunscreen (SPF 50+), sunglasses, hat, beach towel, flip-flops, waterproof phone case, and light cotton clothing.' },
      { question: 'Can I find budget-friendly beach accommodations?', answer: 'Yes, beach destinations offer a range from budget hostels and guesthouses to luxury resorts. Booking in advance and visiting during off-peak season can help save costs.' }
    ]
  },
  wildlife: {
    id: 'wildlife',
    title: 'Wildlife Safaris',
    icon: '🦁',
    description: 'Embark on exciting safaris to spot majestic wildlife in their natural habitats. Experience the thrill of encountering tigers, elephants, and diverse fauna.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
    popularDestinations: [
      { id: 1, name: 'Ranthambore National Park, Rajasthan', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 2, name: 'Bandhavgarh National Park, Madhya Pradesh', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 3, name: 'Kanha National Park, Madhya Pradesh', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
      { id: 4, name: 'Gir National Park, Gujarat', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' },
    ],
    tips: [
      'Book safari permits months in advance for popular parks',
      'Carry binoculars and cameras with telephoto lenses',
      'Wear earth-toned, comfortable clothing',
      'Maintain silence and follow guide instructions',
      'Be patient - wildlife sightings require time and luck'
    ],
    faqs: [
      { question: 'What is the best time for tiger spotting?', answer: 'Early morning (6-9 AM) and late afternoon (4-6 PM) are prime times. Winter months (November-February) offer better visibility as animals are more active.' },
      { question: 'How do I book safari permits?', answer: 'Permits can be booked online through official park websites or through authorized tour operators. Book well in advance, especially for peak season.' },
      { question: 'What is the difference between jeep and canter safaris?', answer: 'Jeep safaris accommodate 6 people and offer more flexibility. Canter safaris accommodate 20 people and are more budget-friendly. Both are guided experiences.' },
      { question: 'What are the chances of spotting a tiger?', answer: 'Sighting probabilities vary by park. Ranthambore and Bandhavgarh have higher tiger densities. Multiple safaris increase your chances. Remember, wildlife sightings are never guaranteed.' }
    ]
  }
};

const CategoryDetail = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const parsePrice = (price) => {
    if (typeof price === 'number') return price;
    const num = parseInt(String(price).replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 0 : num;
  };
  const [category, setCategory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const fetchCategoryData = () => {
      setTimeout(() => {
        const data = categoryData[categoryId];
        if (data) {
          setCategory(data);
        }
        setIsLoading(false);
      }, 500);
    };

    fetchCategoryData();
  }, [categoryId]);

  const handlePlanTrip = () => {
    const categoryName = category ? category.title.toLowerCase() : 'travel';
    navigate('/dashboard/ai-chat', { 
      state: { 
        initialMessage: `I'm interested in planning a ${categoryName} trip. Can you help me create an itinerary?` 
      } 
    });
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading category details...</p>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="not-found">
        <h2>Category not found</h2>
        <p>The category you're looking for doesn't exist or has been moved.</p>
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="category-detail-container">
      {/* Hero Section */}
      <div className="category-hero" style={{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${category.image})` }}>
        <div className="hero-content">
          <div className="category-icon">{category.icon}</div>
          <h1>{category.title}</h1>
          <p className="hero-description">{category.description}</p>
          <div className="cta-buttons">
            <button className="primary-button" onClick={handlePlanTrip}>
              Plan My Trip
            </button>
            <button className="secondary-button">
              View on Map
            </button>
          </div>
        </div>
      </div>

      {/* Popular Destinations */}
      <section className="popular-destinations">
        <h2>Popular {category.title} Destinations</h2>
        <div className="destinations-grid">
          {category.popularDestinations.map((destination) => (
            <div key={destination.id} className="destination-card">
              <div 
                className="destination-image" 
                style={{ backgroundImage: `url(${destination.image})` }}
              ></div>
              <div className="destination-info">
                <h3>{destination.name}</h3>
                {destination.duration && <p className="destination-duration">{destination.duration}</p>}
                {destination.price && (
                  <div className="destination-price">
                    <span className="price-value">₹{destination.price.toLocaleString()}</span>
                    <span className="price-label">per person</span>
                  </div>
                )}
                <div className="destination-actions">
                  <button 
                    className="explore-button book-now-btn"
                    onClick={() => {
                      const price = parsePrice(destination.price || '0');
                      navigate('/payment', {
                        state: {
                          items: [{
                            id: `package-${categoryId}-${destination.id}`,
                            type: 'category-package',
                            title: destination.name,
                            subtitle: destination.description || '',
                            price: price,
                            quantity: 1
                          }],
                          total: price,
                          subtotal: price,
                          discountAmount: 0
                        }
                      });
                    }}
                  >
                    Book Now
                  </button>
                  <button 
                    className="add-cart-btn"
                    onClick={() => addToCart({
                      id: `package-${categoryId}-${destination.id}`,
                      type: 'spiritual-package',
                      title: destination.name,
                      subtitle: destination.duration || '',
                      price: destination.price || 0,
                      displayPrice: `₹${(destination.price || 0).toLocaleString()}`,
                      meta: { category: categoryId, destination }
                    })}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Travel Tips */}
      <section className="travel-tips">
        <h2>Travel Tips for {category.title}</h2>
        <ul className="tips-list">
          {category.tips.map((tip, index) => (
            <li key={index} className="tip-item">
              <span className="tip-icon">💡</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ Section */}
      {category.faqs && category.faqs.length > 0 && (
        <section className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <FAQAccordion faqs={category.faqs} />
        </section>
      )}

      {/* Plan Your Trip CTA */}
      <section className="plan-trip-cta">
        <div className="cta-content">
          <h2>Ready for Your {category.title} Adventure?</h2>
          <p>Let our AI assistant create a personalized itinerary just for you.</p>
          <button className="cta-button" onClick={handlePlanTrip}>
            Start Planning Now
          </button>
        </div>
      </section>
    </div>
  );
};

export default CategoryDetail;
