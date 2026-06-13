import React from 'react';
import './Dashboard.css';

const Settings = () => {
  return (
    <div className="page-container">
      <div className="header-section">
        <h1>Settings ⚙️</h1>
        <p>Manage your account preferences.</p>
      </div>
      <div className="booking-form-card">
        <h3>Notifications</h3>
        <div style={{ margin: '15px 0' }}>
           <input type="checkbox" id="emailNotif" defaultChecked /> <label htmlFor="emailNotif">Email Alerts</label>
        </div>
        <div style={{ margin: '15px 0' }}>
           <input type="checkbox" id="waNotif" defaultChecked /> <label htmlFor="waNotif">WhatsApp Updates</label>
        </div>
        
        <h3>Privacy</h3>
        <button className="primary-action-btn" style={{background: '#64748b'}}>Change Password</button>
      </div>
    </div>
  );
};
export default Settings;