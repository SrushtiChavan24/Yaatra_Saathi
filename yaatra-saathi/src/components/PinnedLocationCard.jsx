import React from 'react';
import './PinnedLocationCard.css';

/**
 * PinnedLocationCard Component
 * Large, user-friendly card for displaying pinned locations in Maps page
 */
const PinnedLocationCard = ({ pin, onEdit, onDelete, onToggleFavorite, onViewOnMap, isHighlighted }) => {
  const getTypeIcon = (type) => {
    switch (type) {
      case 'visited': return '✓';
      case 'favorite': return '★';
      case 'future': 
      default: return '📍';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'visited': return 'Visited';
      case 'favorite': return 'Favorite';
      case 'future': 
      default: return 'Future Visit';
    }
  };

  const pinType = pin.type || 'future';

  return (
    <div 
      className={`pinned-location-card ${pin.isFavorite ? 'favorite' : ''} ${isHighlighted ? 'highlighted' : ''} type-${pinType}`}
    >
      <div className="pin-card-header">
        <div className="pin-marker-icon">
          {getTypeIcon(pinType)}
        </div>
        <div className="pin-card-title-section">
          <h4 className="pin-card-title">{pin.name}</h4>
          <span className="pin-type-badge">{getTypeLabel(pinType)}</span>
        </div>
      </div>
      
      {pin.note && (
        <p className="pin-card-note">{pin.note}</p>
      )}

      {pin.tags && pin.tags.length > 0 && (
        <div className="pin-card-tags">
          {pin.tags.map((tag, index) => (
            <span key={index} className="pin-tag">{tag}</span>
          ))}
        </div>
      )}

      {pin.budgetImpact && (
        <div className="pin-card-budget">
          <small>💰 Budget: ₹{pin.budgetImpact.toLocaleString()}</small>
        </div>
      )}
      
      <div className="pin-card-coordinates">
        <small>📍 {typeof pin.lat === 'number' ? pin.lat.toFixed(4) : pin.lat}, {typeof pin.lng === 'number' ? pin.lng.toFixed(4) : pin.lng}</small>
      </div>
      
      <div className="pin-card-actions">
        <button 
          className="pin-action-btn view-btn"
          onClick={() => onViewOnMap && onViewOnMap(pin)}
          title="View on map"
          aria-label={`View ${pin.name} on map`}
        >
          👁️ View
        </button>
        <button 
          className="pin-action-btn edit-btn"
          onClick={() => onEdit(pin)}
          title="Edit pin"
          aria-label={`Edit ${pin.name}`}
        >
          ✏️ Edit
        </button>
        <button 
          className={`pin-action-btn favorite-btn ${pin.isFavorite ? 'active' : ''}`}
          onClick={() => onToggleFavorite && onToggleFavorite(pin.id)}
          title={pin.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-label={pin.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {pin.isFavorite ? '★ Favorite' : '☆ Favorite'}
        </button>
        <button 
          className="pin-action-btn delete-btn"
          onClick={() => onDelete && onDelete(pin.id)}
          title="Delete pin"
          aria-label={`Delete ${pin.name}`}
        >
          🗑️ Delete
        </button>
      </div>
    </div>
  );
};

export default PinnedLocationCard;

