import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBotPlannedTrips, getConfirmedTrips, getTripHistory, confirmTrip } from '../data/mockTrips';
import { getRecentActivities } from '../data/mockActivities';
import { tripAPI } from '../utils/api';
import { getCurrentUserId, isAuthenticated } from '../utils/auth';
import './TripPlanner.css';

/**
 * TripPlanner Page
 * Shows bot-planned trips, confirmed trips, and trip history
 * Allows viewing details, re-planning, and exporting/sharing
 */
const TripPlanner = () => {
  const navigate = useNavigate();
  const [botPlannedTrips, setBotPlannedTrips] = useState([]);
  const [confirmedTrips, setConfirmedTrips] = useState([]);
  const [tripHistory, setTripHistory] = useState([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    setLoading(true);
    setError('');

    try {
      // Try to fetch trips from backend if user is authenticated
      if (isAuthenticated()) {
        const userId = getCurrentUserId();
        if (userId) {
          try {
            const response = await tripAPI.getUserTrips(userId);
            if (response.success && response.trips) {
              // Transform backend trips to frontend format
              const backendTrips = response.trips;
              
              // Separate trips by status
              const planned = backendTrips.filter(t => t.status === 'planned');
              const confirmed = backendTrips.filter(t => t.status === 'confirmed');
              const completed = backendTrips.filter(t => t.status === 'completed');
              
              setBotPlannedTrips(planned.map(transformTrip));
              setConfirmedTrips(confirmed.map(transformTrip));
              setTripHistory(completed.map(transformTrip));
              
              setLoading(false);
              return;
            }
          } catch (backendError) {
            console.warn('Backend fetch failed, using mock data:', backendError);
            // Fall through to use mock data
          }
        }
      }

      // Fallback to mock data
      setBotPlannedTrips(getBotPlannedTrips());
      setConfirmedTrips(getConfirmedTrips());
      
      // Trip history is recent activities that are completed
      const activities = getRecentActivities();
      setTripHistory(activities.filter(a => a.status === 'completed' || !a.status));
    } catch (err) {
      setError('Failed to load trips');
      console.error('Load trips error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Transform backend trip format to frontend format
  const transformTrip = (trip) => {
    const startDate = trip.itinerary && trip.itinerary[0]?.date 
      ? new Date(trip.itinerary[0].date) 
      : new Date(trip.createdAt);
    const endDate = trip.itinerary && trip.itinerary[trip.itinerary.length - 1]?.date
      ? new Date(trip.itinerary[trip.itinerary.length - 1].date)
      : new Date(trip.createdAt);

    return {
      id: trip._id || trip.id,
      title: trip.title,
      destination: trip.itinerary?.[0]?.activities?.[0]?.location || 'Multiple destinations',
      dates: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
      budget: trip.estimatedCost?.amount || 0,
      planned_budget: trip.estimatedCost?.amount || 0,
      itinerary: trip.itinerary?.map(day => 
        `${day.day}: ${day.activities?.map(a => a.title).join(', ')}`
      ).join('\n') || '',
      status: trip.status,
      bookingRef: trip.bookings?.[0]?.ref,
    };
  };

  const handleViewDetails = (trip) => {
    // Navigate to trip detail or recent activity detail
    if (trip.id && trip.id.startsWith('act_')) {
      navigate(`/recent-activity/${trip.id}`);
    } else {
      // For bot-planned and confirmed trips, show in modal or navigate
      navigate(`/recent-activity/${trip.id}`);
    }
  };

  const handleReplan = (trip) => {
    // Navigate to planner with pre-filled data
    navigate('/planner', {
      state: {
        city: trip.destination,
        budget: trip.budget,
        duration: trip.duration
      }
    });
  };

  const handleConfirmTrip = (tripId) => {
    const confirmed = confirmTrip(tripId);
    if (confirmed) {
      loadTrips();
      alert('Trip confirmed successfully!');
    }
  };

  const handleShare = (trip) => {
    setSelectedTrip(trip);
    setShowShareModal(true);
  };

  const handleExport = (trip) => {
    // Mock export functionality
    const exportData = {
      title: trip.title,
      destination: trip.destination,
      dates: trip.dates,
      budget: trip.budget,
      itinerary: trip.itinerary
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${trip.title.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const TripCard = ({ trip, type }) => (
    <div className="trip-card">
      <div className="trip-card-header">
        <h3>{trip.title}</h3>
        <span className={`trip-status ${type}`}>{type === 'bot' ? 'AI Suggested' : type === 'confirmed' ? 'Confirmed' : 'Completed'}</span>
      </div>
      <div className="trip-card-info">
        <div className="trip-info-item">
          <span className="info-label">📍 Destination:</span>
          <span className="info-value">{trip.destination}</span>
        </div>
        <div className="trip-info-item">
          <span className="info-label">📅 Dates:</span>
          <span className="info-value">{trip.dates}</span>
        </div>
        <div className="trip-info-item">
          <span className="info-label">💰 Budget:</span>
          <span className="info-value">₹{trip.budget?.toLocaleString() || trip.planned_budget?.toLocaleString()}</span>
        </div>
        {trip.bookingRef && (
          <div className="trip-info-item">
            <span className="info-label">🎫 Booking Ref:</span>
            <span className="info-value">{trip.bookingRef}</span>
          </div>
        )}
      </div>
      {trip.itinerary && (
        <div className="trip-card-itinerary">
          <p>{trip.itinerary.substring(0, 150)}...</p>
        </div>
      )}
      <div className="trip-card-actions">
        <button 
          className="trip-action-btn view-btn"
          onClick={() => handleViewDetails(trip)}
        >
          View Details
        </button>
        <button 
          className="trip-action-btn replan-btn"
          onClick={() => handleReplan(trip)}
        >
          Re-plan
        </button>
        {type === 'bot' && (
          <button 
            className="trip-action-btn confirm-btn"
            onClick={() => handleConfirmTrip(trip.id)}
          >
            Confirm
          </button>
        )}
        <button 
          className="trip-action-btn share-btn"
          onClick={() => handleShare(trip)}
        >
          Share
        </button>
        <button 
          className="trip-action-btn export-btn"
          onClick={() => handleExport(trip)}
        >
          Export
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="trip-planner-container">
        <div className="trip-planner-header">
          <h1>My Trips</h1>
          <p>Loading your trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="trip-planner-container">
      <div className="trip-planner-header">
        <h1>My Trips</h1>
        <p>Manage your planned, confirmed, and past trips</p>
      </div>

      {error && (
        <div style={{ 
          padding: '15px', 
          margin: '20px', 
          backgroundColor: '#fee', 
          color: '#c33', 
          borderRadius: '5px' 
        }}>
          {error}
        </div>
      )}

      {/* Bot Suggested Trips */}
      {botPlannedTrips.length > 0 && (
        <section className="trip-section">
          <h2>🤖 Recent Bot-Suggested Trips</h2>
          <p className="section-description">AI-generated itineraries waiting for your confirmation</p>
          <div className="trips-grid">
            {botPlannedTrips.map(trip => (
              <TripCard key={trip.id} trip={trip} type="bot" />
            ))}
          </div>
        </section>
      )}

      {/* Confirmed Trips */}
      {confirmedTrips.length > 0 && (
        <section className="trip-section">
          <h2>✅ Confirmed Trips</h2>
          <p className="section-description">Your upcoming confirmed trips</p>
          <div className="trips-grid">
            {confirmedTrips.map(trip => (
              <TripCard key={trip.id} trip={trip} type="confirmed" />
            ))}
          </div>
        </section>
      )}

      {/* Trip History */}
      {tripHistory.length > 0 && (
        <section className="trip-section">
          <h2>📚 Trip History</h2>
          <p className="section-description">Your completed trips and travel history</p>
          <div className="trips-grid">
            {tripHistory.map(trip => (
              <TripCard key={trip.id} trip={trip} type="history" />
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {botPlannedTrips.length === 0 && confirmedTrips.length === 0 && tripHistory.length === 0 && (
        <div className="empty-trips-state">
          <div className="empty-icon">✈️</div>
          <h3>No trips yet</h3>
          <p>Start planning your first trip using our AI assistant!</p>
          <button 
            className="start-planning-btn"
            onClick={() => navigate('/dashboard/ai-chat')}
          >
            Start Planning
          </button>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && selectedTrip && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Share Trip</h3>
              <button 
                className="modal-close"
                onClick={() => setShowShareModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>Share <strong>{selectedTrip.title}</strong> with others</p>
              <div className="share-options">
                <button className="share-option-btn">
                  📧 Email
                </button>
                <button className="share-option-btn">
                  💬 WhatsApp
                </button>
                <button className="share-option-btn">
                  📋 Copy Link
                </button>
                <button className="share-option-btn">
                  📱 SMS
                </button>
              </div>
              <div className="share-link-box">
                <input 
                  type="text" 
                  readOnly
                  value={`https://yaatrasaathi.com/trip/${selectedTrip.id}`}
                  className="share-link-input"
                />
                <button 
                  className="copy-link-btn"
                  onClick={() => {
                    navigator.clipboard.writeText(`https://yaatrasaathi.com/trip/${selectedTrip.id}`);
                    alert('Link copied to clipboard!');
                  }}
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripPlanner;
