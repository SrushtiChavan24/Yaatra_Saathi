import React from 'react';
import { useNavigate } from 'react-router-dom';
import './RecentActivityCard.css';

/**
 * RecentActivityCard Component
 * Clickable card component for displaying recent activity items
 * Navigates to detail page on click
 */
const RecentActivityCard = ({ activity }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/recent-activity/${activity.id}`);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return activity.date || 'N/A';
    const dates = dateString.split(' to ');
    if (dates.length === 2) {
      return `${dates[0]} - ${dates[1]}`;
    }
    return dateString;
  };

  return (
    <div
      className="recent-activity-card"
      onClick={handleClick}
      onKeyDown={handleKeyPress}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${activity.title || activity.query}`}
    >
      <div className="activity-card-icon">
        {activity.icon || '✈️'}
      </div>
      <div className="activity-card-content">
        <h4>{activity.title || activity.query}</h4>
        <p className="activity-card-date">
          {formatDate(activity.dates)}
        </p>
        {activity.planned_budget && (
          <div className="activity-card-budget">
            <span className="budget-label">Budget:</span>
            <span className="budget-value">₹{activity.planned_budget.toLocaleString()}</span>
          </div>
        )}
        {activity.summary && (
          <p className="activity-card-snippet">
            {activity.summary.substring(0, 80)}...
          </p>
        )}
      </div>
      <div className={`activity-card-status ${(activity.status || 'completed').toLowerCase()}`}>
        {activity.status || 'Completed'}
      </div>
      <div className="activity-card-arrow">→</div>
    </div>
  );
};

export default RecentActivityCard;

