import React from 'react';

const Footer = () => {
  return (
    <footer style={{ background: '#333', color: '#fff', padding: '20px', textAlign: 'center', marginTop: '40px' }}>
      <p>&copy; {new Date().getFullYear()} Yaatra Saathi. All rights reserved.</p>
      <p style={{ fontSize: '12px', color: '#aaa' }}>
        AI-Powered Travel Planner | <a href="#" style={{ color: '#aaa' }}>Privacy Policy</a>
      </p>
    </footer>
  );
};

export default Footer;