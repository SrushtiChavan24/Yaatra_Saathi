import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './PackageDetail.css';

const PackageDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const { destination, category } = location.state || {};
  
  if (!destination) {
    return (
      <div className="package-detail-container">
        <div className="package-not-found">
          <h2>Package not found</h2>
          <p>The package you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/categories')} className="back-button">
            ← Back to Categories
          </button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart({
      id: `package-${destination.id}`,
      type: 'spiritual-package',
      title: destination.name,
      subtitle: destination.duration || '',
      price: destination.price || 0,
      displayPrice: `₹${(destination.price || 0).toLocaleString()}`,
      meta: { destination, category }
    });
    alert('Added to cart!');
  };

  const handleBookNow = () => {
    navigate('/payment', {
      state: {
        items: [{
          id: `package-${destination.id}`,
          type: 'spiritual-package',
          title: destination.name,
          subtitle: destination.duration || '',
          price: destination.price || 0,
          quantity: 1
        }],
        total: destination.price || 0,
        subtotal: destination.price || 0,
        discountAmount: 0
      }
    });
  };

  return (
    <div className="package-detail-container">
      <div className="package-detail-hero" style={{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${destination.image})` }}>
        <button onClick={() => navigate(-1)} className="back-nav-button">← Back</button>
        <div className="hero-content">
          <h1>{destination.name}</h1>
          <p className="hero-category">{category || 'Spiritual Journey'}</p>
        </div>
      </div>

      <div className="package-detail-content">
        <div className="package-main-info">
          <div className="package-description">
            <h2>Package Overview</h2>
            <p>{destination.description || `Experience the spiritual essence of ${destination.name} with this carefully curated package. Includes accommodation, guided tours, and authentic cultural experiences.`}</p>
          </div>

          <div className="package-highlights">
            <h3>What's Included</h3>
            <ul>
              <li>✓ Accommodation for {destination.duration || '2-3 days'}</li>
              <li>✓ Guided temple/spiritual site visits</li>
              <li>✓ Local transportation</li>
              <li>✓ Traditional meals</li>
              <li>✓ Cultural experiences</li>
              <li>✓ 24/7 support</li>
            </ul>
          </div>

          <div className="package-itinerary">
            <h3>Itinerary</h3>
            <div className="itinerary-day">
              <h4>Day 1: Arrival & Orientation</h4>
              <p>Arrive at destination, check-in to accommodation, orientation session, and evening spiritual ceremony.</p>
            </div>
            <div className="itinerary-day">
              <h4>Day 2: Main Spiritual Sites</h4>
              <p>Visit major temples/spiritual sites, participate in rituals, and explore local culture.</p>
            </div>
            {destination.duration === '3 Days' && (
              <div className="itinerary-day">
                <h4>Day 3: Deep Dive & Departure</h4>
                <p>Additional spiritual experiences, local market visit, and departure.</p>
              </div>
            )}
          </div>
        </div>

        <div className="package-sidebar">
          <div className="package-booking-card">
            <div className="package-price-section">
              <span className="price-label">Package Price</span>
              <span className="price-value">₹{destination.price?.toLocaleString() || '0'}</span>
              <span className="price-note">per person</span>
            </div>
            
            <div className="package-details-list">
              <div className="detail-item">
                <span>Duration:</span>
                <span>{destination.duration || '2-3 Days'}</span>
              </div>
              <div className="detail-item">
                <span>Category:</span>
                <span>{category || 'Spiritual'}</span>
              </div>
            </div>

            <div className="package-actions">
              <button className="book-now-primary-btn" onClick={handleBookNow}>
                Book Now
              </button>
              <button className="add-cart-secondary-btn" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>

            <div className="package-note">
              <p>💡 Free cancellation up to 48 hours before departure</p>
              <p>💳 Secure payment gateway</p>
              <p>📞 24/7 customer support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetail;

