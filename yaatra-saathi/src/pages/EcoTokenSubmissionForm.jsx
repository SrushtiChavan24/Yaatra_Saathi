import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ecotokenAPI } from '../utils/api';
import './EcoTokenSubmissionForm.css';

const EcoTokenSubmissionForm = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    submissionType: 'eco_activity',
    title: '',
    description: '',
    location: '',
    date: new Date().toISOString().split('T')[0],
    tokensRequested: 0,
    evidence: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'tokensRequested' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      if (!user?._id) {
        throw new Error('Please login to submit EcoToken requests');
      }

      const result = await ecotokenAPI.submitEcoToken({
        userId: user._id,
        ...formData
      });

      if (result.success) {
        setSuccess(true);
        setFormData({
          submissionType: 'eco_activity',
          title: '',
          description: '',
          location: '',
          date: new Date().toISOString().split('T')[0],
          tokensRequested: 0,
          evidence: ''
        });
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit EcoToken request');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="ecotoken-form-container">
        <div className="login-prompt">
          <h2>Login Required</h2>
          <p>Please login to submit EcoToken requests</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ecotoken-form-container">
      <div className="form-header">
        <h2>Submit EcoToken Request 🌱</h2>
        <p>Share your eco-friendly travel activities to earn tokens</p>
      </div>

      {success && (
        <div className="success-message">
          ✅ Your EcoToken request has been submitted! It will be reviewed by our admin team.
        </div>
      )}

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="ecotoken-form">
        <div className="form-group">
          <label>Activity Type *</label>
          <select
            name="submissionType"
            value={formData.submissionType}
            onChange={handleChange}
            required
          >
            <option value="eco_activity">Eco-Friendly Activity</option>
            <option value="carbon_offset">Carbon Offset</option>
            <option value="sustainable_choice">Sustainable Choice</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Used Public Transport in Mumbai"
            required
          />
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your eco-friendly activity in detail..."
            rows="5"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="City, State"
            />
          </div>

          <div className="form-group">
            <label>Date *</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Tokens Requested *</label>
          <input
            type="number"
            name="tokensRequested"
            value={formData.tokensRequested}
            onChange={handleChange}
            min="0"
            placeholder="e.g., 50"
            required
          />
          <small>Based on the impact of your activity</small>
        </div>

        <div className="form-group">
          <label>Evidence (Optional)</label>
          <input
            type="url"
            name="evidence"
            value={formData.evidence}
            onChange={handleChange}
            placeholder="Link to photo or proof (optional)"
          />
          <small>You can provide a link to photos or other evidence</small>
        </div>

        <button
          type="submit"
          className="submit-btn"
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>

      <div className="form-info">
        <h3>How it works:</h3>
        <ul>
          <li>Submit your eco-friendly travel activities</li>
          <li>Our admin team reviews your submission</li>
          <li>Get tokens awarded based on your activity's impact</li>
          <li>Use tokens for discounts or convert to wallet money</li>
        </ul>
      </div>
    </div>
  );
};

export default EcoTokenSubmissionForm;

