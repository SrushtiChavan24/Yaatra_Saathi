import React, { useState } from 'react';
import './InterestSelector.css';

/**
 * InterestSelector Component
 * Multi-select component for choosing user interests
 */
const InterestSelector = ({ selectedInterests = [], onSave, onCancel }) => {
  const availableInterests = [
    'Spiritual', 'Adventure', 'Nature', 'Food & Cuisine', 'Heritage',
    'Beach', 'Wildlife', 'Wellness', 'Photography', 'Shopping',
    'Nightlife', 'Family Friendly', 'Budget Travel', 'Luxury', 'Solo Travel'
  ];

  const [interests, setInterests] = useState(selectedInterests);

  const toggleInterest = (interest) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleSave = () => {
    onSave(interests);
  };

  return (
    <div className="interest-selector">
      <div className="interest-selector-header">
        <h3>Select Your Interests</h3>
        <p>Choose the travel experiences that interest you most</p>
      </div>
      <div className="interests-grid">
        {availableInterests.map(interest => (
          <button
            key={interest}
            type="button"
            className={`interest-chip ${interests.includes(interest) ? 'selected' : ''}`}
            onClick={() => toggleInterest(interest)}
          >
            {interest}
            {interests.includes(interest) && <span className="check-mark">✓</span>}
          </button>
        ))}
      </div>
      <div className="interest-selector-actions">
        <button 
          type="button"
          className="cancel-interest-btn"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button 
          type="button"
          className="save-interest-btn"
          onClick={handleSave}
        >
          Save Interests
        </button>
      </div>
    </div>
  );
};

export default InterestSelector;

