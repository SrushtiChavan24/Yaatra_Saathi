import React from 'react';

const EcoBadge = ({ tokens }) => {
  let level = "Beginner";
  let color = "#6c757d"; // Grey

  if (tokens > 50) { level = "Green Traveler"; color = "#28a745"; } // Green
  if (tokens > 200) { level = "Eco Warrior"; color = "#20c997"; } // Teal

  return (
    <div className="eco-badge" style={{ textAlign: 'center', padding: '10px', background: '#f8f9fa', borderRadius: '8px' }}>
      <div style={{ fontSize: '24px' }}>🌿</div>
      <h4 style={{ margin: '5px 0', color: color }}>{level}</h4>
      <p style={{ margin: '0', fontSize: '14px' }}>{tokens} EcoTokens Earned</p>
    </div>
  );
};

export default EcoBadge;