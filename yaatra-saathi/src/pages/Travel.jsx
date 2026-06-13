import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './Travel.css';

const Travel = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [searchType, setSearchType] = useState('flight'); // flight, train, bus
  const [searchParams, setSearchParams] = useState({
    from: '',
    to: '',
    departure: '',
    return: '',
    passengers: 1
  });
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const popularDestinations = [
    { id: 1, name: 'Manali', icon: '⛰️', price: '₹3,500', duration: '8h 30m' },
    { id: 2, name: 'Goa', icon: '🏖️', price: '₹4,200', duration: '1h 45m' },
    { id: 3, name: 'Jaipur', icon: '🏰', price: '₹2,800', duration: '6h 15m' },
    { id: 4, name: 'Kerala', icon: '🌴', price: '₹5,500', duration: '2h 20m' },
    { id: 5, name: 'Shimla', icon: '❄️', price: '₹3,200', duration: '7h 45m' },
    { id: 6, name: 'Mumbai', icon: '🌆', price: '₹3,000', duration: '1h 30m' }
  ];

  const travelPackages = [
    {
      id: 1,
      title: 'Weekend Getaway',
      destinations: ['Manali', 'Shimla'],
      price: '₹8,500',
      duration: '3 Days',
      includes: ['Accommodation', 'Transport', 'Meals']
    },
    {
      id: 2,
      title: 'Beach Paradise',
      destinations: ['Goa', 'Gokarna'],
      price: '₹12,000',
      duration: '4 Days',
      includes: ['Resort Stay', 'Transport', 'Water Sports']
    },
    {
      id: 3,
      title: 'Heritage Trail',
      destinations: ['Jaipur', 'Udaipur', 'Jodhpur'],
      price: '₹15,000',
      duration: '5 Days',
      includes: ['Hotel', 'Transport', 'Guided Tours']
    }
  ];

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearchResults([]);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const endpoint = searchType === 'flight' ? 'flights' : searchType === 'train' ? 'trains' : 'buses';
      
      const response = await fetch(`${API_BASE_URL}/search/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams)
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to search');
      }

      const data = await response.json();
      setSearchResults(data.results || []);
    } catch (err) {
      console.error('Search error:', err);
      setError(err.message || 'Error searching. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value
    });
  };

  const handleAddDestinationToCart = (destination) => {
    if (!destination) return;
    addToCart({
      id: `destination-${destination.id}`,
      type: 'travel-destination',
      title: destination.name,
      subtitle: `${destination.duration}`,
      price: destination.price,
    });
  };

  const handleAddPackageToCart = (pkg) => {
    if (!pkg) return;
    addToCart({
      id: `package-${pkg.id}`,
      type: 'travel-package',
      title: pkg.title,
      subtitle: `${pkg.destinations.join(', ')} · ${pkg.duration}`,
      price: pkg.price,
    });
  };

  const parsePrice = (price) => {
    if (typeof price === 'number') return price;
    const num = parseInt(String(price).replace(/[^0-9]/g, ''), 10);
    return Number.isNaN(num) ? 0 : num;
  };

  const handleBookSearchResult = (result) => {
    const item = {
      id: result.id,
      type: searchType,
      title: searchType === 'flight' 
        ? `${result.airline} ${result.flightNumber}`
        : searchType === 'train'
        ? `${result.trainName} (${result.trainNumber})`
        : `${result.operator}`,
      subtitle: `${result.from} → ${result.to}`,
      price: result.pricePerPerson || result.price,
      quantity: searchParams.passengers || 1,
      meta: { result, searchType }
    };

    navigate('/payment', {
      state: {
        items: [item],
        total: result.price,
        subtotal: result.price,
        discountAmount: 0
      }
    });
  };

  const handleAddSearchResultToCart = (result) => {
    addToCart({
      id: result.id,
      type: searchType,
      title: searchType === 'flight' 
        ? `${result.airline} ${result.flightNumber}`
        : searchType === 'train'
        ? `${result.trainName} (${result.trainNumber})`
        : `${result.operator}`,
      subtitle: `${result.from} → ${result.to}`,
      price: result.pricePerPerson || result.price,
      meta: { result, searchType }
    });
    alert('Added to cart!');
  };

  const handleBookDestinationNow = (destination) => {
    if (!destination) return;
    const price = parsePrice(destination.price);
    navigate('/payment', {
      state: {
        items: [
          {
            id: `destination-${destination.id}`,
            type: 'travel-destination',
            title: destination.name,
            subtitle: destination.duration,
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
    <div className="travel-page-container">
      <div className="travel-header">
        <h1>🚄 Travel & Transport</h1>
        <p>Book flights, trains, buses, and travel packages for your next adventure</p>
      </div>

      {/* Search Section */}
      <div className="travel-search-section">
        <div className="travel-type-tabs">
          <button 
            className={`tab-button ${searchType === 'flight' ? 'active' : ''}`}
            onClick={() => setSearchType('flight')}
          >
            ✈️ Flights
          </button>
          <button 
            className={`tab-button ${searchType === 'train' ? 'active' : ''}`}
            onClick={() => setSearchType('train')}
          >
            🚂 Trains
          </button>
          <button 
            className={`tab-button ${searchType === 'bus' ? 'active' : ''}`}
            onClick={() => setSearchType('bus')}
          >
            🚌 Buses
          </button>
        </div>

        <form className="travel-search-form" onSubmit={handleSearch}>
          <div className="search-row">
            <div className="form-group">
              <label>From</label>
              <input
                type="text"
                name="from"
                placeholder="City or Airport"
                value={searchParams.from}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>To</label>
              <input
                type="text"
                name="to"
                placeholder="City or Airport"
                value={searchParams.to}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Departure</label>
              <input
                type="date"
                name="departure"
                value={searchParams.departure}
                onChange={handleInputChange}
                required
              />
            </div>
            {searchType === 'flight' && (
              <div className="form-group">
                <label>Return (Optional)</label>
                <input
                  type="date"
                  name="return"
                  value={searchParams.return}
                  onChange={handleInputChange}
                />
              </div>
            )}
            <div className="form-group">
              <label>Passengers</label>
              <input
                type="number"
                name="passengers"
                min="1"
                max="9"
                value={searchParams.passengers}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? '⏳ Searching...' : `🔍 Search ${searchType === 'flight' ? 'Flights' : searchType === 'train' ? 'Trains' : 'Buses'}`}
          </button>
        </form>
      </div>

      {/* Search Results */}
      {error && (
        <div className="search-error" style={{ 
          background: '#fee2e2', 
          color: '#dc2626', 
          padding: '16px', 
          borderRadius: '8px', 
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          {error}
        </div>
      )}

      {searchResults.length > 0 && (
        <div className="search-results-section" style={{ marginBottom: '50px' }}>
          <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '24px', fontWeight: 700 }}>
            🔍 Search Results ({searchResults.length} {searchType === 'flight' ? 'flights' : searchType === 'train' ? 'trains' : 'buses'} found)
          </h2>
          <div className="search-results-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '20px' 
          }}>
            {searchResults.map((result) => (
              <div key={result.id} className="search-result-card" style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s ease'
              }}>
                {searchType === 'flight' && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.airline}
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                          {result.flightNumber} {result.class}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '1.3rem', fontWeight: 700, color: '#3b82f6', margin: 0 }}>
                          ₹{result.pricePerPerson?.toLocaleString() || result.price?.toLocaleString()}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>per person</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
                      <div>
                        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.departureTime}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.from}</p>
                      </div>
                      <div style={{ textAlign: 'center', flex: 1, padding: '0 12px' }}>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0 0 4px 0' }}>
                          {result.duration} {result.stops === 0 ? '(Direct)' : `(${result.stops} stop${result.stops > 1 ? 's' : ''})`}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.arrivalTime}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.to}</p>
                      </div>
                    </div>
                  </>
                )}

                {searchType === 'train' && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.trainName}
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                          {result.trainNumber} • {result.class}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '1.3rem', fontWeight: 700, color: '#3b82f6', margin: 0 }}>
                          ₹{result.pricePerPerson?.toLocaleString() || result.price?.toLocaleString()}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>per person</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
                      <div>
                        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.departureTime}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.from}</p>
                      </div>
                      <div style={{ textAlign: 'center', flex: 1, padding: '0 12px' }}>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                          {result.duration}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.arrivalTime}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.to}</p>
                      </div>
                    </div>
                  </>
                )}

                {searchType === 'bus' && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.operator}
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                          {result.type}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '1.3rem', fontWeight: 700, color: '#3b82f6', margin: 0 }}>
                          ₹{result.pricePerPerson?.toLocaleString() || result.price?.toLocaleString()}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>per person</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
                      <div>
                        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.departureTime}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.from}</p>
                      </div>
                      <div style={{ textAlign: 'center', flex: 1, padding: '0 12px' }}>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                          {result.duration}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', margin: '0 0 4px 0' }}>
                          {result.arrivalTime}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.to}</p>
                      </div>
                    </div>
                  </>
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="book-now-btn"
                    onClick={() => handleBookSearchResult(result)}
                    style={{ flex: 1 }}
                  >
                    Book Now
                  </button>
                  <button
                    type="button"
                    className="add-cart-btn"
                    onClick={() => handleAddSearchResultToCart(result)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Popular Destinations */}
      <div className="popular-destinations-section">
        <h2>🌟 Popular Destinations</h2>
        <div className="destinations-grid">
          {popularDestinations.map(destination => (
            <div key={destination.id} className="destination-card">
              <div className="destination-icon">{destination.icon}</div>
              <h3>{destination.name}</h3>
              <p className="destination-duration">{destination.duration}</p>
              <p className="destination-price">From {destination.price}</p>
              <div className="destination-actions">
                <button
                  className="book-now-btn"
                  type="button"
                  onClick={() => handleBookDestinationNow(destination)}
                >
                  Book Now
                </button>
                <button
                  type="button"
                  className="add-cart-btn"
                  onClick={() => handleAddDestinationToCart(destination)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Travel Packages */}
      <div className="travel-packages-section">
        <h2>📦 Travel Packages</h2>
        <p className="section-subtitle">Curated packages for hassle-free travel</p>
        <div className="packages-grid">
          {travelPackages.map(pkg => (
            <div key={pkg.id} className="package-card">
              <div className="package-header">
                <h3>{pkg.title}</h3>
                <div className="package-price">{pkg.price}</div>
              </div>
              <div className="package-destinations">
                {pkg.destinations.map((dest, idx) => (
                  <span key={idx} className="destination-tag">{dest}</span>
                ))}
              </div>
              <div className="package-details">
                <p><strong>Duration:</strong> {pkg.duration}</p>
                <div className="package-includes">
                  <strong>Includes:</strong>
                  <ul>
                    {pkg.includes.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="package-actions">
                <button 
                  className="package-book-btn"
                  onClick={() => navigate(`/travel-package/${pkg.id}`, { state: { package: pkg } })}
                >
                  View Details &amp; Book
                </button>
                <button
                  type="button"
                  className="add-cart-btn"
                  onClick={() => handleAddPackageToCart(pkg)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Travel Tips */}
      <div className="travel-tips-section">
        <h2>💡 Travel Tips</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <div className="tip-icon">🎫</div>
            <h3>Book in Advance</h3>
            <p>Save up to 40% by booking tickets 2-3 weeks in advance</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🌍</div>
            <h3>Eco-Friendly Options</h3>
            <p>Choose trains for a greener travel option and earn EcoTokens</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">📱</div>
            <h3>Mobile Check-in</h3>
            <p>Use mobile boarding passes for faster check-in process</p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">⚡</div>
            <h3>Flexible Dates</h3>
            <p>Compare prices across different dates to find the best deals</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Travel;

