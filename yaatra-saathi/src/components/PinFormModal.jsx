import React, { useState, useEffect } from 'react';
import './PinFormModal.css';

/**
 * PinFormModal Component
 * Modal for adding/editing pin details with type, budget impact, and tags
 */
const PinFormModal = ({ 
  isOpen, 
  onClose, 
  onSave, 
  pin = null, 
  defaultPosition = null 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    note: '',
    type: 'future', // 'future', 'visited', 'favorite'
    budgetImpact: '',
    tags: '',
    isFavorite: false
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (pin) {
      setFormData({
        name: pin.name || '',
        note: pin.note || '',
        type: pin.type || 'future',
        budgetImpact: pin.budgetImpact || '',
        tags: pin.tags ? pin.tags.join(', ') : '',
        isFavorite: pin.isFavorite || false
      });
    } else if (defaultPosition) {
      setFormData({
        name: '',
        note: '',
        type: 'future',
        budgetImpact: '',
        tags: '',
        isFavorite: false
      });
    }
  }, [pin, defaultPosition]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Pin name is required';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Process tags
    const tagsArray = formData.tags
      ? formData.tags.split(',').map(t => t.trim()).filter(t => t)
      : [];

    // Prepare pin data
    const pinData = {
      ...formData,
      budgetImpact: formData.budgetImpact ? parseFloat(formData.budgetImpact) : null,
      tags: tagsArray,
      lat: pin?.lat || defaultPosition?.lat,
      lng: pin?.lng || defaultPosition?.lng
    };

    onSave(pinData);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      name: '',
      note: '',
      type: 'future',
      budgetImpact: '',
      tags: '',
      isFavorite: false
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content pin-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{pin ? 'Edit Pin' : 'Add New Pin'}</h3>
          <button 
            className="modal-close"
            onClick={handleClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="pin-form">
          <div className="form-group">
            <label htmlFor="pin-name">Pin Name *</label>
            <input
              id="pin-name"
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Taj Mahal, Agra"
              className={errors.name ? 'error' : ''}
              required
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="pin-note">Note (Optional)</label>
            <textarea
              id="pin-note"
              value={formData.note}
              onChange={(e) => handleChange('note', e.target.value)}
              placeholder="Add a note about this location..."
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="pin-type">Pin Type *</label>
            <select
              id="pin-type"
              value={formData.type}
              onChange={(e) => handleChange('type', e.target.value)}
            >
              <option value="future">Future Visit</option>
              <option value="visited">Visited</option>
              <option value="favorite">Favorite</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="pin-budget">Estimated Budget Impact (₹)</label>
            <input
              id="pin-budget"
              type="number"
              min="0"
              step="0.01"
              value={formData.budgetImpact}
              onChange={(e) => handleChange('budgetImpact', e.target.value)}
              placeholder="e.g., 5000"
            />
            <small>Optional: Estimated cost for this location</small>
          </div>

          <div className="form-group">
            <label htmlFor="pin-tags">Tags (comma-separated)</label>
            <input
              id="pin-tags"
              type="text"
              value={formData.tags}
              onChange={(e) => handleChange('tags', e.target.value)}
              placeholder="e.g., beach, hiking, temple"
            />
            <small>Separate multiple tags with commas</small>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isFavorite}
                onChange={(e) => handleChange('isFavorite', e.target.checked)}
              />
              <span>Mark as favorite</span>
            </label>
          </div>

          {(pin || defaultPosition) && (
            <div className="pin-coordinates">
              <small>
                Location: {((pin || defaultPosition).lat).toFixed(4)}, {((pin || defaultPosition).lng).toFixed(4)}
              </small>
            </div>
          )}

          <div className="modal-actions">
            <button 
              type="button"
              className="modal-cancel-btn"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="modal-confirm-btn"
            >
              {pin ? 'Update' : 'Add'} Pin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PinFormModal;

