import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './Hotels.css';

const Hotels = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [searchType] = useState('hotels'); // Only hotels now
  const [searchParams, setSearchParams] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 2
  });

  const featuredHotels = [
    {
      id: 1,
      name: 'Green Valley Resort',
      location: 'Manali',
      rating: 4.8,
      price: 3500,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      amenities: ['Wi-Fi', 'Pool', 'Spa', 'Restaurant'],
      ecoFriendly: true
    },
    {
      id: 2,
      name: 'Beach Paradise Hotel',
      location: 'Goa',
      rating: 4.6,
      price: 4200,
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      amenities: ['Beach Access', 'Pool', 'Bar', 'Wi-Fi'],
      ecoFriendly: false
    },
    {
      id: 3,
      name: 'Heritage Palace Stay',
      location: 'Jaipur',
      rating: 4.9,
      price: 5500,
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      amenities: ['Historic', 'Restaurant', 'Wi-Fi', 'Guide'],
      ecoFriendly: true
    },
    {
      id: 4,
      name: 'Mountain View Lodge',
      location: 'Shimla',
      rating: 4.7,
      price: 2800,
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      amenities: ['Mountain View', 'Fireplace', 'Restaurant'],
      ecoFriendly: true
    },
    {
      id: 5,
      name: 'Royal Taj Hotel',
      location: 'Agra',
      rating: 4.9,
      price: 6000,
      image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
      amenities: ['Luxury', 'Spa', 'Fine Dining', 'Concierge'],
      ecoFriendly: false
    },
    {
      id: 6,
      name: 'Kerala Backwaters Resort',
      location: 'Alleppey',
      rating: 4.8,
      price: 4500,
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
      amenities: ['Houseboat', 'Kayaking', 'Ayurveda', 'Restaurant'],
      ecoFriendly: true
    },
    {
      id: 7,
      name: 'Desert Camp Rajasthan',
      location: 'Jaisalmer',
      rating: 4.6,
      price: 3200,
      image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800',
      amenities: ['Desert Safari', 'Camel Ride', 'Cultural Show', 'Campfire'],
      ecoFriendly: true
    },
    {
      id: 8,
      name: 'Hilltop Retreat',
      location: 'Munnar',
      rating: 4.7,
      price: 3800,
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      amenities: ['Tea Estate View', 'Trekking', 'Spa', 'Restaurant'],
      ecoFriendly: true
    },
    {
      id: 9,
      name: 'Coastal Breeze Hotel',
      location: 'Gokarna',
      rating: 4.5,
      price: 2500,
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      amenities: ['Beach Access', 'Yoga', 'Surfing', 'Café'],
      ecoFriendly: true
    },
    {
      id: 10,
      name: 'Luxury Heritage Haveli',
      location: 'Udaipur',
      rating: 4.9,
      price: 7000,
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      amenities: ['Palace View', 'Boat Ride', 'Fine Dining', 'Spa'],
      ecoFriendly: false
    },
    {
      id: 11,
      name: 'Adventure Base Camp',
      location: 'Rishikesh',
      rating: 4.6,
      price: 2200,
      image: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800',
      amenities: ['Rafting', 'Trekking', 'Yoga', 'Camping'],
      ecoFriendly: true
    },
    {
      id: 12,
      name: 'Golden Temple View Hotel',
      location: 'Amritsar',
      rating: 4.8,
      price: 3000,
      image: 'https://images.unsplash.com/photo-1582972236019-e3f5b5dd3e77?w=800',
      amenities: ['Temple View', 'Langar Access', 'Wi-Fi', 'Restaurant'],
      ecoFriendly: false
    },
    {
      id: 13,
      name: 'Wildlife Safari Lodge',
      location: 'Ranthambore',
      rating: 4.7,
      price: 5000,
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
      amenities: ['Safari', 'Wildlife Viewing', 'Nature Walk', 'Restaurant'],
      ecoFriendly: true
    },
    {
      id: 14,
      name: 'Spiritual Ashram Stay',
      location: 'Varanasi',
      rating: 4.5,
      price: 1800,
      image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=800',
      amenities: ['Ganga View', 'Meditation', 'Yoga', 'Simple Meals'],
      ecoFriendly: true
    },
    {
      id: 15,
      name: 'Beachfront Villa',
      location: 'Andaman',
      rating: 4.9,
      price: 8500,
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
      amenities: ['Private Beach', 'Snorkeling', 'Scuba Diving', 'Luxury'],
      ecoFriendly: false
    }
  ];


  const handleHotelSearch = (e) => {
    e.preventDefault();
    fetchHotels(searchParams);
  };

  const [hotelsResults, setHotelsResults] = useState([]);
  const [loadingHotels, setLoadingHotels] = useState(false);
  const [hotelsError, setHotelsError] = useState(null);

  const fetchHotels = async (params) => {
    try {
      setLoadingHotels(true);
      setHotelsError(null);

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${API_BASE_URL}/hotels/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to fetch hotels');
      }

      const json = await res.json();
      // Backend returns a normalized `results` array. Fall back to older shapes for safety.
      const results = json.results || json.data?.results || json.data?.hotels || json.data || json.results || [];
      setHotelsResults(results);
    } catch (error) {
      console.error('Hotels fetch error:', error);
      setHotelsError(error.message || 'Error fetching hotels');
    } finally {
      setLoadingHotels(false);
    }
  };

  const handleInputChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value
    });
  };

  const handleAddHotelToCart = (hotelData, source) => {
    if (!hotelData) return;

    const id = hotelData.id || hotelData.hotelId || `${source}-${hotelData.name || hotelData.title}`;
    const title = hotelData.name || hotelData.hotelName || hotelData.description || 'Hotel';
    const subtitle = hotelData.city || hotelData.location || hotelData.address || '';
    const price = hotelData.price || hotelData.boardBasis?.price || 0;

    addToCart({
      id,
      type: 'hotel',
      title,
      subtitle,
      price,
      meta: {
        source,
      },
    });
  };

  const handleBookHotelNow = (hotelData, source) => {
    if (!hotelData) return;

    const id = hotelData.id || hotelData.hotelId || `${source}-${hotelData.name || hotelData.title}`;
    const title = hotelData.name || hotelData.hotelName || hotelData.description || 'Hotel';
    const subtitle = hotelData.city || hotelData.location || hotelData.address || '';
    const price = hotelData.price || hotelData.boardBasis?.price || 0;

    navigate('/payment', {
      state: {
        items: [
          {
            id,
            type: 'hotel',
            title,
            subtitle,
            price,
            quantity: 1,
          },
        ],
        subtotal: price,
        total: price,
        discountAmount: 0,
      },
    });
  };

  return (
    <div className="hotels-page-container">
      <div className="hotels-header">
        <h1>🏨 Hotels</h1>
        <p>Find the perfect stay for your journey</p>
      </div>

      {/* Hotel Search Section */}
      {
        <>
          <div className="hotel-search-section">
            <form className="hotel-search-form" onSubmit={handleHotelSearch}>
              <div className="search-row">
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="City or Area"
                    value={searchParams.location}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="search-button">
                🔍 Search Hotels
              </button>
            </form>
          </div>

          {/* Search Results from backend */}
          <div className="hotel-search-results">
            {loadingHotels && <p>Loading hotels...</p>}
            {hotelsError && <p className="error">Error: {hotelsError}</p>}
            {!loadingHotels && !hotelsError && hotelsResults && hotelsResults.length > 0 && (
              <>
                <h2>🔎 Search Results</h2>
                <div className="hotels-grid">
                  {hotelsResults.map((h, idx) => (
                    <div key={h.id || idx} className="hotel-card">
                      <div className="hotel-image">
                        {h.images && h.images.length > 0 ? (
                          // use first image URL if available
                          // eslint-disable-next-line jsx-a11y/img-redundant-alt
                          <img src={h.images[0]} alt={h.name ? `${h.name} image` : 'hotel image'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          (h.image || '🏨')
                        )}
                      </div>
                      {h.ecoFriendly && <span className="eco-badge">🌱 Eco-Friendly</span>}
                      <div className="hotel-content">
                        <div className="hotel-header">
                          <h3>{h.name || h.hotelName || h.description || 'Hotel'}</h3>
                          <div className="hotel-rating">⭐ {h.rating || h.score || '-'}</div>
                        </div>
                        <p className="hotel-location">📍 {h.city || h.location || h.address || ''}</p>
                        <div className="hotel-amenities">
                          {(h.amenities || h.facilities || []).slice(0, 4).map((amenity, i) => (
                            <span key={i} className="amenity-tag">{typeof amenity === 'string' ? amenity : (amenity.name || amenity.description || '')}</span>
                          ))}
                        </div>
                        <div className="hotel-footer">
                          <div className="hotel-price">
                            <span className="price-label">From</span>
                            <span className="price-value">{h.price ? `${h.currency ? h.currency + ' ' : ''}${h.price}` : (h.boardBasis && h.boardBasis.price) || '-'}</span>
                            <span className="price-unit">/night</span>
                          </div>
                          <div className="hotel-actions">
                            <button
                              className="book-hotel-btn"
                              type="button"
                              onClick={() => handleBookHotelNow(h, 'search')}
                            >
                              Book Now
                            </button>
                            <button
                              type="button"
                              className="add-cart-btn"
                              onClick={() => handleAddHotelToCart(h, 'search')}
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Featured Hotels */}
          <div className="featured-hotels-section">
            <h2>⭐ Featured Hotels</h2>
            <div className="hotels-grid">
              {featuredHotels.map(hotel => (
                <div key={hotel.id} className="hotel-card">
                  <div className="hotel-image">
                    <img src={hotel.image} alt={hotel.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  {hotel.ecoFriendly && (
                    <span className="eco-badge">🌱 Eco-Friendly</span>
                  )}
                  <div className="hotel-content">
                    <div className="hotel-header">
                      <h3>{hotel.name}</h3>
                      <div className="hotel-rating">
                        ⭐ {hotel.rating}
                      </div>
                    </div>
                    <p className="hotel-location">📍 {hotel.location}</p>
                    <div className="hotel-amenities">
                      {hotel.amenities.map((amenity, idx) => (
                        <span key={idx} className="amenity-tag">{amenity}</span>
                      ))}
                    </div>
                    <div className="hotel-footer">
                      <div className="hotel-price">
                        <span className="price-label">From</span>
                        <span className="price-value">₹{hotel.price.toLocaleString()}</span>
                        <span className="price-unit">/night</span>
                      </div>
                      <div className="hotel-actions">
                        <button
                          className="book-hotel-btn"
                          type="button"
                          onClick={() => handleBookHotelNow(hotel, 'featured')}
                        >
                          Book Now
                        </button>
                        <button
                          type="button"
                          className="add-cart-btn"
                          onClick={() => handleAddHotelToCart({ ...hotel, price: hotel.price, displayPrice: `₹${hotel.price.toLocaleString()}` }, 'featured')}
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      }
    </div>
  );
};

export default Hotels;

