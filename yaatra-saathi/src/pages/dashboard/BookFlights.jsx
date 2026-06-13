import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const BookFlights = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    from: '',
    to: '',
    departure: '',
    passengers: 1
  });
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value
    });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearchResults([]);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${API_BASE_URL}/search/flights`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams)
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to search flights');
      }

      const data = await response.json();
      setSearchResults(data.results || []);
    } catch (err) {
      console.error('Flight search error:', err);
      setError(err.message || 'Error searching flights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookFlight = (result) => {
    navigate('/payment', {
      state: {
        items: [{
          id: result.id,
          type: 'flight',
          title: `${result.airline} ${result.flightNumber}`,
          subtitle: `${result.from} → ${result.to}`,
          price: result.pricePerPerson || result.price,
          quantity: searchParams.passengers || 1
        }],
        total: result.price,
        subtotal: result.price,
        discountAmount: 0
      }
    });
  };

  return (
    <div className="page-container">
      <div className="header-section">
        <h1>Book Flights ✈️</h1>
        <p>Find the best connections for your journey.</p>
      </div>

      <div className="booking-form-card">
        <form onSubmit={handleSearch}>
          <div className="form-row">
            <div className="input-group">
              <label>From</label>
              <input 
                type="text" 
                name="from"
                placeholder="e.g., Pune" 
                value={searchParams.from}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="input-group">
              <label>To</label>
              <input 
                type="text" 
                name="to"
                placeholder="e.g., Delhi" 
                value={searchParams.to}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="input-group">
              <label>Departure Date</label>
              <input 
                type="date" 
                name="departure"
                value={searchParams.departure}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="input-group">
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
          <button type="submit" className="primary-action-btn" disabled={loading}>
            {loading ? '⏳ Searching...' : '🔍 Search Flights'}
          </button>
        </form>
      </div>

      {error && (
        <div style={{ 
          background: '#fee2e2', 
          color: '#dc2626', 
          padding: '16px', 
          borderRadius: '8px', 
          marginTop: '20px',
          textAlign: 'center'
        }}>
          {error}
        </div>
      )}

      {searchResults.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Search Results ({searchResults.length} flights found)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {searchResults.map((result) => (
              <div key={result.id} style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px 0' }}>
                      {result.airline}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                      {result.flightNumber} • {result.class}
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
                    <p style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 4px 0' }}>
                      {result.departureTime}
                    </p>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.from}</p>
                  </div>
                  <div style={{ textAlign: 'center', flex: 1, padding: '0 12px' }}>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                      {result.duration} {result.stops === 0 ? '(Direct)' : `(${result.stops} stop${result.stops > 1 ? 's' : ''})`}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 4px 0' }}>
                      {result.arrivalTime}
                    </p>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>{result.to}</p>
                  </div>
                </div>
                <button 
                  className="primary-action-btn" 
                  onClick={() => handleBookFlight(result)}
                  style={{ width: '100%' }}
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookFlights;