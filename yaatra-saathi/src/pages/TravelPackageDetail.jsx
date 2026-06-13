import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './TravelPackageDetail.css';

const TravelPackageDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const { package: pkg } = location.state || {};
  
  if (!pkg) {
    return (
      <div className="travel-package-detail-container">
        <div className="package-not-found">
          <h2>Package not found</h2>
          <p>The package you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/travel')} className="back-button">
            ← Back to Travel
          </button>
        </div>
      </div>
    );
  }

  const parsePrice = (priceStr) => {
    if (typeof priceStr === 'number') return priceStr;
    const num = parseInt(priceStr.replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 0 : num;
  };

  const packagePrice = parsePrice(pkg.price);

  const handleAddToCart = () => {
    addToCart({
      id: `package-${pkg.id}`,
      type: 'travel-package',
      title: pkg.title,
      subtitle: `${pkg.destinations.join(', ')} · ${pkg.duration}`,
      price: packagePrice,
      displayPrice: pkg.price,
      meta: { package: pkg }
    });
    alert('Added to cart!');
  };

  const handleBookNow = () => {
    navigate('/payment', {
      state: {
        items: [{
          id: `package-${pkg.id}`,
          type: 'travel-package',
          title: pkg.title,
          subtitle: `${pkg.destinations.join(', ')} · ${pkg.duration}`,
          price: packagePrice,
          quantity: 1
        }],
        total: packagePrice,
        subtotal: packagePrice,
        discountAmount: 0
      }
    });
  };

  return (
    <div className="travel-package-detail-container">
      <div className="travel-package-hero">
        <button onClick={() => navigate(-1)} className="back-nav-button">← Back</button>
        <div className="hero-content">
          <h1>{pkg.title}</h1>
          <p className="hero-subtitle">{pkg.destinations.join(' → ')}</p>
        </div>
      </div>

      <div className="travel-package-content">
        <div className="travel-package-main">
          <div className="package-overview">
            <h2>Package Overview</h2>
            <p>
              Experience an amazing {pkg.duration.toLowerCase()} journey through {pkg.destinations.join(' and ')}. 
              This carefully curated package includes everything you need for a memorable trip.
            </p>
          </div>

          <div className="package-destinations-section">
            <h3>Destinations</h3>
            <div className="destinations-list">
              {pkg.destinations.map((dest, idx) => (
                <div key={idx} className="destination-item">
                  <span className="dest-number">{idx + 1}</span>
                  <span className="dest-name">{dest}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="package-includes-section">
            <h3>What's Included</h3>
            <ul>
              {pkg.includes.map((item, idx) => (
                <li key={idx}>✓ {item}</li>
              ))}
            </ul>
          </div>

          <div className="package-itinerary-section">
            <h3>Day-by-Day Itinerary</h3>
            {pkg.duration === '3 Days' && (
              <>
                <div className="itinerary-day">
                  <h4>Day 1: Arrival & First Destination</h4>
                  <p>Arrive at {pkg.destinations[0]}, check-in to accommodation, and explore local attractions.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 2: Main Activities</h4>
                  <p>Full day of activities and sightseeing in {pkg.destinations[0]} and {pkg.destinations[1]}.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 3: Final Destination & Departure</h4>
                  <p>Visit {pkg.destinations[pkg.destinations.length - 1]}, final activities, and departure.</p>
                </div>
              </>
            )}
            {pkg.duration === '4 Days' && (
              <>
                <div className="itinerary-day">
                  <h4>Day 1: Arrival</h4>
                  <p>Arrive at {pkg.destinations[0]}, check-in, and welcome dinner.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 2-3: Main Activities</h4>
                  <p>Explore {pkg.destinations.join(' and ')}, enjoy included activities and experiences.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 4: Departure</h4>
                  <p>Final activities and departure.</p>
                </div>
              </>
            )}
            {pkg.duration === '5 Days' && (
              <>
                <div className="itinerary-day">
                  <h4>Day 1: Arrival at {pkg.destinations[0]}</h4>
                  <p>Check-in and orientation.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 2: {pkg.destinations[0]} Exploration</h4>
                  <p>Full day of guided tours and activities.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 3: Travel to {pkg.destinations[1]}</h4>
                  <p>Transfer and check-in at second destination.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 4: {pkg.destinations[1]} & {pkg.destinations[2]}</h4>
                  <p>Explore both destinations with guided tours.</p>
                </div>
                <div className="itinerary-day">
                  <h4>Day 5: Departure</h4>
                  <p>Final activities and departure.</p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="travel-package-sidebar">
          <div className="booking-card">
            <div className="price-section">
              <span className="price-label">Package Price</span>
              <span className="price-value">{pkg.price}</span>
              <span className="price-note">per person</span>
            </div>
            
            <div className="package-info-list">
              <div className="info-item">
                <span>Duration:</span>
                <span>{pkg.duration}</span>
              </div>
              <div className="info-item">
                <span>Destinations:</span>
                <span>{pkg.destinations.length}</span>
              </div>
            </div>

            <div className="booking-actions">
              <button className="book-now-btn" onClick={handleBookNow}>
                Book Now
              </button>
              <button className="add-cart-btn" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>

            <div className="booking-note">
              <p>💡 Free cancellation up to 48 hours</p>
              <p>💳 Secure payment</p>
              <p>📞 24/7 support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TravelPackageDetail;

