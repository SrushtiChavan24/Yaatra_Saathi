import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import EcoTokenSubmissionForm from './EcoTokenSubmissionForm';
import './EcoTokensPage.css';

/**
 * EcoTokensPage Component
 * Standalone page for viewing and managing EcoTokens
 * localStorage key: 'ys_ecotokens_data'
 */

// Mock data for eco-friendly choices history
const mockEcoHistory = [
  {
    id: 1,
    action: 'Used Public Transport',
    date: '2025-02-15',
    tokens: 50,
    description: 'Took metro instead of taxi for city tour'
  },
  {
    id: 2,
    action: 'Stayed at Eco-Certified Hotel',
    date: '2025-02-10',
    tokens: 100,
    description: 'Chose green-certified accommodation'
  },
  {
    id: 3,
    action: 'Plastic-Free Travel',
    date: '2025-02-05',
    tokens: 75,
    description: 'Avoided single-use plastics during trip'
  },
  {
    id: 4,
    action: 'Local Food Support',
    date: '2025-01-28',
    tokens: 60,
    description: 'Ate at local restaurants supporting community'
  },
  {
    id: 5,
    action: 'Carbon Offset Flight',
    date: '2025-01-20',
    tokens: 150,
    description: 'Selected carbon-neutral flight option'
  }
];

// Mock badges
const badges = [
  {
    id: 'eco_warrior',
    name: 'Eco Warrior',
    icon: '🛡️',
    description: 'Earned 1000+ tokens',
    earned: true
  },
  {
    id: 'green_traveler',
    name: 'Green Traveler',
    icon: '🌿',
    description: '10+ eco-friendly trips',
    earned: true
  },
  {
    id: 'carbon_neutral',
    name: 'Carbon Neutral',
    icon: '🌍',
    description: 'Offset 50kg+ carbon',
    earned: true
  },
  {
    id: 'local_hero',
    name: 'Local Hero',
    icon: '🏆',
    description: 'Support 20+ local businesses',
    earned: false
  },
  {
    id: 'zero_waste',
    name: 'Zero Waste',
    icon: '♻️',
    description: 'Zero plastic usage for 5 trips',
    earned: false
  }
];

