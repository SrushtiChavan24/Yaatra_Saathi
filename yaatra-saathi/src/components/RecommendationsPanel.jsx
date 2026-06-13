import React from 'react';
import { useNavigate } from 'react-router-dom';
import './RecommendationsPanel.css';

/**
 * RecommendationsPanel Component
 * Shows trip recommendations based on pinned locations
 * 
 * BACKEND HOOK: Replace computeRecommendations() with backend API call
 * Example: fetchRecommendationsFromBackend(pins).then(setRecommendations)
 */
const RecommendationsPanel = ({ pins, selectedPin }) => {
  const navigate = useNavigate();

  // Simple heuristic-based recommendations
  // TODO: Replace with backend API call
  const computeRecommendations = (pins) => {
    if (!pins || pins.length === 0) return [];

    const recommendations = [];
    
    // Group pins by proximity (simple distance-based clustering)
    const regions = groupPinsByProximity(pins);
    
    regions.forEach((regionPins, index) => {
      if (regionPins.length >= 2) {
        const totalBudget = regionPins.reduce((sum, pin) => 
          sum + (pin.budgetImpact || 0), 0
        );
        const baseBudget = 10000; // Default base budget
        const estimatedBudget = baseBudget * (1 + 0.05 * regionPins.length) + totalBudget;
        
        recommendations.push({
          id: `rec_${index}`,
          title: `Multi-Location Trip: ${regionPins.length} Destinations`,
          description: `Combine ${regionPins.length} nearby locations into one efficient trip`,
          locations: regionPins.map(p => p.name),
          estimatedBudget: Math.round(estimatedBudget),
          type: 'multi_location'
        });
      }
    });

    // Tag-based recommendations
    const tagRecommendations = generateTagBasedRecommendations(pins);
    recommendations.push(...tagRecommendations);

    return recommendations.slice(0, 3); // Limit to 3 recommendations
  };

  const groupPinsByProximity = (pins) => {
    // Simple clustering: pins within 50km are in same region
    const regions = [];
    const processed = new Set();

    pins.forEach(pin => {
      if (processed.has(pin.id)) return;

      const region = [pin];
      processed.add(pin.id);

      pins.forEach(otherPin => {
        if (processed.has(otherPin.id)) return;
        
        const distance = calculateDistance(
          pin.lat, pin.lng,
          otherPin.lat, otherPin.lng
        );
        
        if (distance < 50) { // 50km threshold
          region.push(otherPin);
          processed.add(otherPin.id);
        }
      });

      if (region.length > 0) {
        regions.push(region);
      }
    });

    return regions;
  };

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const generateTagBasedRecommendations = (pins) => {
    const recommendations = [];
    const tags = new Set();
    
    pins.forEach(pin => {
      if (pin.tags && Array.isArray(pin.tags)) {
        pin.tags.forEach(tag => tags.add(tag.toLowerCase()));
      }
    });

    // Simple tag-based suggestions
    if (tags.has('beach') || tags.has('coastal')) {
      recommendations.push({
        id: 'rec_beach',
        title: 'Beach Activities Package',
        description: 'Based on your coastal locations, consider beach activities and water sports',
        estimatedBudget: 8000,
        type: 'activity'
      });
    }

    if (tags.has('mountain') || tags.has('hiking')) {
      recommendations.push({
        id: 'rec_mountain',
        title: 'Mountain Adventure Trip',
        description: 'Combine your mountain locations for a hiking and adventure experience',
        estimatedBudget: 12000,
        type: 'activity'
      });
    }

    if (tags.has('temple') || tags.has('spiritual')) {
      recommendations.push({
        id: 'rec_spiritual',
        title: 'Spiritual Journey',
        description: 'Plan a spiritual tour connecting your temple and sacred locations',
        estimatedBudget: 6000,
        type: 'activity'
      });
    }

    return recommendations;
  };

  // Get nearby places recommendations when a pin is selected
  const getNearbyPlaces = (pin) => {
    if (!pin) return [];
    
    // Mock nearby places data - in production, this would come from a Places API
    const nearbyPlaces = [
      { name: 'Local Temple', distance: '2 km', type: 'Spiritual', rating: 4.5 },
      { name: 'Heritage Museum', distance: '3.5 km', type: 'Historical', rating: 4.2 },
      { name: 'Scenic Viewpoint', distance: '5 km', type: 'Nature', rating: 4.7 },
      { name: 'Local Market', distance: '1.5 km', type: 'Shopping', rating: 4.0 },
      { name: 'Restaurant Row', distance: '2 km', type: 'Food', rating: 4.3 }
    ];
    
    return nearbyPlaces.slice(0, 5);
  };

  const nearbyPlaces = selectedPin ? getNearbyPlaces(selectedPin) : [];
  const recommendations = computeRecommendations(pins);

  const handlePlanTrip = (recommendation) => {
    // Store recommendation params in localStorage for Trip Planner
    const tripParams = {
      recommendationId: recommendation.id,
      title: recommendation.title,
      locations: recommendation.locations || [],
      estimatedBudget: recommendation.estimatedBudget,
      type: recommendation.type
    };
    
    localStorage.setItem('ys_trip_planner_params', JSON.stringify(tripParams));
    
    // Navigate to Trip Planner
    navigate('/planner', { 
      state: { 
        fromRecommendation: true,
        recommendation: tripParams
      } 
    });
  };

  return (
    <div className="recommendations-panel">
      {selectedPin && nearbyPlaces.length > 0 && (
        <>
          <h3>📍 Recommended Places Near {selectedPin.name}</h3>
          <div className="nearby-places-list">
            {nearbyPlaces.map((place, idx) => (
              <div key={idx} className="nearby-place-card">
                <div className="place-info">
                  <h4>{place.name}</h4>
                  <p className="place-type">{place.type}</p>
                  <div className="place-meta">
                    <span>📍 {place.distance}</span>
                    <span>⭐ {place.rating}</span>
                  </div>
                </div>
                <button className="add-pin-btn" onClick={() => {
                  // Could trigger adding this as a new pin
                  alert(`Add ${place.name} to your trip?`);
                }}>
                  Add
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      
      {recommendations.length > 0 && (
        <>
          <h3>📊 Trip Recommendations</h3>
          <div className="recommendations-list">
            {recommendations.map(rec => (
              <div key={rec.id} className="recommendation-card">
                <h4>{rec.title}</h4>
                <p>{rec.description}</p>
                {rec.locations && rec.locations.length > 0 && (
                  <div className="recommendation-locations">
                    <strong>Locations:</strong> {rec.locations.join(', ')}
                  </div>
                )}
                <div className="recommendation-budget">
                  <strong>Estimated Budget:</strong> ₹{rec.estimatedBudget.toLocaleString()}
                </div>
                <button
                  className="plan-trip-btn"
                  onClick={() => handlePlanTrip(rec)}
                  aria-label={`Plan trip: ${rec.title}`}
                >
                  Plan Trip →
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      
      {!selectedPin && recommendations.length === 0 && (
        <div className="no-recommendations">
          <p>Add pins to get personalized recommendations!</p>
        </div>
      )}
    </div>
  );
};

export default RecommendationsPanel;

