import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TripCardMini.css';

/**
 * TripCardMini Component
 * Compact trip card for displaying in profile's best planned trips section
 */
const TripCardMini = ({ trip }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/recent-activity/${trip.id}`);
  };

  // Get first place image or default
  const tripImage = trip.places_visited && trip.places_visited.length > 0
    ? trip.places_visited[0].img
    : 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

  return (
    <div className="trip-card-mini" onClick={handleViewDetails}>
      <div 
        className="trip-card-mini-image"
        style={{ backgroundImage: `url(${tripImage})` }}
      >
        {trip.rating && (
          <div className="trip-rating-badge">
            ⭐ {trip.rating}
          </div>
        )}
      </div>
      <div className="trip-card-mini-content">
        <h4>{trip.title}</h4>
        <div className="trip-card-mini-meta">
          <span className="trip-duration">📅 {trip.dates || 'N/A'}</span>
          <span className="trip-budget">💰 ₹{trip.planned_budget?.toLocaleString() || trip.budget?.toLocaleString() || 'N/A'}</span>
        </div>
        <button 
          className="view-details-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleViewDetails();
          }}
        >
          View Details →
        </button>
      </div>
    </div>
  );
};

export default TripCardMini;

