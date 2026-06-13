import React from 'react';
import './MapControls.css';

/**
 * MapControls Component
 * Control panel for map interactions: search, add pin, center on me, layer toggle
 */
const MapControls = ({ 
  onAddPin, 
  onCenterOnMe, 
  onLayerToggle,
  currentLayer,
  locationPermission,
  isLocating
}) => {
  return (
    <div className="map-controls">
      <button
        className="control-btn add-pin-btn"
        onClick={onAddPin}
        title="Add pin at map center"
        aria-label="Add pin at map center"
      >
        📍 Add Pin
      </button>
      
      <button
        className="control-btn center-btn"
        onClick={onCenterOnMe}
        disabled={locationPermission !== 'granted' && locationPermission !== 'prompt'}
        title={locationPermission === 'granted' ? 'Center on my location' : 'Location permission required'}
        aria-label="Center map on my location"
      >
        {isLocating ? '⏳ Locating...' : '📍 Center on Me'}
      </button>
      
      <button
        className="control-btn layer-btn"
        onClick={onLayerToggle}
        title={`Switch to ${currentLayer === 'standard' ? 'satellite' : 'standard'} view`}
        aria-label="Toggle map layer"
      >
        {currentLayer === 'standard' ? '🛰️ Satellite' : '🗺️ Standard'}
      </button>
    </div>
  );
};

export default MapControls;

