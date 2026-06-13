import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { tripAPI } from '../utils/api';
import EditProfileModal from '../components/EditProfileModal';
import InterestSelector from '../components/InterestSelector';
import TripCardMini from '../components/TripCardMini';
import { getRecentActivities } from '../data/mockActivities';
import { getConfirmedTrips } from '../data/mockTrips';
import './UserProfile.css';

/**
 * UserProfile Page - Complete Redesign
 * Displays user information, interests, best planned trips, and account info
 * localStorage keys: 'ys_user_profile', 'ys_user_interests'
 */
const UserProfile = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, updateUser, refreshUser } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInterestSelector, setShowInterestSelector] = useState(false);
  const [bestTrips, setBestTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get user data from context or use defaults
  const userData = user ? {
    name: `${user.name?.first || ''} ${user.name?.middle || ''} ${user.name?.last || ''}`.trim() || 'Traveler',
    email: user.email || 'traveler@example.com',
    phone: user.phone || '+91 98765 43210',
    bio: '',
    travelStyle: user.preferences?.favoriteTravelType || '',
    profilePicture: user.avatarUrl || null,
    accountCreated: user.auth?.createdAt || user.createdAt || new Date().toISOString(),
    ecoTokens: user.ecoTokens?.balance || 0
  } : {
    name: 'Traveler',
    email: 'traveler@example.com',
    phone: '+91 98765 43210',
    bio: '',
    travelStyle: '',
    profilePicture: null,
    accountCreated: new Date().toISOString(),
    ecoTokens: 0
  };

  const interests = user?.preferences?.favoriteTravelType ? [user.preferences.favoriteTravelType] : [];

  useEffect(() => {
    if (user) {
      loadBestTrips();
    }
    setLoading(false);
  }, [user]);

  const loadBestTrips = async () => {
    if (!user?._id && !user?.id) return;
    
    try {
      const userId = user._id || user.id;
      const response = await tripAPI.getUserTrips(userId);
      
      if (response.success && response.trips) {
        // Get top trips sorted by status and date
        const sortedTrips = response.trips
          .filter(trip => trip.status === 'confirmed' || trip.status === 'completed')
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 6)
          .map(trip => ({
            id: trip._id || trip.id,
            title: trip.title,
            destination: trip.itinerary?.[0]?.activities?.[0]?.location || 'Multiple destinations',
            dates: trip.itinerary?.[0]?.date ? new Date(trip.itinerary[0].date).toLocaleDateString() : 'TBD',
            budget: trip.estimatedCost?.amount || 0,
            status: trip.status,
            rating: trip.status === 'completed' ? 4.5 : null
          }));
        
        setBestTrips(sortedTrips);
      } else {
        // Fallback to mock data
        const activities = getRecentActivities();
        const confirmed = getConfirmedTrips();
        const allTrips = [...activities, ...confirmed]
          .filter(trip => trip.rating || trip.status === 'confirmed')
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 6);
        setBestTrips(allTrips);
      }
    } catch (error) {
      console.warn('Failed to load trips from backend, using mock data:', error);
      // Fallback to mock data
      const activities = getRecentActivities();
      const confirmed = getConfirmedTrips();
      const allTrips = [...activities, ...confirmed]
        .filter(trip => trip.rating || trip.status === 'confirmed')
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 6);
      setBestTrips(allTrips);
    }
  };

  const handleSaveProfile = async (updatedData) => {
    if (!user?._id && !user?.id) return;
    
    try {
      const userId = user._id || user.id;
      // Transform updatedData to backend format
      const backendData = {
        name: {
          first: updatedData.firstName || user.name?.first,
          middle: updatedData.middleName || user.name?.middle,
          last: updatedData.lastName || user.name?.last,
        },
        email: updatedData.email || user.email,
        phone: updatedData.phone || user.phone,
        avatarUrl: updatedData.profilePicture || user.avatarUrl,
        preferences: {
          ...user.preferences,
          favoriteTravelType: updatedData.travelStyle || user.preferences?.favoriteTravelType,
        }
      };
      
      await updateUser(userId, backendData);
      await refreshUser();
      setShowEditModal(false);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
    }
  };

  const handleSaveInterests = async (newInterests) => {
    if (!user?._id && !user?.id) return;
    
    try {
      const userId = user._id || user.id;
      // Update preferences with new interests
      const backendData = {
        preferences: {
          ...user.preferences,
          favoriteTravelType: newInterests[0] || user.preferences?.favoriteTravelType,
        }
      };
      
      await updateUser(userId, backendData);
      await refreshUser();
      setShowInterestSelector(false);
    } catch (error) {
      console.error('Error saving interests:', error);
      alert('Failed to save interests. Please try again.');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="profile-page-container">
        <div className="profile-header">
          <h1>Loading...</h1>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page-container">
        <div className="profile-header">
          <h1>Please Login</h1>
          <p>You need to be logged in to view your profile.</p>
          <button onClick={() => navigate('/login')} className="primary-btn">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Get WhatsApp connection status from settings
  const getWhatsAppStatus = () => {
    const status = localStorage.getItem('ys_whatsapp_connected');
    return status === 'connected' ? 'Connected' : 'Not Connected';
  };

  // Get privacy preference from settings
  const getPrivacyPreference = () => {
    const personalization = localStorage.getItem('ys_personalization');
    return personalization !== 'false' ? 'Personalized' : 'Generic';
  };

  // Get language preference from settings
  const getLanguagePreference = () => {
    const lang = localStorage.getItem('ys_language') || 'en';
    return lang === 'en' ? 'English' : 'हिंदी (Hindi)';
  };

  return (
    <div className="profile-page-container">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your account information and preferences</p>
      </div>

      <div className="profile-content">
        {/* User Information Section */}
        <section className="profile-section user-info-section">
          <div className="section-header">
            <h2>User Information</h2>
            <button 
              className="edit-icon-btn"
              onClick={() => setShowEditModal(true)}
              aria-label="Edit profile"
            >
              ✏️ Edit
            </button>
          </div>
          
          <div className="user-info-card">
            <div className="profile-picture-container">
              <div className="profile-picture">
                {userData.profilePicture ? (
                  <img src={userData.profilePicture} alt="Profile" />
                ) : (
                  <div className="profile-picture-placeholder">
                    {userData.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <button className="change-picture-btn">Change Photo</button>
            </div>

            <div className="user-details">
              <div className="detail-row">
                <span className="detail-label">Full Name</span>
                <span className="detail-value">{userData.name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email ID</span>
                <span className="detail-value">{userData.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone Number</span>
                <span className="detail-value">{userData.phone || 'Not provided'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">WhatsApp Status</span>
                <span className={`detail-value status ${getWhatsAppStatus().toLowerCase().replace(' ', '-')}`}>
                  {getWhatsAppStatus()}
                </span>
              </div>
              {userData.bio && (
                <div className="detail-row bio-row">
                  <span className="detail-label">Bio</span>
                  <p className="detail-value bio-text">{userData.bio}</p>
                </div>
              )}
              {userData.travelStyle && (
                <div className="detail-row">
                  <span className="detail-label">Travel Style</span>
                  <span className="detail-value travel-style-badge">{userData.travelStyle}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* User Interests Section */}
        <section className="profile-section interests-section">
          <div className="section-header">
            <h2>My Interests</h2>
            <button 
              className="edit-icon-btn"
              onClick={() => setShowInterestSelector(true)}
              aria-label="Edit interests"
            >
              ✏️ Edit
            </button>
          </div>
          
          <div className="interests-card">
            {interests.length > 0 ? (
              <div className="interests-tags">
                {interests.map((interest, index) => (
                  <span key={index} className="interest-tag">{interest}</span>
                ))}
              </div>
            ) : (
              <p className="no-interests">No interests selected. Click Edit to add some!</p>
            )}
          </div>
        </section>

        {/* Best Planned Trips Section */}
        <section className="profile-section trips-section">
          <div className="section-header">
            <h2>My Best Planned Trips</h2>
            <button 
              className="view-all-btn"
              onClick={() => navigate('/planner')}
            >
              View All →
            </button>
          </div>
          
          {bestTrips.length > 0 ? (
            <div className="trips-grid">
              {bestTrips.map(trip => (
                <TripCardMini key={trip.id} trip={trip} />
              ))}
            </div>
          ) : (
            <div className="no-trips-card">
              <p>No trips yet. Start planning your first adventure!</p>
              <button 
                className="start-planning-btn"
                onClick={() => navigate('/planner')}
              >
                Start Planning
              </button>
            </div>
          )}
        </section>

        {/* Account Information Section */}
        <section className="profile-section account-section">
          <div className="section-header">
            <h2>Account Information</h2>
          </div>
          
          <div className="account-info-card">
            <div className="info-item">
              <span className="info-label">Account Created</span>
              <span className="info-value">{new Date(userData.accountCreated).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Privacy Preference</span>
              <span className="info-value">{getPrivacyPreference()}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Language Preference</span>
              <span className="info-value">{getLanguagePreference()}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Connected Devices</span>
              <span className="info-value">
                {getWhatsAppStatus() === 'Connected' ? 'WhatsApp, Web' : 'Web'}
              </span>
            </div>
            <div 
              className="info-item eco-tokens-item clickable"
              onClick={() => navigate('/eco-tokens')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/eco-tokens');
                }
              }}
              tabIndex={0}
              role="button"
              aria-label="View Eco Tokens"
            >
              <span className="info-label">EcoTokens Earned</span>
              <span className="info-value eco-tokens">🌿 {userData.ecoTokens}</span>
            </div>
            <div className="info-item">
              <button 
                className="manage-data-btn"
                onClick={() => alert('Data management feature coming soon!')}
              >
                Manage My Data
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        userData={userData}
        onSave={handleSaveProfile}
      />

      {/* Interest Selector Modal */}
      {showInterestSelector && (
        <div className="modal-overlay" onClick={() => setShowInterestSelector(false)}>
          <div className="modal-content interest-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Interests</h3>
              <button 
                className="modal-close"
                onClick={() => setShowInterestSelector(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <InterestSelector
              selectedInterests={interests}
              onSave={handleSaveInterests}
              onCancel={() => setShowInterestSelector(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
