import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { tripAPI } from '../../utils/api';
import './Dashboard.css';

const DashboardHome = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [upcomingTrip, setUpcomingTrip] = useState(null);
  const [tripLoading, setTripLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadUpcomingTrip();
    } else {
      setTripLoading(false);
    }
  }, [user]);

  const loadUpcomingTrip = async () => {
    if (!user?._id && !user?.id) {
      setTripLoading(false);
      return;
    }

    try {
      const userId = user._id || user.id;
      const response = await tripAPI.getUserTrips(userId);
      
      if (response.success && response.trips) {
        // Find the next upcoming confirmed trip
        const confirmed = response.trips
          .filter(trip => trip.status === 'confirmed')
          .sort((a, b) => {
            const dateA = a.itinerary?.[0]?.date ? new Date(a.itinerary[0].date) : new Date(0);
            const dateB = b.itinerary?.[0]?.date ? new Date(b.itinerary[0].date) : new Date(0);
            return dateA - dateB;
          })[0];
        
        if (confirmed) {
          setUpcomingTrip({
            id: confirmed._id || confirmed.id,
            title: confirmed.title,
            destination: confirmed.itinerary?.[0]?.activities?.[0]?.location || 'Multiple destinations',
            date: confirmed.itinerary?.[0]?.date ? new Date(confirmed.itinerary[0].date).toLocaleDateString() : 'TBD',
          });
        }
      }
    } catch (error) {
      console.warn('Failed to load trips:', error);
    } finally {
      setTripLoading(false);
    }
  };

  const userName = user?.name?.first || user?.username || 'Traveler';
  const userCity = user?.address?.city || 'Pune';
  const userState = user?.address?.state || 'MH';

  return (
    <div className="page-container">
      <div className="welcome-banner">
        <h1>Namaste, {userName}! 🙏</h1>
        <p>Ready to explore the world sustainably?</p>
        {user?.ecoTokens?.balance > 0 && (
          <p style={{ marginTop: '10px', fontSize: '14px', color: '#10b981' }}>
            🌿 You have {user.ecoTokens.balance} EcoTokens
          </p>
        )}
      </div>

      <div className="dashboard-grid">
        {upcomingTrip ? (
          <div className="card">
            <h3>Upcoming Trip</h3>
            <p><strong>Destination:</strong> {upcomingTrip.destination}</p>
            <p><strong>Date:</strong> {upcomingTrip.date}</p>
            <button 
              className="small-btn"
              onClick={() => navigate('/planner')}
            >
              View Itinerary
            </button>
          </div>
        ) : (
          <div className="card">
            <h3>No Upcoming Trips</h3>
            <p>Start planning your next adventure!</p>
            <button 
              className="small-btn"
              onClick={() => navigate('/dashboard/ai-chat')}
            >
              Plan a Trip
            </button>
          </div>
        )}
        
        <div className="card">
          <h3>Quick AI Plan</h3>
          <input 
            type="text" 
            placeholder="Where do you want to go?" 
            style={{width: '90%', padding: '8px', marginBottom: '10px'}}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                navigate('/dashboard/ai-chat', {
                  state: { initialMessage: `I want to plan a trip to ${e.target.value}` }
                });
              }
            }}
          />
          <button 
            className="small-btn"
            onClick={() => navigate('/dashboard/ai-chat')}
          >
            Generate
          </button>
        </div>

        <div className="card">
          <h3>Local Weather</h3>
          <div className="weather-widget">
            <span>☀️ 28°C</span>
            <span>{userCity}, {userState}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;