import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RecentActivityCard from '../components/RecentActivityCard';
import { getRecentActivities } from '../data/mockActivities';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { activityAPI } from '../utils/api';
import './Home.css'; // Specific styles for this page

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { balance: walletBalance } = useWallet();

  // State for Quick Planner Input
  const [quickPlan, setQuickPlan] = useState({
    city: '',
    budget: '',
    duration: ''
  });


  const [recentActivities, setRecentActivities] = useState(getRecentActivities().slice(0, 3));
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [activityError, setActivityError] = useState('');

  useEffect(() => {
    const fetchActivities = async () => {
      if (!isAuthenticated || !user?._id) return;
      try {
        setLoadingActivities(true);
        setActivityError('');
        const res = await activityAPI.getUserActivities(user._id);
        if (res.success && Array.isArray(res.activities) && res.activities.length > 0) {
          setRecentActivities(res.activities.slice(0, 3));
        }
      } catch (err) {
        console.warn('Failed to load recent activities from backend, using mock data:', err);
        setActivityError('Showing sample activities. Unable to load your recent trips.');
        setRecentActivities(getRecentActivities().slice(0, 3));
      } finally {
        setLoadingActivities(false);
      }
    };

    fetchActivities();
  }, [isAuthenticated, user]);

  const handlePlanSubmit = (e) => {
    e.preventDefault();
    navigate('/dashboard/ai-chat', {
      state: { quickPlan },
    });
  };

  return (
    <div className="dashboard-home-container">
      {/* --- HERO SECTION --- */}
      <div className="hero-banner">
        <div className="hero-content">
          <h1>Namaste, Traveler! 🙏</h1>
          <p>Where does your soul want to go today?</p>
          
          <div className="weather-badge">
            <span className="weather-icon">🌤️</span>
            <div>
              <strong>28°C</strong>
              <span>Pune, Maharashtra</span>
            </div>
          </div>
        </div>
        
        {/* Quick Plan Widget */}
        <div className="quick-planner-card">
          <h3>🚀 Quick Trip Planner</h3>
          <form onSubmit={handlePlanSubmit}>
            <div className="input-group">
              <label>Destination</label>
              <input 
                type="text" 
                placeholder="e.g. Manali" 
                value={quickPlan.city}
                onChange={(e) => setQuickPlan({...quickPlan, city: e.target.value})}
                required
              />
            </div>
            <div className="flex-row">
              <div className="input-group">
                <label>Budget (₹)</label>
                <input 
                  type="number" 
                  placeholder="5000" 
                  value={quickPlan.budget}
                  onChange={(e) => setQuickPlan({...quickPlan, budget: e.target.value})}
                />
              </div>
              <div className="input-group">
                <label>Days</label>
                <input 
                  type="number" 
                  placeholder="3" 
                  value={quickPlan.duration}
                  onChange={(e) => setQuickPlan({...quickPlan, duration: e.target.value})}
                />
              </div>
            </div>
            <button type="submit" className="plan-btn">Ask AI to Plan 🤖</button>
          </form>
        </div>
      </div>

      {/* --- STATS & ECO TRACKER --- */}
      <div className="stats-section">
        <div className="stat-box eco-box">
          <div className="icon">🌱</div>
          <div className="info">
            <h4>1,250</h4>
            <p>EcoTokens Earned</p>
          </div>
          <button className="mini-btn" onClick={() => navigate('/dashboard/ecotokens')}>Redeem</button>
        </div>
        
        <div className="stat-box trip-box">
          <div className="icon">✈️</div>
          <div className="info">
            <h4>02</h4>
            <p>Upcoming Trips</p>
          </div>
          <button className="mini-btn" onClick={() => navigate('/dashboard/flights')}>View</button>
        </div>

        <div className="stat-box wallet-box">
          <div className="icon">💳</div>
          <div className="info">
            <h4>₹{walletBalance.toLocaleString()}</h4>
            <p>Wallet Balance</p>
          </div>
          <button className="mini-btn" onClick={() => navigate('/wallet')}>Add Money</button>
        </div>
      </div>

      {/* --- RECENT ACTIVITY LIST --- */}
      <div className="section-header">
        <h2>🕒 Recent Activity</h2>
      </div>

      {!isAuthenticated ? (
        <div className="recent-activity-list">
          <div className="no-activities">
            <p>Please log in to view your recent activities.</p>
            <button
              className="plan-btn"
              style={{ maxWidth: '220px', marginTop: '16px' }}
              onClick={() => navigate('/login')}
            >
              Login to Continue
            </button>
          </div>
        </div>
      ) : (
        <div className="recent-activity-list">
          {loadingActivities && (
            <div className="no-activities">
              <p>Loading your recent activities...</p>
            </div>
          )}
          {!loadingActivities && activityError && (
            <div className="no-activities">
              <p>{activityError}</p>
            </div>
          )}
          {!loadingActivities && recentActivities.length > 0 && (
            recentActivities.map((activity) => (
              <RecentActivityCard key={activity._id || activity.id} activity={activity} />
            ))
          )}
          {!loadingActivities && recentActivities.length === 0 && !activityError && (
            <div className="no-activities">
              <p>No recent activities yet. Start planning your first trip!</p>
            </div>
          )}
        </div>
      )}

      {/* --- FEATURED FAQ CARD --- */}
      <div className="featured-faq-card">
        <div className="faq-card-icon">❓</div>
        <div className="faq-card-content">
          <h3>How do I plan a trip with AI assistance?</h3>
          <p>Our AI assistant helps you create personalized itineraries based on your preferences, budget, and travel dates.</p>
        </div>
        <button 
          className="faq-card-button"
          onClick={() => navigate('/faqs')}
        >
          See FAQs →
        </button>
      </div>

      {/* --- CONTACT & SUPPORT CARD --- */}
      <div className="contact-support-card">
        <div className="contact-card-header">
          <h3>📞 Contact & Support</h3>
        </div>
        <div className="contact-card-content">
          <div className="contact-item">
            <span className="contact-label">Phone:</span>
            <a href="tel:+919876543210" className="contact-link">+91 98765 43210</a>
          </div>
          <div className="contact-item">
            <span className="contact-label">Email:</span>
            <a href="mailto:support@yaatrasaathi.com" className="contact-link">support@yaatrasaathi.com</a>
          </div>
          <div className="contact-item">
            <span className="contact-label">Office:</span>
            <span className="contact-text">123 Travel Street, Pune, Maharashtra 411001</span>
          </div>
          <button 
            className="contact-card-button"
            onClick={() => navigate('/contact')}
          >
            Contact Us
          </button>
        </div>
      </div>
    <div style={{color : "black", display : "flex", height : "50px",width : "50px",borderRadius : "50%",position : "fixed",right : "10px",bottom : "10px",zIndex : "1000", boxShadow: " 0 0 20px rgba(0, 0, 0, 0.8)", alignItems : "center", justifyContent : "center", backgroundColor : "white"}}>
        <img src="chat.png" alt="" height={"30px"} />
    </div>
    </div>
  );
};

export default Home;