const EcoTokensPage = () => {
  const [tokenCount, setTokenCount] = useState(1250);
  const [ecoHistory, setEcoHistory] = useState([]);
  const [carbonSaved, setCarbonSaved] = useState(45);

  useEffect(() => {
    // Load token data from localStorage or use defaults
    const saved = localStorage.getItem('ys_ecotokens_data');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setTokenCount(data.tokens || 1250);
        setEcoHistory(data.history || mockEcoHistory);
        setCarbonSaved(data.carbonSaved || 45);
      } catch (e) {
        // Use defaults
        setEcoHistory(mockEcoHistory);
      }
    } else {
      setEcoHistory(mockEcoHistory);
    }
  }, []);

  // Calculate level based on tokens
  const getLevel = (tokens) => {
    if (tokens >= 2000) return { name: 'Eco Master', color: '#7c3aed' };
    if (tokens >= 1000) return { name: 'Eco Warrior', color: '#16a34a' };
    if (tokens >= 500) return { name: 'Green Explorer', color: '#3b82f6' };
    if (tokens >= 200) return { name: 'Eco Beginner', color: '#10b981' };
    return { name: 'Getting Started', color: '#64748b' };
  };

  const currentLevel = getLevel(tokenCount);

  return (
    <div className="ecotokens-page-container">
      <div className="ecotokens-header">
        <h1>EcoTokens & Rewards 🌱</h1>
        <p>Travel sustainably and earn rewards for your eco-friendly choices</p>
      </div>

      {/* Token Stats */}
      <div className="token-stats-grid">
        <div className="token-stat-card primary">
          <div className="stat-icon">🌿</div>
          <div className="stat-content">
            <h3>Total Tokens</h3>
            <div className="stat-value">{tokenCount.toLocaleString()}</div>
          </div>
        </div>
        <div className="token-stat-card secondary">
          <div className="stat-icon">🌍</div>
          <div className="stat-content">
            <h3>Carbon Saved</h3>
            <div className="stat-value">{carbonSaved} kg</div>
          </div>
        </div>
        <div className="token-stat-card accent" style={{ borderColor: currentLevel.color }}>
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <h3>Current Level</h3>
            <div className="stat-value" style={{ color: currentLevel.color }}>
              {currentLevel.name}
            </div>
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <section className="badges-section">
        <h2>Your Badges</h2>
        <div className="badges-grid">
          {badges.map(badge => (
            <div 
              key={badge.id} 
              className={`badge-card ${badge.earned ? 'earned' : 'locked'}`}
            >
              <div className="badge-icon">{badge.icon}</div>
              <h4>{badge.name}</h4>
              <p>{badge.description}</p>
              {badge.earned ? (
                <span className="badge-status earned">✓ Earned</span>
              ) : (
                <span className="badge-status locked">🔒 Locked</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <h2>How EcoTokens Work</h2>
        <div className="how-it-works-card">
          <div className="works-item">
            <div className="works-number">1</div>
            <div className="works-content">
              <h4>Make Eco-Friendly Choices</h4>
              <p>Choose sustainable travel options like public transport, eco-certified hotels, and local businesses.</p>
            </div>
          </div>
          <div className="works-item">
            <div className="works-number">2</div>
            <div className="works-content">
              <h4>Earn Tokens Automatically</h4>
              <p>Tokens are automatically credited to your account when you complete eco-friendly activities during your trips.</p>
            </div>
          </div>
          <div className="works-item">
            <div className="works-number">3</div>
            <div className="works-content">
              <h4>Redeem Rewards</h4>
              <p>Use your tokens to unlock discounts, free entries, and exclusive eco-friendly travel benefits.</p>
            </div>
          </div>
          <div className="works-item">
            <div className="works-number">4</div>
            <div className="works-content">
              <h4>Level Up</h4>
              <p>As you earn more tokens, unlock new badges and reach higher eco-traveler levels.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Eco-Friendly Choices History */}
      <section className="history-section">
        <h2>Your Eco-Friendly Choices</h2>
        {ecoHistory.length > 0 ? (
          <div className="history-list">
            {ecoHistory.map(item => (
              <div key={item.id} className="history-item">
                <div className="history-icon">🌱</div>
                <div className="history-content">
                  <h4>{item.action}</h4>
                  <p>{item.description}</p>
                  <span className="history-date">{new Date(item.date).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })}</span>
                </div>
                <div className="history-tokens">
                  <span className="token-badge">+{item.tokens} tokens</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-history">
            <p>No eco-friendly choices recorded yet. Start making sustainable travel decisions to earn tokens!</p>
          </div>
        )}
      </section>

      {/* Submit EcoToken Request Section */}
      <section className="submit-section">
        <h2>Submit EcoToken Request 🌱</h2>
        <p>Share your eco-friendly travel activities to earn tokens</p>
        <EcoTokenSubmissionForm />
      </section>

      {/* Redeem Section */}
      <section className="redeem-section">
        <h2>Redeem Your Tokens</h2>
        <div className="rewards-grid">
          <div className="reward-card">
            <div className="reward-icon">🎟️</div>
            <div className="reward-content">
              <h4>Free Museum Entry</h4>
              <p>Get a free pass to local history museums and cultural sites.</p>
              <div className="reward-cost">500 tokens</div>
            </div>
            <button className="redeem-btn" disabled={tokenCount < 500}>
              {tokenCount >= 500 ? 'Redeem' : 'Insufficient Tokens'}
            </button>
          </div>
          <div className="reward-card">
            <div className="reward-icon">🥗</div>
            <div className="reward-content">
              <h4>10% Off Organic Lunch</h4>
              <p>Discount at "Green Leaf" restaurant and other eco-friendly eateries.</p>
              <div className="reward-cost">200 tokens</div>
            </div>
            <button className="redeem-btn" disabled={tokenCount < 200}>
              {tokenCount >= 200 ? 'Redeem' : 'Insufficient Tokens'}
            </button>
          </div>
          <div className="reward-card">
            <div className="reward-icon">🚲</div>
            <div className="reward-content">
              <h4>Free Bike Rental</h4>
              <p>Enjoy a day of eco-friendly cycling with free bike rental.</p>
              <div className="reward-cost">300 tokens</div>
            </div>
            <button className="redeem-btn" disabled={tokenCount < 300}>
              {tokenCount >= 300 ? 'Redeem' : 'Insufficient Tokens'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EcoTokensPage;

