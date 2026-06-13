import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRecentActivities } from '../data/mockActivities';
import { activityAPI } from '../utils/api';
import './RecentActivityDetail.css';

/**
 * RecentActivityDetail Page
 * Shows full details of a recent activity/trip including budget breakdown,
 * visited places, summary, and feedback
 */
const RecentActivityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      setIsLoading(true);
      try {
        // Try backend first
        const res = await activityAPI.getActivityById(id);
        if (res.success && res.activity) {
          setActivity(res.activity);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Backend activity not found, falling back to mock data:', err);
      }

      // Fallback to mock data
      const activities = getRecentActivities();
      const found = activities.find(a => a.id === id);
      setActivity(found || null);
      setIsLoading(false);
    };

    fetchActivity();
  }, [id]);

  if (isLoading) {
    return (
      <div className="activity-detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading activity details...</p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="activity-detail-not-found">
        <h2>Activity not found</h2>
        <p>The activity you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Home
        </button>
      </div>
    );
  }

  const budgetDifference = activity.actual_cost - activity.planned_budget;
  const budgetPercentage = ((budgetDifference / activity.planned_budget) * 100).toFixed(1);

  return (
    <div className="activity-detail-container">
      {/* Header with back button */}
      <div className="activity-detail-header">
        <button 
          onClick={() => navigate(-1)} 
          className="back-nav-button"
          aria-label="Go back"
        >
          ← Back
        </button>
        <h1>{activity.title}</h1>
      </div>

      {/* Banner Image */}
      {activity.places_visited && activity.places_visited.length > 0 && (
        <div 
          className="activity-detail-banner"
          style={{ 
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${activity.places_visited[0].img})` 
          }}
        >
          <div className="banner-content">
            <div className="banner-icon">✈️</div>
            <h2>{activity.title}</h2>
            <p className="banner-dates">{activity.dates}</p>
          </div>
        </div>
      )}

      {/* Summary Section */}
      <section className="activity-detail-section">
        <h2>Trip Summary</h2>
        <div className="summary-card">
          <p>{activity.summary}</p>
        </div>
      </section>

      {/* Budget Breakdown */}
      <section className="activity-detail-section">
        <h2>Budget & Cost Breakdown</h2>
        <div className="budget-comparison">
          <div className="budget-item">
            <span className="budget-label">Planned Budget</span>
            <span className="budget-value planned">₹{activity.planned_budget.toLocaleString()}</span>
          </div>
          <div className="budget-item">
            <span className="budget-label">Actual Cost</span>
            <span className="budget-value actual">₹{activity.actual_cost.toLocaleString()}</span>
          </div>
          <div className={`budget-item difference ${budgetDifference >= 0 ? 'over' : 'under'}`}>
            <span className="budget-label">Difference</span>
            <span className="budget-value">
              {budgetDifference >= 0 ? '+' : ''}₹{Math.abs(budgetDifference).toLocaleString()} ({budgetPercentage}%)
            </span>
          </div>
        </div>

        <div className="cost-breakdown">
          <h3>Cost Breakdown</h3>
          <div className="breakdown-grid">
            <div className="breakdown-item">
              <span className="breakdown-label">Transport</span>
              <span className="breakdown-value">₹{activity.cost_breakdown.transport.toLocaleString()}</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">Lodging</span>
              <span className="breakdown-value">₹{activity.cost_breakdown.lodging.toLocaleString()}</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">Food</span>
              <span className="breakdown-value">₹{activity.cost_breakdown.food.toLocaleString()}</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">Activities</span>
              <span className="breakdown-value">₹{activity.cost_breakdown.activities.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Travel Modes */}
      <section className="activity-detail-section">
        <h2>Travel Modes Used</h2>
        <div className="transport-list">
          {activity.transport.map((mode, index) => (
            <div key={index} className="transport-badge">
              {mode}
            </div>
          ))}
        </div>
      </section>

      {/* Places Visited */}
      <section className="activity-detail-section">
        <h2>Places Visited</h2>
        <div className="places-grid">
          {activity.places_visited.map((place, index) => (
            <div key={index} className="place-card">
              <div 
                className="place-image"
                style={{ backgroundImage: `url(${place.img})` }}
              ></div>
              <div className="place-info">
                <h3>{place.name}</h3>
                <p>{place.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feedback & Rating */}
      {(activity.rating || activity.feedback) && (
        <section className="activity-detail-section">
          <h2>Feedback & Rating</h2>
          <div className="feedback-card">
            {activity.rating && (
              <div className="rating-display">
                <span className="rating-label">Rating:</span>
                <div className="rating-stars">
                  {[...Array(5)].map((_, i) => (
                    <span 
                      key={i} 
                      className={i < Math.floor(activity.rating) ? 'star filled' : 'star'}
                    >
                      ★
                    </span>
                  ))}
                  <span className="rating-value">{activity.rating}/5</span>
                </div>
              </div>
            )}
            {activity.feedback && (
              <p className="feedback-text">{activity.feedback}</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default RecentActivityDetail;

