import React from 'react';

const AlertBanner = ({ type, message, onClose }) => {
  // Types: 'error' (Fake links), 'info' (Updates), 'success' (Booking confirmed)
  
  const getStyles = () => {
    switch(type) {
      case 'error': return { background: '#f8d7da', color: '#721c24' };
      case 'success': return { background: '#d4edda', color: '#155724' };
      default: return { background: '#cce5ff', color: '#004085' };
    }
  };

  if (!message) return null;

  return (
    <div style={{ ...getStyles(), padding: '10px', margin: '10px 0', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
      <span>{message}</span>
      <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>X</button>
    </div>
  );
};

export default AlertBanner;