import React from 'react';
import './Dashboard.css';

const LocationPage = () => {
  return (
    <div className="page-container">
      <div className="header-section">
        <h1>Location Services 📍</h1>
        <p>Explore places around you.</p>
      </div>
      <div className="card" style={{ height: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#e2e8f0' }}>
        <h2>Map Integration Loading...</h2>
        {/* You would integrate Google Maps API / Leaflet here */}
      </div>
    </div>
  );
};
export default LocationPage;