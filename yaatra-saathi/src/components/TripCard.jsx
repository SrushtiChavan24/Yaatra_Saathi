import React from 'react';

const TripCard = ({ trip, onSelect }) => {
  // trip object matches the structure: { city, budget, duration, type, isEco }
  
  return (
    <div className="trip-card" onClick={onSelect} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', margin: '10px 0' }}>
      <div className="trip-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h3>{trip.city}</h3>
        {/* EcoTracker: Show Green Travel Badges  */}
        {trip.isEco && <span style={{ background: '#e6fffa', color: '#008060', padding: '2px 6px', borderRadius: '4px' }}>🌱 Eco-Friendly</span>}
      </div>
      
      <p><strong>Budget:</strong> ₹{trip.budget}</p>
      <p><strong>Duration:</strong> {trip.duration} Days</p>
      <p><strong>Type:</strong> {trip.type || 'General'}</p> {/* e.g., Adventure, Spiritual [cite: 10] */}
      
      <button style={{ marginTop: '10px', background: '#007bff', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}>
        View Details
      </button>
    </div>
  );
};

export default TripCard;