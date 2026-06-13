import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './Dashboard.css';

const EcoTokens = () => {
  const { user } = useAuth();
  
  const totalTokens = user?.ecoTokens?.balance || 0;
  const historyCount = user?.ecoTokens?.historyCount || 0;
  
  // Calculate level based on tokens
  const getLevel = (tokens) => {
    if (tokens >= 1000) return 'Eco Warrior';
    if (tokens >= 500) return 'Eco Explorer';
    if (tokens >= 100) return 'Eco Beginner';
    return 'Eco Starter';
  };

  return (
    <div className="page-container">
      <div className="header-section">
        <h1>EcoTokens & Rewards 🌱</h1>
        <p>Travel sustainably and earn rewards.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card green">
          <h3>Total Tokens</h3>
          <div className="number">{totalTokens.toLocaleString()}</div>
        </div>
        <div className="stat-card blue">
          <h3>Carbon Saved</h3>
          <div className="number">45 kg</div>
        </div>
        <div className="stat-card gold">
          <h3>Current Level</h3>
          <div className="number">{getLevel(totalTokens)}</div>
        </div>
      </div>

      <div className="content-section">
        <h3>Redeem Your Tokens</h3>
        <div className="rewards-list">
          <div className="reward-item">
            <div className="reward-icon">🎟️</div>
            <div className="reward-info">
              <h4>Free Museum Entry</h4>
              <p>Get a free pass to local history museums.</p>
            </div>
            <button>Redeem (500 pts)</button>
          </div>
          <div className="reward-item">
            <div className="reward-icon">🥗</div>
            <div className="reward-info">
              <h4>10% Off Organic Lunch</h4>
              <p>Discount at "Green Leaf" restaurant.</p>
            </div>
            <button>Redeem (200 pts)</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EcoTokens;